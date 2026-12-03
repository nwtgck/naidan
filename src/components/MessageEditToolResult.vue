<script lang="ts">
import type { TextOrBinaryObject, ToolExecutionErrorCode, ToolExecutionResult } from '@/01-models/tool';

type PreviousResult = { content: TextOrBinaryObject, errorCode: ToolExecutionErrorCode };
const previousResults = new WeakMap<ToolExecutionResult, PreviousResult>();
</script>

<script setup lang="ts">
import { computed, ref, toRaw, watch } from 'vue';
import { idToRaw, toToolCallId, type ToolCallId } from '@/01-models/ids';
import { lazyStrings } from '@/strings';
import { useMessageEditBinary } from '@/composables/useMessageEditBinary';
import MessageEditTextField from './MessageEditTextField.vue';
import SettingsSelect from './SettingsSelect.vue';

const result = defineModel<ToolExecutionResult>({ required: true });
const props = defineProps<{ readOnly?: boolean, disabled?: boolean, precedingToolNames?: ReadonlyMap<ToolCallId, string> }>();
const toolName = computed(() => props.precedingToolNames?.get(result.value.toolCallId));
const emit = defineEmits<{ advanced: [request: { value: string, apply: ({ value }: { value: string }) => void }] }>();
const payload = computed(() => {
  switch (result.value.status) {
  case 'executing': return undefined;
  case 'success': return result.value.content;
  case 'error': return result.value.error.message;
  default: throw new Error(String(result.value satisfies never));
  }
});
const binaryId = computed(() => {
  const content = payload.value;
  switch (content?.type) {
  case 'binary_object': return content.id;
  case 'text':
  case undefined: return undefined;
  default: throw new Error(String(content satisfies never));
  }
});
const { blob, reading } = useMessageEditBinary({ binaryId });
const fileText = ref<string>();
const decoding = ref(false);
const readingText = computed(() => reading.value || decoding.value);
watch(blob, async (object, _old, onCleanup) => {
  fileText.value = undefined;
  decoding.value = object !== undefined;
  if (object) {
    let current = true;
    onCleanup(() => {
      current = false;
    });
    try {
      const text = await object.text();
      if (current) {
        fileText.value = text;
      }
    } catch {
      // The status stays unavailable and the reference can still be preserved.
    } finally {
      if (current) {
        decoding.value = false;
      }
    }
  }
});
const text = computed(() => {
  const content = payload.value;
  switch (content?.type) {
  case 'binary_object': return fileText.value ?? '';
  case 'text': return content.text;
  case undefined: return '';
  default: throw new Error(String(content satisfies never));
  }
});

const statusOptions = computed(() => [
  { value: 'success', label: lazyStrings.MessagePartsEditor__succeeded() },
  { value: 'error', label: lazyStrings.MessagePartsEditor__failed() },
  { value: 'executing', label: lazyStrings.MessagePartsEditor__executing() },
]);
const statusLabel = computed(() => statusOptions.value.find(option => option.value === result.value.status)?.label);

function setResult({ next, previous }: { next: ToolExecutionResult, previous?: PreviousResult }) {
  const snapshot = previous ?? previousResults.get(toRaw(result.value));
  if (snapshot) {
    previousResults.set(next, snapshot);
  }
  result.value = next;
}

function updateId({ value }: { value: string }) {
  setResult({ next: { ...result.value, toolCallId: toToolCallId({ raw: value }) } });
}

function updateStatus({ value }: { value: string }) {
  const current = result.value;
  if (value === current.status) {
    return;
  }
  const { toolCallId } = current;
  const remembered = previousResults.get(toRaw(current));
  const content = payload.value ?? remembered?.content ?? { type: 'text' as const, text: '' };
  let errorCode = remembered?.errorCode ?? 'other';
  switch (current.status) {
  case 'error': errorCode = current.error.code;
    break;
  case 'success': case 'executing': break;
  default: throw new Error(String(current satisfies never));
  }
  const previous = { content, errorCode };
  switch (value) {
  case 'executing': setResult({ next: { toolCallId, status: 'executing' }, previous });
    break;
  case 'success': setResult({ next: { toolCallId, status: 'success', content }, previous });
    break;
  case 'error': setResult({ next: { toolCallId, status: 'error', error: { code: errorCode, message: content } }, previous });
    break;
  }
}

function updateCode({ value }: { value: string }) {
  const current = result.value;
  switch (current.status) {
  case 'error': {
    const code = errorCodes.find(code => code === value);
    if (code) {
      setResult({ next: { ...current, error: { ...current.error, code } } });
    }
    break;
  }
  case 'success':
  case 'executing': break;
  default: throw new Error(String(current satisfies never));
  }
}

const errorCodes: readonly ToolExecutionErrorCode[] = ['invalid_arguments', 'execution_failed', 'timeout', 'other'];
const errorCodeOptions = errorCodes.map(code => ({ value: code, label: code }));

