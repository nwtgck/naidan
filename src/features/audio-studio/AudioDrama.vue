<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue';
import { AudioLinesIcon, ChevronDownIcon, ChevronUpIcon, DownloadIcon, HeadphonesIcon, ListMusicIcon, PlayIcon, PlusIcon, RefreshCwIcon, SlidersHorizontalIcon, SquareIcon, Trash2Icon, UserRoundCheckIcon, UsersIcon, XIcon } from 'lucide-vue-next';
import { maxReferenceSeconds } from '@/01-models/audio-inference';
import type { DramaActor, DramaLine, DramaSession } from '@/01-models/audio-workspace';
import SettingsFormSelect from '@/components/SettingsFormSelect.vue';
import SettingsSelect from '@/components/SettingsSelect.vue';
import { ensureStrings, lazyStrings } from '@/strings';
import AudioTarget from './AudioTarget.vue';
import { useAudioTarget } from './audio-target';
import { newActor } from './drama-script';
import { characterVoice, createVoiceReference, sameVoiceTarget } from './drama-voice';
import DramaScriptDialog from './DramaScriptDialog.vue';
import ExportOptions from './ExportOptions.vue';
import { mixDialogue, type DramaMix } from './mix';
import { generateDrama, takeChanged } from './mix-generation';
import { defaultModel, modelFor, studioDownloadRequest } from './models';
import { spokenText } from './script-cues';
import { useSpeechProfile, type Notation } from './speech-profile';
import SpeechScriptEditor from './SpeechScriptEditor.vue';
import StudioLayout from './StudioLayout.vue';
import StudioModelSelector from './StudioModelSelector.vue';
import StudioPlayer from './StudioPlayer.vue';
import StudioRunButton from './StudioRunButton.vue';
import StudioSelect from './StudioSelect.vue';
import StudioSlider from './StudioSlider.vue';
import { clock, speakers, useAudioProjects, useAudioRun, voiceLibrary, voiceRecording } from './studio';

const scriptDialog = ref<InstanceType<typeof DramaScriptDialog>>();
const directions = computed(() => [
  lazyStrings.AudioDrama__whisper(), lazyStrings.AudioDrama__cheerfully(), lazyStrings.AudioDrama__calmly(),
  lazyStrings.AudioDrama__surprised(), lazyStrings.AudioDrama__confused(), lazyStrings.AudioDrama__laughing(),
  lazyStrings.AudioDrama__slowly(), lazyStrings.AudioDrama__forcefully(),
].flatMap(value => value ? [{ value, label: value }] : []));

function newLine({ id, actor }: { id: number, actor: number }): DramaLine {
  return { id, actor, text: '', direction: '', pause: 0.6, takes: 0 };
}

function blank(): Omit<DramaSession, 'id' | 'name'> {
  return {
    cast: [newActor({ index: 0 }), newActor({ index: 1 })],
    lines: [newLine({ id: 1, actor: 0 })],
    whole: false,
    mixes: 0,
    scriptModel: defaultModel({ name: 'Drama 3' }),
    lineModel: defaultModel({ name: 'Qwen3-TTS 1.7B' }),
  };
}

