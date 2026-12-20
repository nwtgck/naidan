<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue';
import { BracesIcon, CheckIcon, CodeIcon, CopyIcon, PlusIcon, XIcon } from 'lucide-vue-next';
import type { SpeechSynthesisModel } from '@/01-models/audio-inference';
import type { DramaActor, DramaLine } from '@/01-models/audio-workspace';
import { lazyStrings } from '@/strings';
import { assignCast, dramaText, readDrama, scriptData } from './drama-script';
import { defaultModel } from './models';
import { scriptErrorMessage } from './script-data';
import { useScriptModel } from './script-model';
import ScriptModelChoice from './ScriptModelChoice.vue';
import type { Notation } from './speech-profile';

const props = defineProps<{
  cast: DramaActor[], lines: DramaLine[], modelId: string, whole: boolean, nativeScene: boolean, busy: boolean,
  hasWholeTake?: boolean, remoteModels?: readonly SpeechSynthesisModel[],
}>();
const emit = defineEmits<{ apply: [data: {
  cast: DramaActor[], lines: DramaLine[], modelId: string, notation: Notation, whole: boolean, unchanged: boolean, destination: 'current' | 'new',
}] }>();
const dialog = ref<HTMLDialogElement>();
const editor = ref<HTMLTextAreaElement>();
const draft = ref('');
const editing = ref(false);
const id = useId();
const copied = ref(false);
const failed = ref(false);
const initial = ref('');
const parsed = computed(() => readDrama({ source: draft.value }));
const rawScene = computed(() => parsed.value.kind === 'dialogue' && parsed.value.format === 'Drama 3');
const choice = useScriptModel({
  input: () => editing.value ? parsed.value : { kind: 'dialogue' },
  current: () => {
    if (!editing.value) {
      return '';
    }
    if (!rawScene.value || props.nativeScene) {
      return props.modelId;
    }
    if (props.remoteModels) {
      return props.remoteModels.find(model => model.kind === 'drama3')?.modelId ?? '';
    }
    return defaultModel({ name: 'Drama 3' });
  },
  getRemote: () => props.remoteModels,
});
const whole = computed(() => {
  if (!rawScene.value && choice.id.value === props.modelId) {
    return props.whole;
  }
  const profile = choice.profile.value.profile;
  switch (profile) {
  case 'unknown': return props.whole;
  case 'drama3': return true;
  case 'qwen':
  case 'qwen-instruct':
  case 'irodori-v4':
  case 'irodori-v5':
  case 'irodori-v5-mf': return false;
  default: throw new Error(String(profile satisfies never));
  }
});
const preview = computed(() => {
  const input = parsed.value;
  switch (input.kind) {
  case 'invalid': return;
  case 'dialogue': return { ...assignCast({ entries: input.entries, previous: props.cast }), format: input.format };
  default: throw new Error(String(input satisfies never));
  }
});
const castSummary = computed(() => {
  const script = preview.value;
  if (!script) {
    return;
  }
  return [...new Set(script.lines.map(line => line.actor))].map(slot => {
    const actor = script.cast[slot]!;
    if (!choice.id.value) {
      return actor.name;
    }
    if (whole.value) {
      const notation = choice.profile.value.notation;
      switch (notation) {
      case 'cues': return lazyStrings.DramaScriptDialog__speaker_number({ name: actor.name, number: slot });
      case 'plain':
      case 'tags':
      case 'emoji': return actor.name;
      default: throw new Error(String(notation satisfies never));
      }
    }
    const voice = choice.profile.value.custom ? actor.saved : actor.voice;
    return voice ? lazyStrings.DramaScriptDialog__actor_voice({ name: actor.name, voice }) : actor.name;
  }).join(', ');
});
const hasTakes = computed(() => props.hasWholeTake || props.lines.some(item => item.takes > 0 || item.output));
const existing = computed(() => hasTakes.value || props.lines.some(item => item.text));
const replacesTakes = computed(() => draft.value !== initial.value && hasTakes.value);

function open({ pasted, raw }: { pasted?: string, raw?: boolean }) {
  choice.reset();
  initial.value = raw ? dramaText({ lines: props.lines }) : scriptData({
    cast: props.cast,
    lines: props.lines,
    numbered: props.nativeScene,
  }).map(line => JSON.stringify(line)).join('\n');
  draft.value = pasted ?? initial.value;
  copied.value = failed.value = false;
  editing.value = true;
  dialog.value?.showModal();
  void nextTick(() => {
    editor.value?.focus();
    if (pasted === undefined) {
      editor.value?.select();
    }
  });
}

function apply({ destination }: { destination: 'current' | 'new' }) {
  const script = preview.value;
  const modelId = choice.id.value;
  if (!script || !modelId || (props.busy && destination === 'current')) {
    return;
  }
  emit('apply', {
    cast: script.cast,
    lines: script.lines,
    modelId,
    notation: choice.profile.value.notation,
    whole: whole.value,
    unchanged: initial.value === draft.value,
    destination,
  });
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
      editor.value?.select();
    }
  }
}