function updateText({ value }: { value: string }) {
  if (value === text.value) {
    return;
  }
  const next: TextOrBinaryObject = { type: 'text', text: value };
  switch (result.value.status) {
  case 'success': setResult({ next: { ...result.value, content: next } });
    break;
  case 'error': setResult({ next: { ...result.value, error: { ...result.value.error, message: next } } });
    break;
  case 'executing': break;
  default: throw new Error(String(result.value satisfies never));
  }
}

function openAdvanced() {
  if (readingText.value) {
    return;
  }
  const value = text.value;
  emit('advanced', {
    value,
    apply: ({ value: updated }) => {
      if (value !== updated) {
        updateText({ value: updated });
      }
    },
  });
}

defineExpose({
  updateText,
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      // Export internal state and logic used only for testing here. Do not reference these in production logic.
      // ESLint-required for defineExpose.
    },
  }) || {}),
});
</script>

<template>
  <div v-if="readOnly" tw-class="grid gap-1 rounded-lg bg-gray-50 px-3 py-2 text-sm dark:bg-gray-900/50">
    <span tw-class="text-xs font-medium text-gray-600 dark:text-gray-400">{{ toolName ?? lazyStrings.MessagePartsEditor__tool_result() }} <code>{{ idToRaw({ id: result.toolCallId }) }}</code></span>
    <p :tw-class="['text-xs', result.status === 'error' ? 'text-red-700 dark:text-red-300' : 'text-gray-500 dark:text-gray-400']">
      {{ statusLabel }}<code v-if="result.status === 'error'" tw-class="ml-1">{{ result.error.code }}</code>
    </p>
    <template v-if="result.status !== 'executing'">
      <p v-if="readingText" tw-class="text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.MessagePartsEditor__reading_file() }}</p>
      <p v-else-if="binaryId !== undefined && fileText === undefined" tw-class="text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.MessagePartsEditor__file_unavailable() }}</p>
      <pre v-else tw-class="max-h-60 overflow-auto whitespace-pre-wrap break-words text-gray-700 dark:text-gray-200">{{ text }}</pre>
    </template>
  </div>
  <div v-else tw-class="grid gap-2 text-sm">
    <div tw-class="grid min-w-0 gap-2 sm:grid-cols-2">
      <MessageEditTextField :model-value="idToRaw({ id: result.toolCallId })" :label="lazyStrings.MessagePartsEditor__call_id()" format="code" @update:model-value="value => updateId({ value })" />
      <div tw-class="grid min-w-0 gap-1 text-xs text-gray-600 dark:text-gray-400">
        <span>{{ lazyStrings.MessagePartsEditor__status() }}</span>
        <SettingsSelect :disabled="disabled" :model-value="result.status" :label="lazyStrings.MessagePartsEditor__status()" :options="statusOptions" size="compact" presentation="toolbar" data-testid="edit-tool-result-status" @update:model-value="value => updateStatus({ value })" />
      </div>
    </div>
    <p v-if="toolName !== undefined" tw-class="text-xs text-gray-600 dark:text-gray-400">{{ lazyStrings.MessagePartsEditor__tool_name() }} <code tw-class="ml-1">{{ toolName }}</code></p>
    <p v-else-if="precedingToolNames !== undefined" tw-class="text-xs text-amber-700 dark:text-amber-300">{{ lazyStrings.MessagePartsEditor__no_matching_tool_call_in_this_branch() }}</p>
    <div v-if="result.status === 'error'" tw-class="grid min-w-0 gap-1 text-xs text-gray-600 dark:text-gray-400">
      <span>{{ lazyStrings.MessagePartsEditor__error_code() }}</span>
      <SettingsSelect :disabled="disabled" :model-value="result.error.code" :label="lazyStrings.MessagePartsEditor__error_code()" :options="errorCodeOptions" size="compact" presentation="toolbar" @update:model-value="value => updateCode({ value })" />
    </div>
    <template v-if="result.status !== 'executing'">
      <p v-if="readingText" tw-class="text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.MessagePartsEditor__reading_file() }}</p>
      <p v-else-if="binaryId !== undefined && fileText === undefined" tw-class="text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.MessagePartsEditor__file_unavailable() }}</p>
      <textarea :disabled="readingText" :value="text" :aria-label="lazyStrings.MessagePartsEditor__tool_result()" rows="3" tw-class="min-h-16 w-full resize-y rounded-lg border border-gray-200/80 bg-gray-50/80 px-2.5 py-2 font-mono text-sm text-gray-800 outline-none transition-colors hover:border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/15 dark:border-gray-700/80 dark:bg-gray-950/35 dark:text-gray-200 dark:hover:border-gray-600" @input="updateText({ value: ($event.target as HTMLTextAreaElement).value })" />
      <button :disabled="readingText" type="button" data-testid="tool-result-advanced" tw-class="justify-self-start rounded-md px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-700" @click="openAdvanced">{{ lazyStrings.MessageItem__open_advanced_editor() }}</button>
    </template>
  </div>
</template>