const { project, addProjects, ready, saveError } = useAudioProjects({
  kind: 'drama',
  path: '/audio-drama',
  title: lazyStrings.launcher__audio_drama(),
  blank,
});
const selected = ref(1);
const time = ref(0);
const playing = ref(false);
const exporting = ref(false);
const audition = ref<{ id?: number, voiceId?: string, playing: boolean }>();
const currentLine = ref<number>();
const preparingVoice = ref(false);
const { progress, error, start, stop } = useAudioRun({ project });
const busy = computed(() => !!progress.value);
const model = computed({
  get: () => project.value.whole ? project.value.scriptModel : project.value.lineModel,
  set: id => {
    // When both kinds are shown together, pick the matching mode and keep
    // the other model available if the author switches back.
    const kind = target.remote.value
      ? remoteModels.value?.find(item => item.modelId === id)?.kind
      : modelFor({ modelId: id })?.speech;
    if (kind) {
      project.value.whole = kind === 'drama3';
    }
    if (project.value.whole) {
      project.value.scriptModel = id;
    } else {
      project.value.lineModel = id;
    }
  },
});
const target = useAudioTarget({
  task: 'synthesis',
  getPeer: () => project.value,
  setPeer({ peerId, peerPublicKey }) {
    project.value.lineModel = '';
    project.value.scriptModel = '';
    project.value.peerId = peerId;
    project.value.peerPublicKey = peerPublicKey;
  },
});
const remoteModels = computed(() => target.remote.value ? target.synthesisModels.value : undefined);
const speech = useSpeechProfile({ getId: () => model.value, getRemote: () => remoteModels.value });
const nativeScene = computed(() => project.value.whole && speech.value.profile === 'drama3');
const tooManyActors = computed(() => nativeScene.value && project.value.lines.some(item => item.text.trim() && item.actor >= 16));
const mismatch = computed(() => speech.value.profile !== 'unknown' && project.value.whole !== (speech.value.profile === 'drama3'));
const canRun = computed(() => ready.value && target.ready.value && !!model.value && speech.value.profile !== 'unknown' && !mismatch.value && !tooManyActors.value);
const download = computed(() => !target.remote.value && !!studioDownloadRequest({ modelId: model.value }));
const characters = computed(() => project.value.cast.map((item, index) => ({ value: index, label: item.name })));
const cast = computed(() => project.value.cast.map(actor => {
  const reference = characterVoice({ project: project.value, actor });
  const automatic = !speech.value.referenceRequired || !!reference;
  const library = voiceLibrary.value.map(name => ({ value: 'saved:' + name, label: name }));
  if (actor.saved && !voiceLibrary.value.includes(actor.saved)) {
    library.unshift({ value: 'saved:' + actor.saved, label: actor.saved });
  }
  const selectedVoice = actor.saved ? 'saved:' + actor.saved : actor.autoVoice === false ? 'none' : 'auto';
  const options = [
    ...automatic ? [{
      value: 'auto',
      label: reference ? lazyStrings.AudioDrama__script_voice() : lazyStrings.AudioDrama__choose_automatically(),
      detail: reference ? undefined : lazyStrings.AudioDrama__use_a_line_or_sample(),
    }] : [],
    ...reference && !speech.value.referenceRequired ? [{ value: 'reset', label: lazyStrings.AudioDrama__choose_a_new_voice() }] : [],
    ...library,
    ...speech.value.referenceRequired ? [] : [{ value: 'none', label: lazyStrings.AudioDrama__no_reference() }],
  ];
  return { actor, reference, selectedVoice: options.some(option => option.value === selectedVoice) ? selectedVoice : undefined, options };
}));

function selectVoice({ actor, value }: { actor: DramaActor, value: string }) {
  audition.value = undefined;
  actor.saved = value.startsWith('saved:') ? value.slice('saved:'.length) : '';
  actor.autoVoice = value !== 'none';
  if (value === 'reset') {
    actor.voiceReference = undefined;
  }
}

function pinVoice({ line }: { line: DramaLine }) {
  const actor = project.value.cast[line.actor];
  const take = line.output;
  if (!actor || busy.value || !take || take.duration > maxReferenceSeconds || !sameVoiceTarget({ project: project.value, recording: take })) {
    return;
  }
  selectVoice({ actor, value: 'auto' });
  actor.voiceReference = createVoiceReference({
    audio: take.audio,
    duration: take.duration,
    peerId: take.peerId,
    peerPublicKey: take.peerPublicKey,
  });
}

const rows = computed(() => project.value.lines.map((item, index) => ({
  item,
  label: lazyStrings.AudioDrama__line({ number: index + 1 }),
  direction: lazyStrings.AudioDrama__direction_for_line({ number: index + 1 }),
  changed: !project.value.whole && takeChanged({ project: project.value, profile: speech.value, line: item }),
})));
const linePlaceholder = computed(() => lazyStrings.AudioDrama__enter_a_line());
const directionPlaceholder = computed(() => lazyStrings.AudioDrama__acting_direction());
const focus = computed(() => project.value.lines.find(item => item.id === selected.value));
const canPause = computed(() => !project.value.whole && focus.value && project.value.lines.at(-1) !== focus.value);
// Keep the original take for undo, but never play a cleared line in the mix.
// Keeping the list identity stable avoids re-encoding on every keystroke.
const spokenLines = computed<DramaLine[]>(previous => {
  const lines = project.value.lines.filter(line => line.text.trim());
  return previous?.length === lines.length && lines.every((item, index) => previous[index] === item) ? previous : lines;
});
const missingVoices = computed(() => {
  const missing = new Set<number>();
  if (speech.value.custom && !project.value.whole) {
    for (const line of spokenLines.value) {
      const entry = cast.value[line.actor];
      const name = entry?.actor.saved;
      if (name ? !voiceRecording({ name }) : speech.value.referenceRequired && (!entry?.reference || entry.actor.autoVoice === false)) {
        missing.add(line.actor);
      }
    }
  }
  return missing;
});
const missingNames = computed(() => Array.from(missingVoices.value, index => project.value.cast[index]?.name || String(index + 1)).join(', '));
const partial = computed(() => !project.value.whole && spokenLines.value.some(item => !item.output));
const changed = computed(() => project.value.whole
  ? takeChanged({ project: project.value, profile: speech.value, line: undefined })
  : rows.value.some(row => row.changed && row.item.text.trim()));

