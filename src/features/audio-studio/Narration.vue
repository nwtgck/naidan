<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { AudioLinesIcon, AudioWaveformIcon, BookOpenIcon, DownloadIcon, FileAudioIcon, LanguagesIcon, LibraryIcon, PlusIcon, RotateCcwIcon, SlidersHorizontalIcon, StarIcon, XIcon } from 'lucide-vue-next';
import SpeechScriptEditor from './SpeechScriptEditor.vue';
import ScriptJson from './ScriptJson.vue';
import type { ScriptInput } from './script-json';
import { useSpeechProfile, type Notation } from './speech-profile';
import { spokenText } from './script-cues';
import StudioLayout from './StudioLayout.vue';
import StudioPlayer from './StudioPlayer.vue';
import StudioRunButton from './StudioRunButton.vue';
import ExportOptions from './ExportOptions.vue';
import type { NarrationSession, NarrationSettings, NarrationTake } from '@/01-models/audio-workspace';
import { currentLocale, lazyStrings } from '@/strings';
import { encodeWav } from './audio-io';
import { useAudioTarget } from './audio-target';
import AudioTarget from './AudioTarget.vue';
import { clock, speakers, useAudioProjects, useAudioRun, voiceLibrary, voiceRecording } from './studio';
import { synthesize } from './synthesis';
import StudioModelSelector from './StudioModelSelector.vue';
import StudioSelect from './StudioSelect.vue';
import { defaultModel, modelFor, studioDownloadRequest } from './models';

const languages = ['ja', 'en', 'zh', 'ko', 'de', 'fr', 'es', 'it', 'pt', 'ru'];
const languageLabels = computed<Record<string, string>>(() => {
  const labels = new Intl.DisplayNames([currentLocale.value], { type: 'language', languageDisplay: 'standard' });
  return Object.fromEntries(languages.map(code => [code, labels.of(code) ?? code]));
});

function blank(): Omit<NarrationSession, 'id' | 'name'> {
  return {
    text: '',
    current: 0,
    favorite: 0,
    takes: [],
    settings: {
      model: defaultModel({ name: 'Qwen3-TTS 0.6B' }),
      voice: 'Ono Anna',
      language: 'ja',
      manner: '',
      voiceDescription: '',
      reference: '',
      seed: '',
    },
  };
}

