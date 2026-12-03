<script setup lang="ts">
import { computed, ref, toRaw } from 'vue';
import { BrainIcon, ChevronDownIcon, EllipsisIcon, FilePenLineIcon, PaperclipIcon, PlusIcon, Settings2Icon, TerminalIcon, TypeIcon, WrenchIcon, XCircleIcon } from 'lucide-vue-next';
import { generateId } from '@/01-models/id';
import { idToRaw, toToolCallId, type AttachmentId, type BinaryObjectId, type ToolCallId } from '@/01-models/ids';
import { EMPTY_LM_PARAMETERS, type Attachment, type MessageNode, type LmParameters, type Reasoning } from '@/01-models/types';
import { copyMessageWithoutReplies } from '@/logic/copy-message-node';
import { cloneLmParameters } from '@/utils/lm-parameters';
import { defineAsyncComponentAndLoadOnMounted } from '@/utils/vue';
import { useLayout } from '@/composables/useLayout';
import { lazyStrings } from '@/strings';
import ReasoningSettings from './ReasoningSettings.vue';
import MessageEditAttachment from './MessageEditAttachment.vue';
import MessageEditToolResult from './MessageEditToolResult.vue';
import MessageEditPartActions from './MessageEditPartActions.vue';
import MessageEditPopover from './MessageEditPopover.vue';
import MessageEditTextField from './MessageEditTextField.vue';
import SettingsSelect from './SettingsSelect.vue';
import ModelSelector from './ModelSelector.vue';

defineOptions({ inheritAttrs: false });

const AdvancedTextEditor = defineAsyncComponentAndLoadOnMounted({ loader: () => import('@/features/advanced-text-editor-v3/components/AdvancedTextEditorV3.vue') });
type Part = MessageNode['parts'][number];
type Kind = Part['type'];
type Role = MessageNode['role'];
const roles: readonly Role[] = ['user', 'assistant', 'system', 'tool'];
const kinds: readonly Kind[] = ['text', 'reasoning', 'attachment', 'tool_call', 'tool_result'];
const partIcons = { text: TypeIcon, reasoning: BrainIcon, attachment: PaperclipIcon, tool_call: WrenchIcon, tool_result: TerminalIcon } satisfies Record<Kind, typeof BrainIcon>;
const completenessOptions = computed(() => [
  { value: 'complete', label: lazyStrings.MessagePartsEditor__complete() },
  { value: 'partial', label: lazyStrings.MessagePartsEditor__partial() },
]);
const interruptionOptions = computed(() => [
  { value: '', label: '—' },
  { value: 'cancelled', label: lazyStrings.MessagePartsEditor__cancelled() },
  { value: 'error', label: lazyStrings.MessagePartsEditor__failed() },
]);
const byRole = {
  user: ['text', 'attachment'],
  assistant: ['text', 'reasoning', 'tool_call'],
  system: ['text'],
  tool: ['tool_result'],
} satisfies Record<Role, readonly Kind[]>;

const message = defineModel<MessageNode>({ required: true });
const props = defineProps<{ compact: boolean, disabled?: boolean, modelIds?: readonly string[], inheritedEffort: Reasoning['effort'], precedingToolNames?: ReadonlyMap<ToolCallId, string>, inheritedLmParameters?: LmParameters }>();
const fileInput = ref<HTMLInputElement>();
const { preferredEditorMode, setPreferredEditorMode } = useLayout();
const advanced = ref<{ value: string, apply: ({ value }: { value: string }) => void }>();
const keys = new WeakMap<object, number>();
let nextKey = 0;
const hasText = computed(() => message.value.parts.some(part => part.type === 'text' && part.text.length > 0));
const effectiveEffort = computed(() => message.value.lmParameters === undefined ? props.inheritedEffort : message.value.lmParameters.reasoning.effort);

const initialModelId = message.value.modelId;
const recordedModelOptions = computed(() => {
  const ids = new Set(props.modelIds);
  if (initialModelId !== undefined) {
    ids.add(initialModelId);
  }
  if (message.value.modelId !== undefined) {
    ids.add(message.value.modelId);
  }
  return [...ids].map(id => ({ id, label: id, description: undefined, availability: 'remote' as const }));
});