const mix = shallowRef<DramaMix>();
const mixFailed = ref(false);
const mixing = ref(false);
const recording = computed(() => project.value.whole ? project.value.output : mix.value);
// A whole-scene take has no per-line timestamps.
const clips = computed(() => project.value.whole || busy.value ? [] : spokenLines.value.flatMap(line =>
  line.output ? [{ id: line.id, pause: line.pause, audio: line.output.audio }] : []));
watch([project, clips], ([active, items], [previous], onCleanup) => {
  mixFailed.value = false;
  mixing.value = items.length > 0;
  if (active !== previous || !items.length) {
    mix.value = undefined;
  }
  if (!items.length) {
    return;
  }
  playing.value = false;
  const controller = new AbortController();
  const { signal } = controller;
  async function rebuild() {
    try {
      const result = await mixDialogue({ clips: items, signal });
      if (!signal.aborted) {
        mix.value = result;
      }
    } catch {
      if (!signal.aborted) {
        mix.value = undefined;
        mixFailed.value = true;
      }
    } finally {
      if (!signal.aborted) {
        mixing.value = false;
      }
    }
  }
  // A continuous slider drag should not encode the entire play on each input.
  const timer = mix.value ? setTimeout(() => {
    void rebuild();
  }, 120) : undefined;
  if (timer === undefined) {
    void rebuild();
  }
  onCleanup(() => {
    clearTimeout(timer);
    controller.abort();
  });
}, { immediate: true });
const timeline = computed(() => {
  const lines = new Map(project.value.lines.map((item, index) => [item.id, { item, index }]));
  return mix.value?.segments.flatMap(segment => {
    const line = lines.get(segment.id);
    return line ? [{ ...segment, ...line }] : [];
  }) ?? [];
});
watch(recording, () => {
  playing.value = false;
  time.value = 0;
});
watch(project, () => {
  selected.value = project.value.lines[0]?.id ?? 0;
  exporting.value = false;
}, { immediate: true });
watch([project, () => project.value.whole, busy], () => {
  playing.value = false;
  audition.value = undefined;
});
watch(playing, active => {
  if (active) {
    audition.value = undefined;
  }
});

function jump({ id }: { id: number }) {
  selected.value = id;
  time.value = timeline.value.find(part => part.id === id)?.from ?? 0;
  playing.value = false;
  audition.value = undefined;
}

function preview({ id, voiceId }: { id?: number, voiceId?: string }) {
  playing.value = false;
  audition.value = audition.value?.id === id && audition.value?.voiceId === voiceId ? undefined : { id, voiceId, playing: true };
}

async function applyScript({ cast, lines, modelId, notation, whole, unchanged, destination }: {
  cast: DramaActor[], lines: DramaLine[], modelId: string, notation: Notation, whole: boolean, unchanged: boolean, destination: 'new' | 'current',
}) {
  const active = project.value;
  const next = {
    mixes: 0,
    cast,
    lines,
    whole,
    peerId: active.peerId,
    peerPublicKey: active.peerPublicKey,
    lineModel: whole ? active.lineModel : modelId,
    scriptModel: whole ? modelId : active.scriptModel,
  };
  switch (destination) {
  case 'new': {
    next.cast = cast.map(actor => ({ ...actor, voiceReference: undefined }));
    const title = spokenText({ text: lines[0]?.text ?? '', notation }).trim().split('\n')[0] || await ensureStrings.AudioDrama__new_script();
    addProjects({ drafts: [{ ...next, name: Array.from(title).slice(0, 32).join('') }], selectFirst: !busy.value });
    return;
  }
  case 'current': {
    if (unchanged) {
      active.whole = whole;
      model.value = modelId;
      return;
    }
    // Keep each editor's undo history attached to its own line.
    const lastId = active.lines.reduce((highest, item) => Math.max(highest, item.id), 0);
    next.lines = lines.map(item => ({ ...item, id: item.id + lastId }));
    Object.assign(active, next, { output: undefined });
    exporting.value = false;
    jump({ id: active.lines[0]?.id ?? 0 });
    return;
  }
  default: {
    const exhaustive: never = destination;
    throw new Error(String(exhaustive));
  }
  }
}

