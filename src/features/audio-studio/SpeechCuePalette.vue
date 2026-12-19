<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, toRef } from 'vue';
import { CodeIcon, XIcon } from 'lucide-vue-next';
import { onClickOutside } from '@vueuse/core';
import { lazyStrings } from '@/strings';
import { useAnchoredPopup } from '@/composables/useAnchoredPopup';
import { cueOptions, customCue, type Cue } from './script-cues';
import type { Notation } from './speech-profile';

const props = defineProps<{ anchor: HTMLElement, notation: Notation, current?: string, scoped: boolean }>();
const emit = defineEmits<{ apply: [cue: Cue], remove: [], raw: [], close: [] }>();
const panel = ref<HTMLElement>();
const popup = useAnchoredPopup({
  anchor: toRef(props, 'anchor'),
  preferredWidth: { unit: 'rem', value: 21 },
  maxWidthPx: 380,
  preferredPlacement: { direction: 'bottom', minHeightPx: 240 },
});
const choices = computed(() => cueOptions({ notation: props.notation }));
const speaker = computed(() => props.current?.startsWith('<|speaker:'));
const ranges = computed(() => choices.value.filter(cue => cue.close));
const points = computed(() => choices.value.filter(cue => !cue.close));
const custom = ref(props.current?.startsWith('[') ? props.current.slice(1, -1) : '');
const customChoice = computed(() => customCue({ value: custom.value }));
const heading = computed(() => {
  if (speaker.value) {
    return lazyStrings.SpeechCuePalette__speaker_tag();
  }
  if (props.scoped) {
    return lazyStrings.SpeechCuePalette__change_range_cue();
  }
  return props.current ? lazyStrings.SpeechCuePalette__change_cue() : lazyStrings.SpeechCuePalette__add_cue();
});
const placeholder = computed(() => {
  const notation = props.notation;
  switch (notation) {
  case 'tags': return lazyStrings.SpeechCuePalette__in_english_for_example_calm();
  case 'cues': return lazyStrings.SpeechCuePalette__for_example_whisper_softly();
  case 'plain':
  case 'emoji': return undefined;
  default: throw new Error(String(notation satisfies never));
  }
});

function applyCustom() {
  if (customChoice.value) {
    emit('apply', customChoice.value);
  }
}

// Keep the controls next to the word being edited without moving the text
// or letting the manuscript's scroll container clip the panel.
const supportsPopover = typeof HTMLElement.prototype.showPopover === 'function';
if (!supportsPopover) {
  onClickOutside(panel, () => emit('close'), { ignore: [props.anchor] });
}
onMounted(() => {
  props.anchor.setAttribute('aria-expanded', 'true');
  popup.refresh();
  panel.value?.showPopover?.();
  panel.value?.focus({ preventScroll: true });
});
onBeforeUnmount(() => props.anchor.setAttribute('aria-expanded', 'false'));

function dismiss() {
  props.anchor.focus({ preventScroll: true });
  emit('close');
}

function onToggle({ event }: { event: Event }) {
  if ('newState' in event && event.newState === 'closed') {
    emit('close');
  }
}


defineExpose({
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      // Export internal state and logic used only for testing here. Do not reference these in production logic.
      // ESLint-required for defineExpose.
    },
  }) || {}),
});
</script>

<template>
  <section ref="panel" class="cue-palette ms-panel" :popover="supportsPopover ? 'auto' : undefined" data-testid="speech-cue-palette" tabindex="-1" role="dialog"
           :aria-label="heading" :style="popup.placement.value.style"
           @toggle="onToggle({ event: $event })"
           @keydown.esc.stop.prevent="dismiss">
    <div class="ms-between">
      <strong class="ms-truncate">{{ heading }}</strong>
      <button type="button" class="ms-icon" :aria-label="lazyStrings.SpeechCuePalette__close()" @click="dismiss"><XIcon :size="15" /></button>
    </div>
    <template v-if="!speaker">
      <div v-if="!scoped && points.length" class="ms-stack palette-group">
        <small v-if="ranges.length && !current">{{ lazyStrings.SpeechCuePalette__at_cursor() }}</small>
        <div class="ms-row ms-wrap">
          <button v-for="cue in points" :key="cue.open" type="button" class="choice" data-testid="speech-cue-choice" :title="cue.open"
                  :aria-pressed="cue.open === current" @click="emit('apply', cue)">{{ cue.label() }}</button>
        </div>
        <div v-if="notation !== 'emoji'" class="ms-row">
          <input v-model="custom" class="ms-flex" data-testid="speech-custom-cue" :aria-label="lazyStrings.SpeechCuePalette__custom_cue()" :placeholder="placeholder"
                 @keydown.enter="!$event.isComposing && applyCustom()" />
          <button type="button" class="ms-button" data-testid="speech-apply-cue" :disabled="!customChoice" @click="applyCustom">{{ current ? lazyStrings.SpeechCuePalette__change() : lazyStrings.SpeechCuePalette__insert() }}</button>
        </div>
      </div>
      <div v-if="(!current || scoped) && ranges.length" class="ms-stack palette-group">
        <small v-if="!current">{{ lazyStrings.SpeechCuePalette__selected_range() }}</small>
        <div class="ms-row ms-wrap">
          <button v-for="cue in ranges" :key="cue.open" type="button" class="choice" data-testid="speech-cue-choice" :title="cue.open"
                  :aria-pressed="cue.open === current" @click="emit('apply', cue)">{{ cue.label() }}</button>
        </div>
      </div>
    </template>
    <div v-if="current" class="ms-between palette-footer">
      <button type="button" class="ms-row raw ms-truncate" data-testid="speech-cue-raw" :title="lazyStrings.SpeechCuePalette__edit_in_raw()" @click="emit('raw')"><CodeIcon :size="14" /><span class="ms-truncate">{{ current }}</span></button>
      <button type="button" class="ms-row" data-testid="speech-remove-cue" @click="emit('remove')"><XIcon :size="13" />{{ speaker ? lazyStrings.SpeechCuePalette__remove_speaker_tag() : lazyStrings.SpeechCuePalette__remove_cue() }}</button>
    </div>
  </section>
</template>

<style scoped>
.cue-palette {
  margin: 0;
  inset: auto;
  padding: 8px 14px 14px;
  overflow-y: auto;
  overscroll-behavior: contain;
  gap: 10px;
  color: inherit;
  font-size: 13px;
  box-shadow: 0 10px 38px #0002, 0 2px 7px #0001;
  outline: none;
}
.cue-palette[popover]:not(:popover-open) {
  display: none;
}
.cue-palette .ms-icon {
  margin-right: -6px;
}
.palette-group, .palette-group .ms-row {
  gap: 6px;
}
.palette-group + .palette-group, .palette-footer {
  border-top: 1px solid var(--faint);
  padding-top: 11px;
}
.choice {
  padding: 5px 10px;
  color: inherit;
  background: var(--subtle);
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 12px;
}
.choice[aria-pressed=true], .choice:hover {
  background: var(--selected);
  color: var(--accent);
  border-color: var(--edge);
}
.palette-group .ms-row input {
  font-size: 13px;
  padding: 7px 10px;
}
.palette-footer button {
  gap: 5px;
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;
}
.palette-footer button:last-child {
  flex: none;
}
.palette-footer button:hover {
  color: var(--accent);
}
.palette-footer .raw {
  font-family: ui-monospace, monospace;
}
</style>