const visibleParts = computed(() => {
  const node = message.value;
  const entries = node.parts.map((part, index) => ({ part, index }));
  // Attachments render above the body in the reader. Preserve the stored
  // mixed part order, including when a user reorders within a visible group.
  const groups = (() => {
    switch (node.role) {
    case 'user': return [entries.filter(entry => entry.part.type === 'attachment'), entries.filter(entry => entry.part.type === 'text')];
    case 'assistant':
    case 'system':
    case 'tool': return [entries];
    default: throw new Error(String(node satisfies never));
    }
  })();
  return groups.flatMap(group => group.map((entry, index) => ({
    ...entry,
    previous: group[index - 1]?.index,
    next: group[index + 1]?.index,
  })));
});

function partKey({ part }: { part: Part }): number {
  const raw = toRaw(part);
  const key = keys.get(raw) ?? nextKey++;
  keys.set(raw, key);
  return key;
}

function label({ kind }: { kind: Kind }) {
  switch (kind) {
  case 'text': return lazyStrings.MessagePartsEditor__text();
  case 'reasoning': return lazyStrings.HistoryManipulationModal__thoughts();
  case 'attachment': return lazyStrings.MessagePartsEditor__attachment();
  case 'tool_call': return lazyStrings.MessagePartsEditor__tool_call();
  case 'tool_result': return lazyStrings.MessagePartsEditor__tool_result();
  default: throw new Error(String(kind satisfies never));
  }
}

function allows({ role, kind }: { role: Role, kind: Kind }): boolean {
  const accepted: readonly Kind[] = byRole[role];
  return accepted.includes(kind);
}

function replaceParts({ parts }: { parts: Part[] }) {
  const node = message.value;
  switch (node.role) {
  case 'user': message.value = { ...node, parts: parts.filter(part => part.type === 'text' || part.type === 'attachment') };
    break;
  case 'assistant': message.value = { ...node, parts: parts.filter(part => part.type === 'text' || part.type === 'reasoning' || part.type === 'tool_call') };
    break;
  case 'system': message.value = { ...node, parts: parts.filter(part => part.type === 'text') };
    break;
  case 'tool': message.value = { ...node, parts: parts.filter(part => part.type === 'tool_result') };
    break;
  default: throw new Error(String(node satisfies never));
  }
}

function add({ kind }: { kind: Kind }) {
  if (!allows({ role: message.value.role, kind })) {
    return;
  }
  let part: Part;
  switch (kind) {
  case 'attachment': fileInput.value?.click();
    return;
  case 'text':
  case 'reasoning': part = { type: kind, text: '', completeness: 'complete' };
    break;
  case 'tool_call': part = { type: kind, toolCall: { id: generateId<ToolCallId>(), type: 'function', function: { name: '', arguments: '{}' } } };
    break;
  case 'tool_result': part = { type: kind, result: { toolCallId: generateId<ToolCallId>(), status: 'success', content: { type: 'text', text: '' } } };
    break;
  default: throw new Error(String(kind satisfies never));
  }
  replaceParts({ parts: [...message.value.parts, part] });
}

function appendFiles({ files }: { files: readonly File[] }) {
  const node = message.value;
  switch (node.role) {
  case 'user':
    node.parts.push(...files.map(file => ({ type: 'attachment' as const, attachment: makeAttachment({ name: file.name, blob: file }) })));
    break;
  case 'assistant':
  case 'system':
  case 'tool': break;
  default: throw new Error(String(node satisfies never));
  }
}

function makeAttachment({ name, blob }: { name: string, blob: Blob }): Attachment {
  return { id: generateId<AttachmentId>(), binaryObjectId: generateId<BinaryObjectId>(), originalName: name, mimeType: blob.type, size: blob.size, uploadedAt: Date.now(), status: 'memory', blob };
}

function selectFiles({ event }: { event: Event }) {
  const input = event.target;
  if (input instanceof HTMLInputElement) {
    appendFiles({ files: Array.from(input.files ?? []) });
    input.value = '';
  }
}

function paste({ event }: { event: ClipboardEvent }) {
  const files = Array.from(event.clipboardData?.items ?? []).flatMap(item => {
    const file = item.getAsFile();
    return file ? [file] : [];
  });
  appendFiles({ files });
}