function addLine() {
  const { lines, cast } = project.value;
  if (!cast.length) {
    cast.push(newActor({ index: 0 }));
  }
  const id = lines.reduce((highest, item) => Math.max(highest, item.id), 0) + 1;
  lines.push(newLine({ id, actor: ((lines.at(-1)?.actor ?? -1) + 1) % cast.length }));
  jump({ id });
}

function move({ index, offset }: { index: number, offset: number }) {
  const lines = project.value.lines;
  const entry = lines.splice(index, 1)[0]!;
  lines.splice(index + offset, 0, entry);
  jump({ id: entry.id });
}

function remove({ index }: { index: number }) {
  const lines = project.value.lines;
  lines.splice(index, 1);
  jump({ id: lines[Math.min(index, lines.length - 1)]?.id ?? 0 });
}

function run({ only }: { only: DramaLine | undefined }) {
  if (!canRun.value || busy.value || (only ? missingVoices.value.has(only.actor) : missingVoices.value.size > 0)) {
    return;
  }
  const active = project.value;
  const profile = speech.value;
  currentLine.value = undefined;
  preparingVoice.value = false;
  playing.value = false;
  audition.value = undefined;
  void start({
    run: ({ signal, onProgress }) => generateDrama({
      project: active,
      profile,
      only,
      signal,
      onProgress,
      recording: voiceRecording,
      target: { inference: target.inference(), remote: target.remote.value },
      onLine: ({ line, preparingVoice: preparing }) => {
        currentLine.value = line?.id;
        preparingVoice.value = preparing;
      },
    }),
  });
}

