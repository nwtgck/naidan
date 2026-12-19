<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue';
import { BracesIcon, CheckIcon, CopyIcon, PlusIcon, XIcon } from 'lucide-vue-next';
import type { SpeechSynthesisModel } from '@/01-models/audio-inference';
import { lazyStrings } from '@/strings';
import { scriptErrorMessage } from './script-data';
import { readScripts, type ScriptInput } from './script-json';
import { useScriptModel } from './script-model';
import ScriptModelChoice from './ScriptModelChoice.vue';
import type { Notation } from './speech-profile';

const props = defineProps<{
  allowInstructions: boolean, allowCaption: boolean, busy: boolean, remoteModels?: readonly SpeechSynthesisModel[],
}>();
const emit = defineEmits<{ add: [data: { scripts: ScriptInput[], modelId: string, notation: Notation }] }>();
const modelId = defineModel<string>('modelId', { required: true });
const voice = defineModel<string>('voice', { required: true });
const text = defineModel<string>('text', { required: true });
const instructions = defineModel<string>('instructions', { required: true });
const caption = defineModel<string>('caption', { required: true });
const seed = defineModel<string>('seed', { required: true });
const id = useId();
const dialog = ref<HTMLDialogElement>();
const area = ref<HTMLTextAreaElement>();
const draft = ref('');
const editing = ref(false);
const copied = ref(false);
const failed = ref(false);
const copyLabel = computed(() => copied.value ? lazyStrings.ScriptJson__copied() : lazyStrings.ScriptJson__copy_script_data());

function open({ pasted }: { pasted?: string }) {
  choice.reset();
  draft.value = pasted ?? JSON.stringify({
    text: text.value,
    instructions: props.allowInstructions ? instructions.value : undefined,
    voice_caption: props.allowCaption ? caption.value : undefined,
    seed: seed.value && Number.isSafeInteger(Number(seed.value)) ? Number(seed.value) : undefined,
  }, undefined, 2);
  copied.value = failed.value = false;
  editing.value = true;
  dialog.value?.showModal();
  void nextTick(() => {
    area.value?.focus();
    if (pasted === undefined) {
      area.value?.select();
    }
  });
}

const parsed = computed(() => readScripts({ source: draft.value }));
const choice = useScriptModel({
  input: () => editing.value ? parsed.value : { kind: 'scripts' },
  current: () => editing.value ? modelId.value : '',
  getRemote: () => props.remoteModels,
});
const { profile, id: selected } = choice;
const contents = computed(() => {
  const result = parsed.value;
  switch (result.kind) {
  case 'invalid': return;
  case 'scripts': return result;
  default: throw new Error(String(result satisfies never));
  }
});
const scripts = computed(() => contents.value?.scripts ?? []);
const ignored = computed(() => {
  if (!contents.value) {
    return [];
  }
  const keys = [...contents.value.extraKeys];
  if (selected.value && !profile.value.instructions && scripts.value.some(item => item.instructions !== undefined)) {
    keys.push('instructions');
  }
  if (selected.value && !profile.value.caption && scripts.value.some(item => item.voice_caption !== undefined)) {
    keys.push('voice_caption');
  }
  return keys;
});

function add() {
  if (!scripts.value.length || !selected.value) {
    return;
  }
  emit('add', {
    scripts: scripts.value.map(({ text, instructions, voice_caption, seed, ...rest }) => {
      rest satisfies Record<PropertyKey, never>;
      return {
        text,
        instructions: profile.value.instructions ? instructions : undefined,
        voice_caption: profile.value.caption ? voice_caption : undefined,
        seed,
      };
    }),
    modelId: selected.value,
    notation: profile.value.notation,
  });
  dialog.value?.close();
}

function apply() {
  const [value] = scripts.value;
  if (!value || scripts.value.length !== 1 || !selected.value || props.busy) {
    return;
  }
  modelId.value = selected.value;
  text.value = value.text;
  if (profile.value.instructions && value.instructions !== undefined) {
    instructions.value = value.instructions;
  }
  if (profile.value.caption && value.voice_caption !== undefined) {
    voice.value = 'new';
    caption.value = value.voice_caption;
  }
  if (value.seed !== undefined) {
    seed.value = String(value.seed);
  }
  dialog.value?.close();
}