defineExpose({ open, ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <button v-if="nativeScene" type="button" class="ms-row edit-script" :title="lazyStrings.DramaScriptDialog__edit_raw_drama_3()" @click="open({ raw: true })">
    <CodeIcon :size="14" />Raw
  </button>
  <button type="button" class="ms-row edit-script" data-testid="drama-script-open" :title="lazyStrings.DramaScriptDialog__edit_script_formats()" @click="open({})">
    <BracesIcon :size="14" />{{ lazyStrings.DramaScriptDialog__bulk_edit() }}
  </button>
  <dialog ref="dialog" data-testid="script-dialog" :aria-labelledby="id" @close="editing = false" class="ms-panel script-dialog">
    <div class="ms-between">
      <h2 :id="id" class="ms-row"><BracesIcon class="ms-accent" :size="17" />{{ lazyStrings.DramaScriptDialog__edit_entire_script() }}</h2>
      <button type="button" class="ms-icon" :aria-label="lazyStrings.DramaScriptDialog__close()" @click="dialog?.close()"><XIcon :size="16" /></button>
    </div>
    <div class="ms-stack data">
      <div class="ms-between">
        <small>{{ lazyStrings.DramaScriptDialog__script_formats() }}</small>
        <button type="button" class="ms-row edit-script" @click="copy">
          <component :is="copied ? CheckIcon : CopyIcon" :size="14" />{{ copied ? lazyStrings.DramaScriptDialog__copied() : lazyStrings.DramaScriptDialog__copy() }}
        </button>
      </div>
      <textarea ref="editor" v-model="draft" :aria-label="lazyStrings.DramaScriptDialog__script_data()" spellcheck="false" autocapitalize="off" autocorrect="off"
                data-testid="drama-script-input" :placeholder="lazyStrings.DramaScriptDialog__example_line()" @input="copied = failed = false" />
      <small v-if="failed" role="status">{{ lazyStrings.DramaScriptDialog__copy_manually() }}</small>
      <small v-if="parsed.kind === 'invalid'" role="alert">{{ scriptErrorMessage({ error: parsed }) }}</small>
      <div v-else-if="preview" class="ms-row preview">
        <span class="ms-badge">{{ preview.format }}</span>
        <strong>{{ lazyStrings.DramaScriptDialog__line_count({ count: preview.lines.length }) }}</strong>
        <small class="ms-truncate" :title="castSummary">{{ castSummary }}</small>
      </div>
    </div>
    <small v-if="rawScene">{{ lazyStrings.DramaScriptDialog__keep_cues_in_speaker_lines() }}</small>
    <small v-else>{{ lazyStrings.DramaScriptDialog__speaker_and_text_help() }}</small>
    <ScriptModelChoice v-if="editing" :choice="choice" :dialog="dialog" collection="lines">
      <small v-if="choice.id.value" class="ms-badge">{{ whole ? lazyStrings.DramaScriptDialog__generate_together() : lazyStrings.DramaScriptDialog__generate_per_line() }}</small>
    </ScriptModelChoice>
    <small v-if="replacesTakes && preview" class="notice" data-testid="drama-script-replace-warning">
      {{ lazyStrings.DramaScriptDialog__applying_replaces_takes() }}
    </small>
    <div class="ms-row ms-wrap footer">
      <button v-if="existing" type="button" class="ms-button" data-testid="drama-script-new" :disabled="!preview || !choice.id.value" @click="apply({ destination: 'new' })">
        <PlusIcon :size="14" />{{ lazyStrings.DramaScriptDialog__open_as_new_script() }}
      </button>
      <button type="button" class="ms-primary" data-testid="drama-script-apply" :disabled="!preview || !choice.id.value || busy" @click="apply({ destination: 'current' })">
        {{ lazyStrings.DramaScriptDialog__apply_to_script() }}
      </button>
    </div>
  </dialog>
</template>

<style scoped>
.edit-script {
  border-radius: 8px;
  color: var(--muted);
  padding: 6px 8px;
  font-size: 12px;
  gap: 5px;
  white-space: nowrap;
}
.edit-script:hover {
  background: var(--subtle);
  color: var(--accent);
}
.script-dialog:not([open]) {
  display: none;
}
.script-dialog {
  color: inherit;
  margin: auto;
  width: min(680px, 94vw);
  overflow-y: auto;
  box-shadow: 0 18px 65px #0002;
  gap: 14px;
}
.script-dialog::backdrop {
  background: #0f172a66;
}
.data {
  gap: 8px;
}
.script-dialog .data textarea {
  background: var(--canvas);
  font: 13px/1.8 ui-monospace, monospace;
  height: min(36dvh, 315px);
  min-height: 110px;
  overflow-wrap: anywhere;
}
.preview {
  font-size: 12px;
  white-space: nowrap;
  min-height: 24px;
}
.preview strong {
  font-weight: 500;
}
.script-dialog [role=alert] {
  color: #dc6464;
  min-height: 24px;
}
.script-dialog .notice {
  color: light-dark(#93511a, #efbb76);
}
.footer {
  justify-content: flex-end;
}
.footer .ms-primary {
  width: auto;
  min-height: 38px;
  padding-block: 7px;
}
</style>