function tint({ index }: { index: number }) {
  return ['#5b95ef', '#ba85cd', '#28ab9a', '#da9450'][index % 4];
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <StudioLayout v-if="ready" v-model:name="project.name" :title="lazyStrings.launcher__audio_drama()" :icon="HeadphonesIcon">
    <template #actions>
      <button type="button" class="ms-button" data-testid="drama-export" :disabled="!recording || mixing" :aria-expanded="exporting" @click="exporting = !exporting">
        <DownloadIcon :size="15" />{{ lazyStrings.AudioDrama__save_audio() }}
      </button>
    </template>
    <p v-if="saveError" role="alert" class="notice">{{ saveError }}</p>
    <div :key="project.id" class="ms-columns drama ms-enter">
      <div class="ms-stack">
        <div class="ms-between ms-wrap">
          <div class="ms-row"><h2>{{ lazyStrings.AudioDrama__script() }}</h2><span class="ms-badge">{{ lazyStrings.AudioDrama__line_count({ count: project.lines.length }) }}</span></div>
          <div class="ms-row ms-wrap script-actions">
            <DramaScriptDialog ref="scriptDialog" :cast="project.cast" :lines="project.lines" :model-id="model" :whole="project.whole"
                               :has-whole-take="!!project.output" :native-scene="nativeScene" :busy :remote-models="remoteModels" @apply="applyScript" />
            <button type="button" class="ms-button" data-testid="drama-add-line" @click="addLine"><PlusIcon :size="14" />{{ lazyStrings.AudioDrama__add_line() }}</button>
          </div>
        </div>
        <div class="ms-stack lines">
          <section v-for="({ item, label, direction, changed: lineChanged }, i) in rows" :key="item.id" class="ms-panel line"
                   :style="{ '--actor': tint({ index: item.actor }) }" :data-current="item.id === selected" :data-testid="'drama-line-' + item.id" @focusin="selected = item.id" @click="selected = item.id">
            <div class="ms-between">
              <div class="ms-row">
                <button type="button" class="ms-times" :title="lazyStrings.AudioDrama__go_to_line()" @click="jump({ id: item.id })">{{ String(i + 1).padStart(2, '0') }}</button>
                <span class="dot" />
                <SettingsFormSelect v-model="item.actor" :options="characters" presentation="inline" :label="lazyStrings.AudioDrama__character()" :disabled="false" />
              </div>
              <div class="ms-row tools">
                <button type="button" class="ms-icon" data-testid="drama-move-up" :aria-label="lazyStrings.AudioDrama__move_up()" :disabled="!i" @click.stop="move({ index: i, offset: -1 })"><ChevronUpIcon :size="16" /></button>
                <button type="button" class="ms-icon" data-testid="drama-move-down" :aria-label="lazyStrings.AudioDrama__move_down()" :disabled="i === project.lines.length - 1" @click.stop="move({ index: i, offset: 1 })"><ChevronDownIcon :size="16" /></button>
                <button type="button" class="ms-icon" data-testid="drama-delete-line" :aria-label="lazyStrings.AudioDrama__delete_line()" @click.stop="remove({ index: i })"><Trash2Icon :size="15" /></button>
              </div>
            </div>
            <SpeechScriptEditor v-model="item.text" compact :notation="speech.notation" :placeholder="linePlaceholder" :label @script="scriptDialog?.open({ pasted: $event })" />
            <div class="ms-between ms-wrap">
              <SpeechScriptEditor v-if="speech.instructions || nativeScene" v-model="item.direction" class="direction-control"
                                  single-line notation="plain" :placeholder="directionPlaceholder" :label="direction">
                <template #leading="{ replace }">
                  <SettingsSelect v-if="speech.notation === 'plain'" :model-value="undefined" :options="directions"
                                  :placeholder="lazyStrings.AudioDrama__direction()" :label="direction" size="compact" presentation="inline" @update:model-value="replace" />
                </template>
              </SpeechScriptEditor>
              <div v-if="!project.whole" class="ms-row line-actions">
                <small v-if="lineChanged">{{ lazyStrings.AudioDrama__edited() }}</small>
                <button v-if="speech.custom && item.output && sameVoiceTarget({ project, recording: item.output })" type="button" class="ms-icon" data-testid="drama-pin-voice"
                        :disabled="busy || item.output.duration > maxReferenceSeconds || cast[item.actor]?.reference?.audio === item.output.audio && cast[item.actor]?.selectedVoice === 'auto'"
                        :title="lazyStrings.AudioDrama__use_this_voice()" :aria-label="lazyStrings.AudioDrama__use_this_voice()" @click="pinVoice({ line: item })">
                  <UserRoundCheckIcon :size="16" />
                </button>
                <button v-if="item.output" type="button" class="ms-icon" data-testid="drama-preview" :aria-label="audition?.id === item.id ? lazyStrings.AudioDrama__stop_preview() : lazyStrings.AudioDrama__play_line()" @click="preview({ id: item.id })">
                  <component :is="audition?.id === item.id ? (audition.playing ? SquareIcon : XIcon) : PlayIcon" :size="13" fill="currentColor" />
                </button>
                <button type="button" class="ms-row retake" data-testid="drama-generate-line" :disabled="!canRun || !item.text.trim() || busy || missingVoices.has(item.actor)" @click="run({ only: item })">
                  <RefreshCwIcon :size="13" />
                  {{ busy && currentLine === item.id ? lazyStrings.AudioDrama__generating() : download ? lazyStrings.AudioDrama__download_and_generate() : item.output ? lazyStrings.AudioDrama__regenerate() : lazyStrings.AudioDrama__generate_line() }}
                  <span v-if="item.takes > 1" class="ms-badge">{{ item.takes }}</span>
                </button>
              </div>
            </div>
            <StudioPlayer v-if="audition?.id === item.id && item.output" :audio="item.output.audio" :duration="item.output.duration" v-model:playing="audition.playing" hide-wave />
          </section>
          <button type="button" class="ms-button" @click="addLine"><PlusIcon :size="15" />{{ lazyStrings.AudioDrama__add_line() }}</button>
        </div>
      </div>
      <div class="ms-stack mix">
        <section class="ms-panel">
          <div class="ms-between">
            <h2 class="ms-row"><UsersIcon :size="17" class="ms-accent" />{{ lazyStrings.AudioDrama__cast() }}</h2>
            <button type="button" class="ms-button" @click="project.cast.push(newActor({ index: project.cast.length }))"><PlusIcon :size="15" />{{ lazyStrings.AudioDrama__add() }}</button>
          </div>
          <template v-for="({ actor, reference, selectedVoice, options }, i) in cast" :key="i">
            <div class="ms-row cast" :style="{ '--actor': tint({ index: i }) }">
              <span class="dot" />
              <input v-model="actor.name" :aria-label="lazyStrings.AudioDrama__character_number({ number: i + 1 })" :placeholder="lazyStrings.AudioDrama__name()" />
              <template v-if="!project.whole && speech.custom">
                <SettingsSelect data-testid="drama-character-voice" :model-value="selectedVoice" :options :label="lazyStrings.AudioDrama__voice_for({ name: actor.name })"
                                :placeholder="lazyStrings.AudioDrama__select_voice()" :menu-width-rem="17" size="compact" presentation="toolbar"
                                :search="options.length > 7 ? { label: lazyStrings.StudioSelect__filter_options(), noResults: lazyStrings.StudioSelect__no_matching_options() } : undefined"
                                @update:model-value="selectVoice({ actor, value: $event })" />
                <button v-if="reference && selectedVoice === 'auto'" class="ms-icon" type="button" data-testid="drama-preview-voice"
                        :aria-label="audition?.voiceId === reference.id ? lazyStrings.AudioDrama__stop_preview() : lazyStrings.AudioDrama__preview_voice()"
                        @click="preview({ voiceId: reference.id })">
                  <component :is="audition?.voiceId === reference.id ? (audition.playing ? SquareIcon : XIcon) : PlayIcon" :size="13" fill="currentColor" />
                </button>
              </template>
              <StudioSelect v-else-if="!project.whole" v-model="actor.voice" :options="speakers" :label="lazyStrings.AudioDrama__voice_for({ name: actor.name })" />
              <small v-else>{{ lazyStrings.AudioDrama__model_selects_the_voice() }}</small>
            </div>
            <StudioPlayer v-if="!project.whole && speech.custom && reference && audition?.voiceId === reference.id"
                          :audio="reference.audio" :duration="reference.duration" v-model:playing="audition.playing" hide-wave />
          </template>
          <small v-if="missingVoices.size" role="status" data-testid="drama-needs-voice">
            {{ voiceLibrary.length ? lazyStrings.AudioDrama__choose_voices_for({ names: missingNames }) : lazyStrings.AudioDrama__save_a_voice_first() }}
          </small>
          <div class="ms-tabs">
            <button type="button" data-testid="drama-lines" :aria-pressed="!project.whole" :disabled="busy" @click="project.whole = false">{{ lazyStrings.AudioDrama__line_by_line() }}</button>
            <button type="button" data-testid="drama-scene" :aria-pressed="project.whole" :disabled="busy" @click="project.whole = true">{{ lazyStrings.AudioDrama__whole_script() }}</button>
          </div>
          <AudioTarget :target :busy />
          <StudioModelSelector v-model="model" :key="project.whole ? 'script' : 'line'" :purpose="project.whole ? 'drama' : 'synthesis'" :busy :remote-model-ids="target.remoteModelIds.value" />
          <small v-if="tooManyActors" role="alert">{{ lazyStrings.AudioDrama__first_sixteen_characters() }}</small>
          <small v-else-if="mismatch" role="alert">{{ lazyStrings.AudioDrama__choose_matching_model() }}</small>
          <small v-else-if="target.ready.value && speech.profile === 'unknown'">{{ lazyStrings.AudioDrama__select_a_speech_model() }}</small>
          <StudioRunButton :disabled="!canRun || !spokenLines.length || missingVoices.size > 0" :progress :status="preparingVoice ? lazyStrings.AudioDrama__preparing_voice() : lazyStrings.AudioDrama__generating_audio()" @start="run({ only: undefined })" @cancel="stop">
            {{ download ? lazyStrings.AudioDrama__download_and_generate() : lazyStrings.AudioDrama__generate_all() }}
          </StudioRunButton>
          <p v-if="error" class="notice" role="alert">{{ error }}</p>
        </section>
        <section v-if="recording || mixFailed || canPause" class="ms-panel">
          <div class="ms-between">
            <h2 class="ms-row"><ListMusicIcon class="ms-accent" :size="18" />{{ lazyStrings.AudioDrama__timeline() }}</h2>
            <span v-if="recording" class="ms-times">{{ clock({ seconds: recording.duration }) }}</span>
          </div>
          <div v-if="mix && !project.whole" class="sequence">
            <button v-for="{ item, from, duration, index } in timeline" :key="item.id" type="button" :title="item.output?.text" :aria-pressed="item.id === selected"
                    :style="{ '--actor': tint({ index: item.actor }), left: from / mix.duration * 100 + '%', width: duration / mix.duration * 100 + '%' }" @click="jump({ id: item.id })">
              <span>{{ index + 1 }} {{ project.cast[item.actor]?.name }}</span><AudioLinesIcon :size="15" />
            </button>
            <span class="needle" :style="{ left: time / mix.duration * 100 + '%' }" />
          </div>
          <small v-if="mixFailed" role="alert">{{ lazyStrings.AudioDrama__could_not_mix_lines() }}</small>
          <StudioPlayer v-if="recording" data-testid="drama-player" v-model="time" v-model:playing="playing" :audio="recording.audio" :duration="recording.duration" :hide-wave="!project.whole" />
          <small v-if="recording && (changed || partial)" role="status">{{ lazyStrings.AudioDrama__last_generated_audio() }}</small>
          <label v-if="focus && canPause" class="ms-field">
            <span class="ms-between">
              <span class="ms-row"><SlidersHorizontalIcon :size="14" />{{ lazyStrings.AudioDrama__pause_after_line({ number: project.lines.indexOf(focus) + 1 }) }}</span>
              <span class="ms-times">{{ lazyStrings.AudioDrama__seconds({ seconds: focus.pause.toFixed(1) }) }}</span>
            </span>
            <StudioSlider v-model="focus.pause" data-testid="drama-pause" :min="0" :max="3" :step="0.1" />
          </label>
          <ExportOptions v-if="exporting && recording" :audio="mixing ? undefined : recording.audio" :name="project.name" />
        </section>
      </div>
    </div>
  </StudioLayout>
  <div v-else class="media-studio loading" role="status">{{ saveError || lazyStrings.AudioDrama__loading_session() }}</div>
</template>

<style scoped>
.lines {
  gap: 10px;
}
.line {
  gap: 5px;
  padding: 10px 14px 12px;
}
.line[data-current=true] {
  border-color: var(--edge);
}

.loading {
  padding: 2rem;
  color: var(--muted);
}
.notice {
  overflow-wrap: anywhere;
  font-size: 13px;
  color: var(--muted);
}
.line-actions {
  margin-left: auto;
  gap: 5px;
}
.script-actions {
  gap: 4px;
  margin-left: auto;
}
.direction-control {
  flex: 1;
  max-width: 290px;
  gap: 5px;
}
.direction-control :deep(.settings-select-trigger) {
  flex: none;
  padding: 5px 7px;
}
.direction-control :deep(.settings-select-value) {
  color: var(--accent);
  font-size: 12px;
}
.tools {
  gap: 0;
}
.dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  background: var(--actor);
  border-radius: 50%;
  flex: none;
}
.retake {
  font-size: 12px;
  color: var(--muted);
  gap: 5px;
}
.retake:hover {
  color: var(--accent);
}
.cast input {
  flex: 1;
}
.cast :deep(.settings-select-trigger) {
  width: 52%;
}
.sequence {
  position: relative;
  height: 56px;
}
.sequence button {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: start;
  justify-content: center;
  overflow: hidden;
  padding: 5px;
  height: 100%;
  gap: 4px;
  font-size: 11px;
  white-space: nowrap;
  border-radius: 8px;
  background: color-mix(in srgb, var(--actor) 17%, var(--surface));
}
.sequence button[aria-pressed=true] {
  box-shadow: inset 0 0 0 1px var(--actor);
}
.sequence button svg {
  color: var(--actor);
}
.needle {
  position: absolute;
  pointer-events: none;
  width: 1.5px;
  inset-block: -5px;
  background: var(--accent);
}
@container studio (min-width: 776px) {
  .mix {
    position: sticky;
    top: 12px;
  }
  .lines {
    max-height: max(530px, 100dvh - 200px);
    overflow: auto;
    padding: 2px;
  }
}
</style>