function move({ index, target }: { index: number, target: number | undefined }) {
  const parts: Part[] = [...message.value.parts];
  const part = parts[index];
  const other = target === undefined ? undefined : parts[target];
  if (target !== undefined && part && other) {
    parts[target] = part;
    parts[index] = other;
    replaceParts({ parts });
  }
}

function duplicate({ index }: { index: number }) {
  const copy = copyMessageWithoutReplies({ message: message.value }).parts[index];
  if (!copy) {
    return;
  }
  switch (copy.type) {
  case 'attachment': copy.attachment.id = generateId<AttachmentId>();
    break;
  case 'tool_call': copy.toolCall.id = generateId<ToolCallId>();
    break;
  case 'text':
  case 'reasoning':
  case 'tool_result': break;
  default: throw new Error(String(copy satisfies never));
  }
  const parts: Part[] = [...message.value.parts];
  parts.splice(index + 1, 0, copy);
  replaceParts({ parts });
}

function clearText() {
  for (const part of message.value.parts) {
    switch (part.type) {
    case 'text': part.text = '';
      break;
    case 'reasoning':
    case 'attachment':
    case 'tool_call':
    case 'tool_result': break;
    default: throw new Error(String(part satisfies never));
    }
  }
}

function closeDetails({ event }: { event: KeyboardEvent }) {
  if (event.isComposing || event.keyCode === 229) {
    return;
  }
  const target = event.target;
  const details = target instanceof Element ? target.closest<HTMLDetailsElement>('details[open]') : null;
  if (details && editor.value?.contains(details)) {
    event.stopPropagation();
    details.open = false;
    details.querySelector('summary')?.focus();
  }
}

const roleOptions = computed(() => {
  const node = message.value;
  return roles.map(role => ({
    value: role,
    label: role,
    disabled: role !== node.role && (!node.parts.every(part => allows({ role, kind: part.type }))
      || (node.role === 'assistant' && node.interruption !== undefined)),
  }));
});

function changeRole({ value }: { value: string }) {
  const node = message.value;
  const role = roles.find(role => role === value);
  if (role === undefined || role === node.role || !node.parts.every(part => allows({ role, kind: part.type }))) {
    return;
  }
  switch (node.role) {
  case 'assistant':
    if (node.interruption !== undefined) {
      return;
    }
    break;
  case 'user':
  case 'system':
  case 'tool': break;
  default: throw new Error(String(node satisfies never));
  }
  const { id, createdAt, replies, parts } = node;
  const base = { id, createdAt, replies, modelId: undefined };
  const lmParameters = cloneLmParameters({ lmParameters: node.lmParameters });
  switch (role) {
  case 'user': message.value = { ...base, role, lmParameters, parts: parts.filter(part => part.type === 'text' || part.type === 'attachment') };
    break;
  case 'assistant': message.value = { ...base, role, lmParameters, parts: parts.filter(part => part.type === 'text' || part.type === 'reasoning' || part.type === 'tool_call'), interruption: undefined };
    break;
  case 'system': message.value = { ...base, role, lmParameters: undefined, parts: parts.filter(part => part.type === 'text') };
    break;
  case 'tool': message.value = { ...base, role, lmParameters: undefined, parts: parts.filter(part => part.type === 'tool_result') };
    break;
  default: throw new Error(String(role satisfies never));
  }
}

function invalidArguments({ value }: { value: string }): boolean {
  // Historical tool arguments can have any JSON shape, independent of the
  // selected tool's current request schema. This hint does not gate saving.
  try {
    JSON.parse(value);
    return false;
  } catch {
    return true;
  }
}

function setEffort({ effort }: { effort: Reasoning['effort'] }) {
  const node = message.value;
  switch (node.role) {
  case 'user':
  case 'assistant':
    node.lmParameters = { ...(cloneLmParameters({ lmParameters: node.lmParameters ?? props.inheritedLmParameters }) ?? EMPTY_LM_PARAMETERS), reasoning: { effort } };
    break;
  case 'system':
  case 'tool': break;
  default: throw new Error(String(node satisfies never));
  }
}

function effortLabel() {
  switch (effectiveEffort.value) {
  case undefined: return lazyStrings.ReasoningSettings__default();
  case 'none': return lazyStrings.ReasoningSettings__off();
  case 'low': return lazyStrings.ReasoningSettings__low();
  case 'medium': return lazyStrings.ReasoningSettings__med();
  case 'high': return lazyStrings.ReasoningSettings__high();
  default: throw new Error(String(effectiveEffort.value satisfies never));
  }
}