const { project: session, addProjects, ready, saveError } = useAudioProjects({
  kind: 'narration',
  path: '/audio-generation',
  title: lazyStrings.Narration__audio_generation(),
  blank,
});
const settings = computed(() => session.value.settings);
const target = useAudioTarget({
  task: 'synthesis',
  getPeer: () => settings.value,
  setPeer: ({ peerId, peerPublicKey }) => {
    settings.value.model = '';
    referenceFile.value = undefined;
    Object.assign(settings.value, { peerId, peerPublicKey });
  },
});
const model = useSpeechProfile({
  getId: () => settings.value.model,
  getRemote: () => target.remote.value ? target.synthesisModels.value : undefined,
});
const json = ref<InstanceType<typeof ScriptJson>>();
const spoken = computed(() => spokenText({ text: session.value.text, notation: model.value.notation }));
const voices = computed(() => {
  if (!model.value.custom) {
    return speakers;
  }
  return [...(model.value.referenceRequired ? [] : ['new']), 'reference', ...voiceLibrary.value];
});
const voiceLabels = computed<Record<string, string | undefined>>(() => ({
  new: lazyStrings.Narration__new_voice(),
  reference: lazyStrings.Narration__reference_audio(),
}));
const voiceInfo = computed(() => {
  if (!model.value.custom) {
    const language = languageLabels.value;
    return {
      'Ono Anna': language.ja,
      Aiden: language.en,
      Ryan: language.en,
      Serena: language.zh,
      Sohee: language.ko,
      Dylan: language.zh,
      Eric: language.zh,
      'Uncle Fu': language.zh,
      Vivian: language.zh,
    };
  }
  return Object.fromEntries(voices.value.map(name => [name, name === 'new'
    ? (model.value.caption ? lazyStrings.Narration__from_description() : lazyStrings.Narration__without_a_reference())
    : name === 'reference' ? settings.value.reference || lazyStrings.Narration__select_audio() : lazyStrings.Narration__voice_library()]));
});
const current = computed(() => session.value.takes.find(item => item.id === session.value.current));
const time = ref(0);
const playing = ref(false);
const exporting = ref(false);
const libraryOpen = ref(false);
const source = ref<HTMLInputElement>();
const referenceFile = ref<File>();
const referenceReady = computed(() => !!referenceFile.value && referenceFile.value.name === settings.value.reference);
const speakerName = ref('');
const saveVoice = ref(false);
const { start, stop, progress, error: runError } = useAudioRun({ project: session });
const unavailableVoice = ref(false);
const error = computed(() => unavailableVoice.value ? lazyStrings.Narration__no_compatible_voice_model() : runError.value);
watch([session, model], () => {
  unavailableVoice.value = false;
});
const generating = computed(() => !!progress.value);
const needsDownload = computed(() => !target.remote.value && studioDownloadRequest({ modelId: settings.value.model }) !== undefined);
const downloading = computed(() => generating.value && needsDownload.value);
const limitedTake = ref<NarrationTake>();
const limited = computed(() => !!current.value && current.value === limitedTake.value);
const canSaveVoice = computed(() => !!current.value && !current.value.voiceName);
const canNameVoice = computed(() => {
  const name = speakerName.value.trim();
  return !!name && !['new', 'reference', ...speakers, ...voiceLibrary.value].includes(name);
});
const canGenerate = computed(() => {
  if (!ready.value || !target.ready.value || !spoken.value.trim() || model.value.profile === 'unknown') {
    return false;
  }
  if (!model.value.custom) {
    return true;
  }
  if (settings.value.voice === 'new') {
    return !model.value.referenceRequired;
  }
  if (settings.value.voice === 'reference') {
    return referenceReady.value;
  }
  return !!voiceRecording({ name: settings.value.voice });
});

function takeName({ id }: { id: number }) {
  return lazyStrings.Narration__take({ number: String(id).padStart(2, '0') });
}

watch(current, () => {
  playing.value = false;
  time.value = 0;
  exporting.value = false;
  saveVoice.value = false;
});
watch(session, () => {
  libraryOpen.value = false;
  referenceFile.value = undefined;
  limitedTake.value = undefined;
}, { flush: 'sync' });
watch(model, next => {
  // An imported model may acquire a profile only after GGUF inspection.
  if (next.custom) {
    settings.value.language = 'ja';
    if (speakers.includes(settings.value.voice) || (next.referenceRequired && settings.value.voice === 'new')) {
      settings.value.voice = next.referenceRequired ? 'reference' : 'new';
    }
  } else if (next.builtin && !speakers.includes(settings.value.voice)) {
    settings.value.voice = 'Ono Anna';
  }
});

function addScripts({ scripts, modelId, notation }: { scripts: ScriptInput[], modelId: string, notation: Notation }) {
  const drafts = scripts.map(({ text, instructions, voice_caption, seed }, index) => {
    const title = spokenText({ text, notation }).trim().split('\n')[0]?.trim() ?? '';
    return {
      ...blank(),
      name: Array.from(title).slice(0, 32).join('') || lazyStrings.Narration__script({ number: index + 1 }) || String(index + 1),
      text,
      settings: {
        ...settings.value,
        model: modelId,
        voice: voice_caption === undefined ? settings.value.voice : 'new',
        manner: instructions ?? settings.value.manner,
        voiceDescription: voice_caption ?? settings.value.voiceDescription,
        seed: seed === undefined ? settings.value.seed : String(seed),
      },
    };
  });
  addProjects({ drafts, selectFirst: !progress.value });
}