async function copy() {
  const source = draft.value;
  try {
    await navigator.clipboard.writeText(source);
    if (source === draft.value) {
      copied.value = true;
      failed.value = false;
    }
  } catch {
    if (source === draft.value) {
      copied.value = false;
      failed.value = true;
      area.value?.select();
    }
  }
}

defineExpose({ open, ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <button type="button" class="ms-row json-button" data-testid="script-open" :title="lazyStrings.ScriptJson__edit_json_jsonl_or_yaml()" @click="open({})">
    <BracesIcon :size="14" />{{ lazyStrings.ScriptJson__script_data() }}
  </button>
  <dialog ref="dialog" data-testid="script-dialog" :aria-labelledby="id" @close="editing = false" class="ms-panel json-dialog">
    <div class="ms-between">
      <h2 :id="id" class="ms-row"><BracesIcon :size="17" class="ms-accent" />{{ lazyStrings.ScriptJson__edit_script_and_settings() }}</h2>
      <button type="button" class="ms-icon" :aria-label="lazyStrings.ScriptJson__close()" @click="dialog?.close()"><XIcon :size="16" /></button>
    </div>
    <div class="ms-stack json-content">
      <textarea ref="area" v-model="draft" data-testid="script-input" :aria-label="lazyStrings.ScriptJson__script_data()"
                spellcheck="false" autocapitalize="off" autocorrect="off" @input="copied = failed = false" />
      <small v-if="parsed.kind === 'invalid'" role="alert">{{ scriptErrorMessage({ error: parsed }) }}</small>
      <small v-else-if="scripts.length > 1">{{ lazyStrings.ScriptJson__create_a_session_per_script() }}</small>
      <small v-else>{{ lazyStrings.ScriptJson__paste_multiple_scripts() }}</small>
      <small v-if="ignored.length" class="ignored" data-testid="script-ignored">{{ lazyStrings.ScriptJson__ignored_fields({ fields: ignored.join(', ') }) }}</small>
    </div>
    <ScriptModelChoice v-if="editing" :choice="choice" :dialog="dialog" collection="scripts" />
    <div class="ms-between ms-wrap">
      <button type="button" class="ms-icon" :aria-label="copyLabel" :title="copyLabel" @click="copy"><component :is="copied ? CheckIcon : CopyIcon" :size="16" /></button>
      <small v-if="failed" role="status">{{ lazyStrings.ScriptJson__copy_manually() }}</small>
      <button v-if="scripts.length > 1" type="button" data-testid="script-add" class="ms-primary" :disabled="!selected" @click="add">
        <PlusIcon :size="15" />{{ lazyStrings.ScriptJson__add_scripts({ count: scripts.length }) }}
      </button>
      <div v-else class="ms-row ms-wrap">
        <button v-if="text" type="button" data-testid="script-add" class="ms-button" :disabled="!scripts.length || !selected" @click="add">
          <PlusIcon :size="14" />{{ lazyStrings.ScriptJson__add_as_new() }}
        </button>
        <button type="button" class="ms-primary" data-testid="script-apply" :disabled="!scripts.length || !selected || busy" @click="apply">{{ lazyStrings.ScriptJson__apply_to_script() }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.json-button {
  font-size: 12px;
  gap: 5px;
  padding: 5px 8px;
  border-radius: 7px;
  color: var(--muted);
}
.json-button:hover {
  background: var(--subtle);
  color: var(--accent);
}
.json-dialog:not([open]) {
  display: none;
}
.json-dialog {
  color: inherit;
  width: min(580px, 94vw);
  margin: auto;
  overflow-y: auto;
  box-shadow: 0 18px 65px #0002;
}
.json-dialog::backdrop {
  background-color: #0f172a66;
}
.json-content {
  gap: 9px;
}
.json-dialog .json-content textarea {
  font: 13px/1.7 ui-monospace, monospace;
  height: min(36dvh, 300px);
  min-height: 100px;
  background-color: var(--canvas);
}
.json-dialog .ms-primary {
  min-height: 38px;
  width: auto;
  padding-block: 7px;
}
.json-dialog small {
  overflow-wrap: anywhere;
}
.json-dialog .ignored {
  color: light-dark(#985817, #efbb76);
}
.json-dialog [role=alert] {
  color: #dc6464;
}
</style>