function openPartText({ part }: { part: Extract<Part, { type: 'text' | 'reasoning' | 'tool_call' }> }) {
  switch (part.type) {
  case 'tool_call':
    advanced.value = {
      value: part.toolCall.function.arguments,
      apply: ({ value }) => {
        part.toolCall.function.arguments = value;
      },
    };
    break;
  case 'text':
  case 'reasoning':
    advanced.value = {
      value: part.text,
      apply: ({ value }) => {
        part.text = value;
      },
    };
    break;
  default: throw new Error(String(part satisfies never));
  }
}

function focusEditor() {
  const surface = editor.value;
  if (!surface) {
    return;
  }
  const body = surface.querySelector<HTMLTextAreaElement>('textarea[data-testid="edit-textarea"]');
  const firstField = [...surface.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input:not([type="file"]):not(:disabled), textarea:not(:disabled)')]
    .find(field => !field.closest('details:not([open])'));
  const input = body ?? firstField;
  const firstPartAction = surface.querySelector<HTMLButtonElement>('[data-testid="edit-part-actions"]');
  (input ?? firstPartAction ?? surface).focus();
  if (input instanceof HTMLTextAreaElement) {
    input.setSelectionRange(input.value.length, input.value.length);
  }
}

const editor = ref<HTMLElement>();

function setInterruption({ value }: { value: string }) {
  const node = message.value;
  switch (node.role) {
  case 'assistant':
    switch (value) {
    case '': node.interruption = undefined;
      break;
    case 'cancelled': node.interruption = { type: 'cancelled' };
      break;
    case 'error': node.interruption = { type: 'error', message: '' };
      break;
    }
    break;
  case 'user':
  case 'system':
  case 'tool': break;
  default: throw new Error(String(node satisfies never));
  }
}

defineExpose({
  focusEditor,
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      // Export internal state and logic used only for testing here. Do not reference these in production logic.
      // ESLint-required for defineExpose.
    },
  }) || {}),
});
</script>