async function generate() {
  if (!canGenerate.value) {
    return;
  }
  unavailableVoice.value = false;
  const destination = session.value;
  const text = destination.text;
  const snapshot: NarrationSettings = { ...settings.value };
  const { profile, custom, instructions, caption } = model.value;
  if (!instructions) {
    snapshot.manner = '';
  }
  if (!caption || snapshot.voice !== 'new') {
    snapshot.voiceDescription = '';
  }
  const file = custom && snapshot.voice === 'reference' ? referenceFile.value : undefined;
  if (!file) {
    snapshot.reference = '';
  }
  const voiceFile = file?.name.toLowerCase().endsWith('.gguf') ? file : undefined;
  const reference = custom && !voiceFile && snapshot.voice !== 'new' ? file ?? voiceRecording({ name: snapshot.voice }) : undefined;
  playing.value = false;
  await start({
    run: async ({ signal, onProgress }) => {
      const output = await synthesize({
        target: { inference: target.inference(), remote: target.remote.value },
        modelId: snapshot.model,
        profile,
        text,
        voice: snapshot.voice,
        language: snapshot.language,
        instructions: snapshot.manner,
        voiceCaption: snapshot.voiceDescription,
        seed: snapshot.seed,
        reference,
        voiceFile,
        signal,
        onProgress,
      });
      signal.throwIfAborted();
      if (output.seed !== undefined) {
        snapshot.seed = String(output.seed);
      }
      const id = (destination.takes[0]?.id ?? 0) + 1;
      destination.takes.unshift({
        id,
        settings: snapshot,
        text,
        duration: output.samples.length / output.sampleRate,
        audio: encodeWav({ audio: output }),
      });
      destination.current = id;
      switch (output.reason) {
      case 'complete': limitedTake.value = undefined;
        break;
      case 'model_limit': case 'frame_limit': case 'context_limit': case 'max_seconds':
        limitedTake.value = current.value;
        break;
      default: {
        const exhaustive: never = output.reason;
        throw new Error(String(exhaustive));
      }
      }
    },
  });
}

function restore({ take }: { take: NarrationTake }) {
  session.value.text = take.text;
  session.value.settings = { ...take.settings };
  referenceFile.value = undefined;
}

function attachReference({ event }: { event: Event }) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) {
    return;
  }
  input.value = '';
  if (!useVoice({ name: 'reference' })) {
    return;
  }
  referenceFile.value = file;
  settings.value.reference = file.name;
  libraryOpen.value = true;
}

function useVoice({ name }: { name: string }) {
  if (!model.value.custom || (name === 'new' && !model.value.caption)) {
    const next = target.remote.value
      ? target.synthesisModels.value.find(item => item.kind === 'irodori-tts' && (name === 'new' ? item.voiceCaption : item.reference !== 'unsupported'))?.modelId
      : defaultModel({ name: name === 'new' ? 'Irodori-TTS v5 Small' : 'Irodori-TTS v5 MF' });
    if (!next) {
      unavailableVoice.value = true;
      return false;
    }
    settings.value.model = next;
  }
  settings.value.language = 'ja';
  settings.value.voice = name;
  unavailableVoice.value = false;
  return true;
}