<template>
  <div v-bind="$attrs" ref="editor" tabindex="-1" tw-class="min-w-0 rounded-xl border border-gray-200/75 bg-white/80 outline-none dark:border-gray-700/75 dark:bg-gray-800/65" @paste="paste({ event: $event })" @keydown.esc="closeDetails({ event: $event })">
    <div :data-testid="compact ? 'history-parts' : undefined" :tw-class="['flex flex-wrap items-start gap-2', compact ? 'px-2.5 pt-2.5 pb-1.5 sm:px-3' : 'px-3 pt-3 pb-2']">
      <div v-for="{ part, index, previous, next } in visibleParts" :key="partKey({ part })" :data-part-kind="part.type" :data-testid="compact ? `history-part-${part.type}` : undefined" :tw-class="['relative min-w-0 max-w-full', part.type === 'attachment' ? 'w-28' : 'w-full', part.type === 'reasoning' && 'rounded-lg bg-gray-100/75 dark:bg-gray-700/45']">
        <div v-if="part.type !== 'attachment'" tw-class="absolute right-1 top-0.5 z-10">
          <MessageEditPopover :disabled="disabled" :label="lazyStrings.MessagePartsEditor__part_actions()" kind="icon" align="right" :width-rem="14" data-testid="edit-part-actions">
            <template #trigger><EllipsisIcon tw-class="h-4 w-4" aria-hidden="true" /></template>
            <template #default="{ close, popupTarget }">
              <button v-if="part.type === 'text' || part.type === 'reasoning' || part.type === 'tool_call'" type="button" data-testid="open-advanced-editor-button" tw-class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-medium hover:bg-gray-100 dark:hover:bg-gray-700" @click="close({ restoreFocus: true }); openPartText({ part })">
                <FilePenLineIcon tw-class="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />{{ lazyStrings.MessageItem__open_advanced_editor() }}
              </button>
              <MessageEditPartActions :first="previous === undefined" :last="next === undefined" @duplicate="close({ restoreFocus: true }); duplicate({ index })" @move="offset => { close({ restoreFocus: true, afterUpdate: true }); move({ index, target: offset === -1 ? previous : next }); }" @remove="close({ restoreFocus: false }); message.parts.splice(index, 1)">
                <div v-if="part.type === 'text' || part.type === 'reasoning'" tw-class="mx-2 my-1 grid gap-1 border-t border-gray-100 pt-2 text-xs text-gray-600 dark:border-gray-700 dark:text-gray-400">
                  <span>{{ lazyStrings.MessagePartsEditor__status() }}</span>
                  <SettingsSelect :model-value="part.completeness" :options="completenessOptions" :label="lazyStrings.MessagePartsEditor__status()" size="compact" presentation="toolbar" :popup-target="popupTarget" @update:model-value="value => { if (value === 'complete' || value === 'partial') part.completeness = value; }" />
                </div>
              </MessageEditPartActions>
            </template>
          </MessageEditPopover>
        </div>

        <textarea v-if="part.type === 'text'" v-model="part.text" data-testid="edit-textarea" :aria-label="label({ kind: part.type })" :placeholder="lazyStrings.HistoryManipulationModal__type_message_content()" :rows="compact ? 2 : 3" tw-class="block min-h-12 w-full resize-y rounded-lg bg-transparent py-1.5 pl-1.5 pr-9 text-sm leading-relaxed text-gray-800 outline-none transition-colors hover:bg-gray-100/45 focus:bg-gray-100/60 focus:ring-1 focus:ring-inset focus:ring-blue-400/45 dark:text-gray-200 dark:hover:bg-gray-950/15 dark:focus:bg-gray-950/25" />
        <details v-else-if="part.type === 'reasoning'" :open="!compact" tw-class="group/reasoning">
          <summary tw-class="flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-lg px-2.5 py-1.5 pr-10 text-xs text-gray-600 outline-none hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500/40 dark:text-blue-200/85 dark:hover:text-blue-300">
            <BrainIcon tw-class="h-4 w-4 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
            <span tw-class="shrink-0 font-medium">{{ label({ kind: part.type }) }}</span>
            <span tw-class="min-w-0 flex-1 truncate text-gray-500 group-open/reasoning:invisible dark:text-gray-400">{{ part.text }}</span>
            <ChevronDownIcon tw-class="h-3.5 w-3.5 shrink-0 transition-transform group-open/reasoning:rotate-180" aria-hidden="true" />
          </summary>
          <div tw-class="px-1.5 pb-1.5">
            <textarea v-model="part.text" :aria-label="label({ kind: part.type })" rows="3" tw-class="block w-full resize-y rounded-md bg-transparent px-2 py-1.5 text-sm leading-relaxed text-gray-700 outline-none focus:bg-white/60 focus:ring-1 focus:ring-blue-500/35 dark:text-gray-300 dark:focus:bg-gray-950/20" />
          </div>
        </details>
        <MessageEditAttachment v-else-if="part.type === 'attachment'" v-model="part.attachment" :disabled="disabled" :first="previous === undefined" :last="next === undefined" :compact="compact" @duplicate="duplicate({ index })" @move="offset => move({ index, target: offset === -1 ? previous : next })" @remove="message.parts.splice(index, 1)" @replace="file => part.attachment = makeAttachment({ name: file.name, blob: file })" @image-edited="blob => part.attachment = makeAttachment({ name: part.attachment.originalName, blob })" />
        <div v-else-if="part.type === 'tool_call'" tw-class="grid min-w-0 gap-2 px-1 py-0.5">
          <span tw-class="flex min-h-7 items-center gap-1.5 pr-8 text-xs font-medium text-gray-600 dark:text-gray-300"><WrenchIcon tw-class="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />{{ label({ kind: part.type }) }}</span>
          <div tw-class="grid min-w-0 gap-2 sm:grid-cols-2">
            <MessageEditTextField :model-value="idToRaw({ id: part.toolCall.id })" :label="lazyStrings.MessagePartsEditor__call_id()" format="code" @update:model-value="value => part.toolCall.id = toToolCallId({ raw: value })" />
            <MessageEditTextField v-model="part.toolCall.function.name" :label="lazyStrings.MessagePartsEditor__tool_name()" format="code" />
          </div>
          <MessageEditTextField v-model="part.toolCall.function.arguments" :label="lazyStrings.MessagePartsEditor__arguments_json()" format="code" :rows="2">
            <span v-if="invalidArguments({ value: part.toolCall.function.arguments })" tw-class="text-amber-700 dark:text-amber-300">{{ lazyStrings.MessagePartsEditor__arguments_are_not_valid_json() }}</span>
          </MessageEditTextField>
        </div>
        <div v-else-if="part.type === 'tool_result'" tw-class="grid min-w-0 gap-2 px-1 py-0.5">
          <span tw-class="flex min-h-7 items-center gap-1.5 pr-8 text-xs font-medium text-gray-600 dark:text-gray-300"><TerminalIcon tw-class="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />{{ label({ kind: part.type }) }}</span>
          <MessageEditToolResult v-model="part.result" :disabled="disabled" :preceding-tool-names="precedingToolNames" @advanced="request => advanced = request" />
        </div>
      </div>
    </div>

    <div :tw-class="['mx-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-gray-200/60 pt-1.5 text-sm dark:border-gray-700/65 sm:mx-3', compact ? 'pb-1.5' : 'pb-2']">
      <div tw-class="flex min-w-0 flex-wrap items-center gap-0.5">
        <MessageEditPopover :disabled="disabled" :label="lazyStrings.MessagePartsEditor__add_part()" kind="text" align="left" :width-rem="12" data-testid="add-message-part">
          <template #trigger="{ open }"><PlusIcon tw-class="h-4 w-4 text-blue-500" aria-hidden="true" />{{ lazyStrings.MessagePartsEditor__add_part() }}<ChevronDownIcon :tw-class="['h-3 w-3 transition-transform', open && 'rotate-180']" aria-hidden="true" /></template>
          <template #default="{ close }">
            <button v-for="kind in kinds" :key="kind" type="button" :disabled="!allows({ role: message.role, kind })" :data-add-kind="kind" tw-class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-medium hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-700" @click="close({ restoreFocus: true }); add({ kind })">
              <component :is="partIcons[kind]" tw-class="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />{{ label({ kind }) }}
            </button>
            <p v-if="!compact" tw-class="px-2 py-1.5 text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.MessagePartsEditor__use_super_edit_for_other_roles() }}</p>
          </template>
        </MessageEditPopover>
        <button type="button" :disabled="message.role !== 'user'" :title="lazyStrings.HistoryManipulationModal__attach_media()" :aria-label="lazyStrings.HistoryManipulationModal__attach_media()" :data-testid="compact ? 'history-attach-media' : 'attach-edit-files'" tw-class="grid h-7 w-7 place-items-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-blue-700 disabled:opacity-40 dark:text-gray-400 dark:hover:bg-gray-700/70 dark:hover:text-blue-400" @click="fileInput?.click()"><PaperclipIcon tw-class="h-4 w-4" aria-hidden="true" /></button>
        <input ref="fileInput" type="file" multiple tw-class="hidden" data-testid="edit-file-input" @change="selectFiles({ event: $event })" />
        <MessageEditPopover :disabled="disabled" v-if="message.role === 'user' || message.role === 'assistant'" :label="lazyStrings.ReasoningSettings__think()" kind="text" align="left" :width-rem="16" data-testid="edit-effort">
          <template #trigger="{ open }"><BrainIcon tw-class="h-4 w-4" aria-hidden="true" />{{ lazyStrings.ReasoningSettings__think() }}<span tw-class="text-gray-500 dark:text-gray-400">{{ effortLabel() }}</span><ChevronDownIcon :tw-class="['h-3 w-3 transition-transform', open && 'rotate-180']" aria-hidden="true" /></template>
          <template #default="{ popupTarget }">
            <ReasoningSettings :selected-effort="effectiveEffort" surface="plain" layout="inline" notice="inline-help" :popup-target="popupTarget" tw-class="p-2" @update:effort="effort => setEffort({ effort })" />
          </template>
        </MessageEditPopover>
        <MessageEditPopover :disabled="disabled" :label="lazyStrings.MessagePartsEditor__message_details()" kind="icon" align="left" :width-rem="16" data-testid="edit-message-details">
          <template #trigger><Settings2Icon tw-class="h-4 w-4" aria-hidden="true" /></template>
          <template #default="{ popupTarget }">
            <div tw-class="grid gap-2 p-2 text-xs text-gray-600 dark:text-gray-400">
              <p tw-class="text-sm font-medium text-gray-700 dark:text-gray-200">{{ lazyStrings.MessagePartsEditor__message_details() }}</p>
              <div tw-class="grid gap-1">
                <span>{{ lazyStrings.MessagePartsEditor__role() }}</span>
                <SettingsSelect :model-value="message.role" :options="roleOptions" :label="lazyStrings.MessagePartsEditor__role()" size="compact" presentation="toolbar" :popup-target="popupTarget" data-testid="edit-message-role" @update:model-value="value => changeRole({ value })" />
              </div>
              <p v-if="roleOptions.some(option => option.disabled)" tw-class="text-gray-500 dark:text-gray-400">{{ lazyStrings.MessagePartsEditor__some_parts_need_the_current_role() }}</p>
              <template v-if="message.role === 'assistant'">
                <div tw-class="grid min-w-0 gap-1">
                  <span>{{ lazyStrings.MessagePartsEditor__recorded_model() }}</span>
                  <ModelSelector :model-value="message.modelId" :models="recordedModelOptions" :models-label="lazyStrings.MessagePartsEditor__recorded_model()" popup-presentation="inline" surface="settings" trigger-size="compact" refresh-visibility="hidden" allow-clear :clear-label="lazyStrings.MessagePartsEditor__no_recorded_model()" hide-first-use-download-hint data-testid="edit-recorded-model" @update:model-value="value => message.modelId = value" />
                  <details tw-class="group/model-id">
                    <summary tw-class="flex w-fit cursor-pointer list-none items-center gap-1 rounded px-1 py-1 text-gray-500 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500/40 dark:text-gray-400 dark:hover:text-blue-300">{{ lazyStrings.ModelSelectorStoredVariantsRow__model_id() }}<ChevronDownIcon tw-class="h-3 w-3 transition-transform group-open/model-id:rotate-180" aria-hidden="true" /></summary>
                    <MessageEditTextField :model-value="message.modelId ?? ''" :label="lazyStrings.ModelSelectorStoredVariantsRow__model_id()" format="code" @update:model-value="value => message.modelId = value || undefined" />
                  </details>
                </div>
                <div tw-class="grid gap-1">
                  <span>{{ lazyStrings.MessagePartsEditor__interruption() }}</span>
                  <SettingsSelect :model-value="message.interruption?.type ?? ''" :options="interruptionOptions" :label="lazyStrings.MessagePartsEditor__interruption()" size="compact" presentation="toolbar" :popup-target="popupTarget" @update:model-value="value => setInterruption({ value })" />
                </div>
                <MessageEditTextField v-if="message.interruption?.type === 'error'" v-model="message.interruption.message" :label="lazyStrings.MessagePartsEditor__interruption()" format="text" :rows="2" />
              </template>
              <div tw-class="grid gap-1 border-t border-gray-100 pt-1.5 dark:border-gray-700">
                <span>{{ lazyStrings.MessagePartsEditor__created_at() }}</span>
                <time tw-class="text-gray-700 dark:text-gray-300">{{ new Date(message.createdAt).toLocaleString() }}</time>
              </div>
            </div>
          </template>
        </MessageEditPopover>
        <slot name="tools" />
      </div>
      <div tw-class="ml-auto flex flex-wrap items-center justify-end gap-1.5">
        <button v-if="hasText" type="button" :title="lazyStrings.MessageItem__clear_all_text()" data-testid="clear-edit-content" tw-class="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700/70" @click="clearText"><XCircleIcon tw-class="h-3.5 w-3.5" aria-hidden="true" />{{ lazyStrings.MessageItem__clear() }}</button>
        <slot name="actions" />
      </div>
    </div>
    <slot />
  </div>

  <Teleport to="body">
    <div v-if="advanced" tw-class="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm sm:p-10">
      <div tw-class="h-full max-h-[90vh] w-full max-w-5xl">
        <AdvancedTextEditor :initial-value="advanced.value" :title="undefined" :mode="preferredEditorMode" @update:content="({ content }) => advanced?.apply({ value: content })" @update:mode="setPreferredEditorMode" @close="advanced = undefined" />
      </div>
    </div>
  </Teleport>
</template>