function addVoice() {
  const name = speakerName.value.trim();
  if (!current.value || !canNameVoice.value) {
    return;
  }
  current.value.voiceName = name;
  useVoice({ name });
  speakerName.value = '';
  saveVoice.value = false;
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div v-if="!ready" class="media-studio loading" role="status">{{ saveError || error || lazyStrings.Narration__loading_session() }}</div>
  <StudioLayout v-else v-model:name="session.name" class="narration" :title="lazyStrings.Narration__audio_generation()" :icon="AudioLinesIcon">
    <template #actions>
      <RouterLink class="ms-button ms-muted" to="/audio-generation?engine=llama.cpp">{{ lazyStrings.Narration__switch_to_llama_cpp() }}</RouterLink>
    </template>
    <p v-if="saveError" class="notice" role="alert">{{ saveError }}</p>
    <div :key="session.id" class="ms-columns ms-enter">
      <div class="ms-stack script">
        <section class="ms-panel paper">
          <div class="ms-between ms-wrap paper-header">
            <h2><label for="narration-text">{{ lazyStrings.Narration__text_to_read_aloud() }}</label></h2>
            <div v-if="model.builtin || model.custom" class="ms-row">
              <LanguagesIcon aria-hidden="true" class="ms-muted" :size="15" />
              <StudioSelect v-model="settings.language" inline :label="lazyStrings.Narration__reading_language()"
                            :options="model.custom ? ['ja'] : languages" :labels="languageLabels" />
            </div>
          </div>
          <SpeechScriptEditor v-model="session.text" input-id="narration-text" :notation="model.notation"
                              :label="lazyStrings.Narration__text_to_read_aloud()" :placeholder="lazyStrings.Narration__enter_text_to_read_aloud()"
                              @script="json?.open({ pasted: $event })" />
          <div class="ms-between paper-foot">
            <div class="ms-row ms-wrap">
              <small>{{ lazyStrings.Narration__character_count({ count: Array.from(spoken).length }) }}</small>
              <ScriptJson ref="json" v-model:text="session.text" v-model:instructions="settings.manner" v-model:seed="settings.seed"
                          v-model:caption="settings.voiceDescription" v-model:model-id="settings.model" v-model:voice="settings.voice"
                          :remote-models="target.remote.value ? target.synthesisModels.value : undefined" :busy="!!progress"
                          :allow-instructions="model.instructions" :allow-caption="model.caption && settings.voice === 'new'" @add="addScripts" />
            </div>
            <button v-if="session.text" type="button" class="ms-icon" data-testid="narration-clear" :title="lazyStrings.Narration__clear_text()"
                    :aria-label="lazyStrings.Narration__clear_text()" @click="session.text = ''"><XIcon aria-hidden="true" :size="15" /></button>
          </div>
        </section>

        <div class="ms-stack settings">
          <AudioTarget :target="target" :busy="!!progress" />
          <div :class="model.builtin || model.custom ? 'ms-fields' : 'ms-stack'">
            <StudioModelSelector purpose="synthesis" v-model="settings.model" :remote-model-ids="target.remoteModelIds.value"
                                 :busy="!!progress" />
            <div v-if="model.builtin || model.custom" class="ms-field">{{ lazyStrings.Narration__voice() }}
              <StudioSelect v-model="settings.voice" :options="voices" :labels="voiceLabels" :details="voiceInfo"
                            :label="lazyStrings.Narration__voice()" @update:model-value="($event === 'reference') && (libraryOpen = true)" />
              <small v-if="!model.custom">{{ lazyStrings.Narration__built_in_voice() }}</small>
              <template v-else-if="settings.voice === 'reference'">
                <small v-if="settings.reference" class="ms-truncate" :title="settings.reference">{{ settings.reference }}</small>
                <button v-if="!referenceReady" type="button" class="reference-action" data-testid="narration-reference-needed" @click="source?.click()">
                  {{ settings.reference ? lazyStrings.Narration__choose_reference_file_again() : lazyStrings.Narration__choose_a_reference_file() }}
                </button>
              </template>
            </div>
          </div>
          <label v-if="model.caption && settings.voice === 'new'" class="ms-field ms-enter">{{ lazyStrings.Narration__voice_description() }}
            <input v-model="settings.voiceDescription" data-testid="narration-caption" :placeholder="lazyStrings.Narration__voice_description_example()" />
          </label>
          <label v-if="model.instructions" class="ms-field ms-enter">{{ lazyStrings.Narration__speaking_style() }}
            <input v-model="settings.manner" data-testid="narration-instructions" :placeholder="lazyStrings.Narration__speaking_style_example()" />
          </label>
          <div class="ms-disclosures">
            <details :open="libraryOpen" @toggle="libraryOpen = ($event.target as HTMLDetailsElement).open">
              <summary><LibraryIcon aria-hidden="true" class="ms-muted" :size="16" />{{ lazyStrings.Narration__voice_library_and_new_voices() }}</summary>
              <div class="ms-stack">
                <small>{{ lazyStrings.Narration__irodori_voice_help() }}</small>
                <div v-if="voiceLibrary.length" class="ms-row ms-wrap">
                  <button v-for="voice in voiceLibrary" :key="voice" class="ms-button" type="button" @click="useVoice({ name: voice })">
                    <AudioWaveformIcon aria-hidden="true" :size="15" />{{ voice }}
                  </button>
                </div>
                <div class="ms-row ms-wrap">
                  <button type="button" class="ms-button" data-testid="narration-new-voice" @click="useVoice({ name: 'new' })">
                    <PlusIcon aria-hidden="true" :size="15" />{{ lazyStrings.Narration__create_a_new_voice() }}
                  </button>
                  <input ref="source" type="file" accept="audio/*,.gguf" hidden data-testid="narration-reference" @change="attachReference({ event: $event })" />
                  <button type="button" class="ms-button" @click="source?.click()">
                    <FileAudioIcon aria-hidden="true" :size="15" />{{ lazyStrings.Narration__add_reference_audio_or_gguf() }}
                  </button>
                </div>
              </div>
            </details>
            <details>
              <summary><SlidersHorizontalIcon aria-hidden="true" class="ms-muted" :size="16" />{{ lazyStrings.Narration__advanced_settings() }}</summary>
              <label class="ms-field">{{ lazyStrings.Narration__seed() }}
                <input v-model="settings.seed" data-testid="narration-seed" inputmode="numeric" :placeholder="lazyStrings.Narration__random()" />
              </label>
            </details>
          </div>
        </div>

        <div class="generation-controls" data-testid="narration-generation-controls">
          <p v-if="error" class="notice" role="alert">{{ error }}</p>
          <StudioRunButton :disabled="!canGenerate" :progress="progress"
                           :status="downloading ? lazyStrings.Narration__downloading_model() : lazyStrings.Narration__generating_audio()" @start="generate" @cancel="stop">
            {{ needsDownload ? lazyStrings.Narration__download_and_generate() : model.custom && settings.voice === 'new' ? lazyStrings.Narration__generate_with_new_voice() : lazyStrings.Narration__generate_audio() }}
          </StudioRunButton>
        </div>
      </div>

      <section class="ms-panel results">
        <div class="ms-between"><h2>{{ lazyStrings.Narration__generated_audio() }}</h2><span class="ms-badge">{{ session.takes.length }}</span></div>
        <template v-if="current">
          <div :key="current.id" class="ms-inset ms-stack ms-enter">
            <div class="ms-between">
              <div class="ms-row">
                <AudioWaveformIcon aria-hidden="true" class="ms-accent" :size="18" /><strong>{{ takeName({ id: current.id }) }}</strong>
              </div>
              <small class="ms-truncate">{{ current.voiceName ?? (modelFor({ modelId: current.settings.model })?.speech === 'drama3' ? 'Drama 3' : voiceLabels[current.settings.voice] ?? current.settings.voice) }}</small>
            </div>
            <StudioPlayer v-model="time" v-model:playing="playing" :duration="current.duration" :audio="current.audio">
              <button type="button" class="ms-icon" data-testid="narration-favorite" :aria-pressed="current.id === session.favorite"
                      :title="lazyStrings.Narration__favorite()" :aria-label="lazyStrings.Narration__favorite()"
                      @click="session.favorite = current.id === session.favorite ? 0 : current.id">
                <StarIcon aria-hidden="true" :size="17" :fill="current.id === session.favorite ? 'currentColor' : 'none'" />
              </button>
              <button type="button" class="ms-icon" data-testid="narration-export" :title="lazyStrings.Narration__export_audio()"
                      :aria-label="lazyStrings.Narration__export_audio()" :aria-expanded="exporting" @click="exporting = !exporting">
                <DownloadIcon aria-hidden="true" :size="18" />
              </button>
            </StudioPlayer>
            <small v-if="limited" class="notice" role="status" data-testid="narration-limited">{{ lazyStrings.Narration__model_length_limit() }}</small>
            <ExportOptions v-if="exporting" :audio="current.audio" :name="session.name + '-' + current.id" />
            <details>
              <summary><BookOpenIcon aria-hidden="true" :size="15" />{{ lazyStrings.Narration__script_and_generation_settings() }}</summary>
              <div class="ms-stack">
                <p class="snapshot">{{ current.text }}</p>
                <small class="ms-row ms-wrap snapshot">
                  <span>{{ modelFor({ modelId: current.settings.model })?.name ?? current.settings.model }}</span>
                  <span>{{ languageLabels[current.settings.language] ?? current.settings.language }}</span>
                  <span v-if="current.settings.seed">{{ lazyStrings.Narration__seed() }} {{ current.settings.seed }}</span>
                  <span v-if="current.settings.voiceDescription">{{ current.settings.voiceDescription }}</span>
                  <span v-if="current.settings.manner">{{ current.settings.manner }}</span>
                  <span v-if="current.settings.voice === 'reference'">{{ current.settings.reference }}</span>
                </small>
                <button type="button" class="ms-button" data-testid="narration-restore" @click="restore({ take: current })">
                  <RotateCcwIcon aria-hidden="true" :size="14" />{{ lazyStrings.Narration__restore_script_and_settings() }}
                </button>
              </div>
            </details>
            <button v-if="canSaveVoice" class="ms-button" type="button" data-testid="narration-save-voice" :aria-expanded="saveVoice" @click="saveVoice = !saveVoice">
              <LibraryIcon aria-hidden="true" :size="15" />{{ lazyStrings.Narration__save_this_voice() }}
            </button>
            <form v-if="saveVoice && canSaveVoice" class="ms-row" @submit.prevent="addVoice">
              <input v-model="speakerName" data-testid="narration-voice-name" :aria-label="lazyStrings.Narration__voice_name()" :placeholder="lazyStrings.Narration__voice_name()" />
              <button class="ms-button" type="submit" :disabled="!speakerName.trim() || ['new', 'reference', ...speakers, ...voiceLibrary].includes(speakerName.trim())">{{ lazyStrings.Narration__add() }}</button>
            </form>
          </div>
          <h3>{{ lazyStrings.Narration__generation_history() }}</h3>
          <div class="ms-list takes">
            <button v-for="take in session.takes" :key="take.id" type="button" class="ms-row ms-option" data-testid="narration-take"
                    :data-current="current.id === take.id" :aria-pressed="current.id === take.id" @click="session.current = take.id">
              <span class="take-wave"><AudioLinesIcon aria-hidden="true" :size="18" /></span>
              <span class="ms-flex">
                <span class="ms-row">
                  <strong>{{ takeName({ id: take.id }) }}</strong>
                  <StarIcon v-if="session.favorite === take.id" :aria-label="lazyStrings.Narration__favorite()" class="ms-accent" :size="12" fill="currentColor" />
                </span>
                <small v-if="modelFor({ modelId: take.settings.model })?.speech === 'drama3'">Drama 3</small>
                <small v-else class="ms-truncate">
                  <span>{{ take.voiceName ?? voiceLabels[take.settings.voice] ?? take.settings.voice }}</span>
                  <span class="take-style">{{ take.settings.manner || modelFor({ modelId: take.settings.model })?.name || take.settings.model }}</span>
                </small>
              </span>
              <span class="ms-times">{{ clock({ seconds: take.duration }) }}</span>
            </button>
          </div>
        </template>
        <div v-else class="empty">
          <AudioLinesIcon aria-hidden="true" :size="34" />
          <p role="status">{{ generating ? lazyStrings.Narration__preparing_audio() : lazyStrings.Narration__generated_audio_appears_here() }}</p>
        </div>
      </section>
    </div>
  </StudioLayout>
</template>

<style scoped>
.loading {
  display: grid;
  place-items: center;
  color: var(--muted);
}
.notice {
  padding: 10px 12px;
  color: inherit;
  background: var(--subtle);
  border-inline-start: 3px solid #d79331;
  border-radius: 6px;
  font-size: 13px;
  overflow-wrap: anywhere;
}
.reference-action {
  color: var(--accent);
  text-align: start;
  font-size: 12px;
}
.reference-action:hover {
  text-decoration: underline;
}
.take-style {
  margin-inline-start: .8em;
}
.narration {
  --control-inset: max(14px, env(safe-area-inset-bottom));
  --notice-limit: min(6rem, 20dvh);
  /* Leave focused fields above the sticky controls when tabbing through settings. */
  scroll-padding-block-end: calc(17px + 47px + var(--control-inset));
}
.narration:has(.generation-controls .notice) {
  scroll-padding-block-end: calc(17px + var(--notice-limit) + 10px + 47px + var(--control-inset));
}
.script {
  gap: 0;
}
/* Anchor to the whole editor, including the manuscript. On narrow screens the
   controls scroll away with it, leaving the player and history unobstructed. */
.generation-controls {
  position: sticky;
  bottom: 0;
  padding-block: 17px var(--control-inset);
  background: linear-gradient(transparent, var(--canvas) 14px);
}
.generation-controls .notice {
  max-height: var(--notice-limit);
  overflow-y: auto;
  margin-bottom: 10px;
}
.paper {
  margin-bottom: 21px;
  padding: 0;
  gap: 0;
  overflow: hidden;
}
.paper-header {
  padding: 10px 18px;
  border-bottom: 1px solid var(--faint);
}
.paper:focus-within {
  border-color: var(--edge);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 8%, transparent);
}
.paper-foot {
  padding: 2px 12px 6px 20px;
  min-height: 41px;
}
.settings {
  gap: 17px;
}
.settings :deep(.settings-select-trigger) {
  min-height: 2.75rem;
  padding-block: 4px;
}
@container studio (min-width: 520px) {
  .settings .ms-fields {
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  }
}
@container studio (min-width: 776px) and (max-width: 918px) {
  .settings .ms-fields {
    grid-template-columns: minmax(0, 1fr);
  }
}
.results {
  align-self: stretch;
  gap: 18px;
}
.results details {
  border-top: 1px solid var(--faint);
}
.results details summary {
  padding-bottom: 0;
  color: var(--muted);
  font-size: 12px;
}
.results details[open] summary {
  padding-bottom: 12px;
}
.results details[open] > div {
  padding-bottom: 0;
}
.snapshot {
  font-size: 13px;
  white-space: pre-wrap;
  line-height: 1.8;
  overflow-wrap: anywhere;
}
.results h3 {
  margin-block: 4px -9px;
}
.takes {
  max-height: 355px;
  overflow-y: auto;
}
.takes .ms-option {
  gap: 13px;
}
.takes small {
  display: block;
  margin-top: 3px;
}
.takes strong {
  font-size: 13px;
  font-weight: 600;
}
.take-wave {
  display: grid;
  place-items: center;
  border-radius: 10px;
  width: 36px;
  height: 36px;
  color: var(--muted);
  background: var(--subtle);
}
[data-current=true] .take-wave, .results button[aria-pressed=true] {
  color: var(--accent);
}
[data-current=true] .take-wave {
  background: var(--surface);
}
.empty {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 12px;
  color: var(--muted);
  min-height: 180px;
  flex: 1;
  font-size: 13px;
}
</style>
