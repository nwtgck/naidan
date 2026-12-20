<script setup lang="ts">
import { computed, nextTick, onMounted, ref, shallowRef, useId, watch } from 'vue';
import { ChevronDownIcon, PlusIcon } from 'lucide-vue-next';
import { lazyStrings } from '@/strings';
import { cueBounds, cueOptions, readMarkers, reviseCue, type Cue } from './script-cues';
import SpeechCuePalette from './SpeechCuePalette.vue';
import { isScriptPaste } from './script-data';
import { createScriptHistory, type HistoryAction, type ScriptSelection, type ScriptSnapshot } from './script-history';
import type { Notation } from './speech-profile';

const props = defineProps<{ notation: Notation, label: string | undefined, placeholder: string | undefined, compact?: boolean, inputId?: string, singleLine?: boolean }>();
const text = defineModel<string>({ required: true });
const emit = defineEmits<{ script: [value: string] }>();
const id = useId();
const raw = ref(false);
const source = ref<HTMLTextAreaElement | HTMLInputElement>();
const editor = ref<HTMLElement>();
const options = computed(() => cueOptions({ notation: props.notation }));
const visual = computed(() => options.value.length > 0 && !raw.value);
const palette = shallowRef<{ anchor: HTMLElement, start?: number }>();
const markers = computed(() => visual.value ? readMarkers({ text: text.value, notation: props.notation }) : []);
const picked = computed(() => {
  const selected = markers.value.find(mark => mark.start === palette.value?.start);
  return selected && cueBounds({ markers: markers.value, selected });
});
const edits = createScriptHistory({ initial: text.value });
let selection: ScriptSelection = { start: 0, end: 0 };
let beforeInput: ScriptSelection | undefined;
let composing = false;

function offset({ root, node, index }: { root: HTMLElement, node: Node, index: number }) {
  const before = document.createRange();
  before.selectNodeContents(root);
  before.setEnd(node, index);
  return before.toString().length;
}

function remember() {
  if (source.value) {
    selection = { start: source.value.selectionStart ?? 0, end: source.value.selectionEnd ?? 0 };
    return;
  }
  const root = editor.value;
  const current = document.getSelection();
  if (!root || !current?.rangeCount) {
    return;
  }
  const range = current.getRangeAt(0);
  if (!root.contains(range.commonAncestorContainer)) {
    return;
  }
  selection = {
    start: offset({ root, node: range.startContainer, index: range.startOffset }),
    end: offset({ root, node: range.endContainer, index: range.endOffset }),
  };
}

function restore() {
  if (source.value) {
    source.value.focus({ preventScroll: true });
    source.value.setSelectionRange(selection.start, selection.end);
    return;
  }
  const root = editor.value;
  if (!root) {
    return;
  }
  const range = document.createRange();
  const locate = ({ position }: { position: number }): [Node, number] => {
    let left = position;
    for (const [index, node] of Array.from(root.childNodes).entries()) {
      const length = node.textContent?.length ?? 0;
      if (left <= length) {
        if (node.nodeType === Node.TEXT_NODE) {
          return [node, left];
        }
        if (node instanceof HTMLSpanElement && node.firstChild) {
          return [node.firstChild, left];
        }
        return [root, index + Number(left > 0)];
      }
      left -= length;
    }
    return [root, root.childNodes.length];
  };
  range.setStart(...locate({ position: selection.start }));
  range.setEnd(...locate({ position: selection.end }));
  root.focus({ preventScroll: true });
  const current = document.getSelection();
  current?.removeAllRanges();
  current?.addRange(range);
}

// Localizing a caption must not replace the selected text nodes, disturb the
// caret or end native composition when a boundary pack finishes loading.
const chipLabels = computed(() => markers.value.map(mark => {
  const label = mark.cue.label() ?? mark.cue.open;
  return {
    caption: mark.closing ? '⟩' : label,
    description: mark.closing
      ? lazyStrings.SpeechScriptEditor__edit_end_of_cue({ label })
      : lazyStrings.SpeechScriptEditor__edit_cue({ label }),
  };
}));

function refreshCaptions() {
  const chips = editor.value?.querySelectorAll<HTMLButtonElement>('.cue-chip');
  chips?.forEach((chip, index) => {
    const labels = chipLabels.value[index];
    if (!labels) {
      return;
    }
    const description = labels.description ?? chip.title;
    if (chip.dataset.caption !== labels.caption) {
      chip.dataset.caption = labels.caption;
    }
    if (chip.getAttribute('aria-label') !== description) {
      chip.setAttribute('aria-label', description);
    }
  });
}

watch(chipLabels, refreshCaptions, { flush: 'post' });

function shortcutTitle({ cue }: { cue: Cue }) {
  const label = cue.label();
  if (!cue.close || !label) {
    return cue.open;
  }
  return lazyStrings.SpeechScriptEditor__apply_to_selection({ label });
}

// Keep the model's spelling as real text, even inside a chip. Presentation is
// separate so selection offsets and copying never depend on the localized label.
function paint() {
  const root = editor.value;
  if (!root || composing) {
    return;
  }
  const fragment = document.createDocumentFragment();
  let from = 0;
  let depth = 0;
  function plain({ value }: { value: string }) {
    if (!value) {
      return;
    }
    const node = document.createTextNode(value);
    if (!depth) {
      fragment.append(node);
    } else {
      const span = document.createElement('span');
      span.className = 'voiced-span';
      span.append(node);
      fragment.append(span);
    }
  }
  for (const mark of markers.value) {
    plain({ value: text.value.slice(from, mark.start) });
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.contentEditable = 'false';
    chip.className = 'cue-chip';
    chip.textContent = text.value.slice(mark.start, mark.end);
    chip.dataset.testid = 'speech-cue-chip';
    chip.dataset.end = String(!!mark.closing);
    chip.title = chip.textContent;
    chip.setAttribute('aria-haspopup', 'dialog');
    chip.setAttribute('aria-expanded', 'false');
    fragment.append(chip);
    if (mark.pair !== undefined) {
      depth += mark.closing ? -1 : 1;
    }
    from = mark.end;
  }
  plain({ value: text.value.slice(from) });
  root.replaceChildren(fragment);
  refreshCaptions();
}

function sync({ event }: { event: Event | undefined }) {
  if (composing) {
    return;
  }
  const input = event instanceof InputEvent ? event : undefined;
  if (input?.isComposing) {
    return;
  }
  const action = nativeHistory({ inputType: input?.inputType });
  if (action) {
    // Some input methods deliver a non-cancelable history edit.
    moveHistory({ action, repairNativeEdit: true });
    return;
  }
  const root = editor.value;
  const value = source.value?.value ?? root?.textContent ?? '';
  const before = beforeInput ?? selection;
  beforeInput = undefined;
  remember();
  palette.value = undefined;
  edits.record({ before, after: { text: value, selection }, inputType: input?.inputType });
  text.value = value;
  if (!root) {
    return;
  }
  // Keep native caret movement and IME composition while editing normal words.
  // Rebuild chips only if the user actually typed or deleted a cue.
  void nextTick(() => {
    if (editor.value !== root || composing) {
      return;
    }
    const rendered = root.querySelectorAll('.cue-chip');
    const changed = (!text.value && root.hasChildNodes()) || rendered.length !== markers.value.length || markers.value.some((mark, index) =>
      rendered[index]?.textContent !== text.value.slice(mark.start, mark.end));
    if (!changed) {
      return;
    }
    const focused = document.activeElement === root;
    paint();
    if (focused) {
      restore();
    }
  });
}

async function showSnapshot({ snapshot }: { snapshot: ScriptSnapshot }) {
  beforeInput = undefined;
  palette.value = undefined;
  text.value = snapshot.text;
  await nextTick();
  if (edits.text !== snapshot.text) {
    return;
  }
  selection = snapshot.selection;
  if (source.value && source.value.value !== snapshot.text) {
    source.value.value = snapshot.text;
  }
  paint();
  restore();
}

function write({ value, caret }: { value: string, caret: number }) {
  const snapshot = { text: value, selection: { start: caret, end: caret } };
  edits.record({ before: selection, after: snapshot });
  return showSnapshot({ snapshot });
}

function moveHistory({ action, repairNativeEdit }: { action: HistoryAction, repairNativeEdit?: boolean }) {
  const snapshot = edits.move({ action });
  if (snapshot) {
    void showSnapshot({ snapshot });
  } else if (repairNativeEdit) {
    void showSnapshot({ snapshot: { text: edits.text, selection } });
  }
}

function replaceText({ value }: { value: string }) {
  remember();
  void write({ value, caret: value.length });
}

function nativeHistory({ inputType }: { inputType: string | undefined }): HistoryAction | undefined {
  if (inputType === 'historyUndo') {
    return 'undo';
  }
  if (inputType === 'historyRedo') {
    return 'redo';
  }
  return undefined;
}

function shortcut({ event }: { event: KeyboardEvent }) {
  if (event.defaultPrevented || composing || event.isComposing || event.keyCode === 229
    || event.altKey || !(event.metaKey || event.ctrlKey)) {
    return;
  }
  const key = event.key.toLowerCase();
  const redoY = key === 'y' && event.ctrlKey && !event.metaKey && !event.shiftKey;
  if (key !== 'z' && !redoY) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  moveHistory({ action: event.shiftKey || redoY ? 'redo' : 'undo' });
}

function startComposition() {
  remember();
  beforeInput = selection;
  composing = true;
}

function finishComposition() {
  composing = false;
  sync({ event: undefined });
}

function typeText({ value }: { value: string }) {
  remember();
  const { start, end } = selection;
  void write({ value: text.value.slice(0, start) + value + text.value.slice(end), caret: start + value.length });
}

function prepareInput({ event }: { event: Event }) {
  if (!(event instanceof InputEvent) || composing || event.isComposing || event.defaultPrevented) {
    return;
  }
  const action = nativeHistory({ inputType: event.inputType });
  if (action) {
    if (event.cancelable) {
      event.preventDefault();
      moveHistory({ action });
    }
    return;
  }
  remember();
  beforeInput = selection;
  if (visual.value && event.cancelable && (event.inputType === 'insertParagraph' || event.inputType === 'insertLineBreak')) {
    event.preventDefault();
    typeText({ value: '\n' });
  }
}

function paste({ event }: { event: ClipboardEvent }) {
  const value = event.clipboardData?.getData('text/plain');
  if (!value) {
    return;
  }
  if (isScriptPaste({ source: value }) || (props.compact && value.includes('<|speaker:'))) {
    event.preventDefault();
    emit('script', value);
    return;
  }
  if (visual.value) {
    event.preventDefault();
    typeText({ value });
  }
}

async function switchView({ showRaw, focusTag }: { showRaw: boolean, focusTag: boolean }) {
  if (!focusTag) {
    remember();
  } else if (picked.value) {
    selection = { start: picked.value.first.start, end: picked.value.first.end };
  }
  palette.value = undefined;
  raw.value = showRaw;
  await nextTick();
  paint();
  restore();
}

function insert({ cue }: { cue: Cue }) {
  const start = Math.min(selection.start, text.value.length);
  const end = cue.close ? Math.min(selection.end, text.value.length) : start;
  const value = text.value.slice(0, start) + cue.open + text.value.slice(start, end) + (cue.close ?? '') + text.value.slice(end);
  const caret = start === end ? start + cue.open.length : end + cue.open.length + (cue.close?.length ?? 0);
  void write({ value, caret });
}

function applyShortcut({ cue }: { cue: Cue }) {
  remember();
  insert({ cue });
}

function changeCue({ replacement }: { replacement: Cue | undefined }) {
  const bounds = picked.value;
  if (!bounds) {
    if (replacement) {
      insert({ cue: replacement });
    }
    return;
  }
  const { value, caret } = reviseCue({ text: text.value, ...bounds, replacement });
  void write({ value, caret });
}

function addCue({ event }: { event: MouseEvent }) {
  remember();
  if (event.currentTarget instanceof HTMLElement) {
    palette.value = { anchor: event.currentTarget };
  }
}

function pick({ event }: { event: MouseEvent }) {
  const target = event.target;
  if (target instanceof HTMLButtonElement && editor.value && target.classList.contains('cue-chip')) {
    const before = document.createRange();
    before.selectNodeContents(editor.value);
    before.setEndBefore(target);
    palette.value = { anchor: target, start: before.toString().length };
  } else {
    palette.value = undefined;
    remember();
  }
}

function refresh() {
  palette.value = undefined;
  if (text.value !== edits.text) {
    // Clear, JSON and take restoration may change the manuscript externally.
    const before = selection;
    selection = { start: 0, end: 0 };
    beforeInput = undefined;
    edits.record({ before, after: { text: text.value, selection } });
    paint();
  }
}

onMounted(paint);
watch(() => props.notation, () => {
  palette.value = undefined;
  paint();
}, { flush: 'post' });
watch(text, refresh, { flush: 'post' });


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
  <div v-if="singleLine" class="ms-row single-line">
    <slot name="leading" :replace="(value: string) => replaceText({ value })" />
    <input ref="source" :id="inputId" data-testid="speech-direction" :value="text" :aria-label="label" :placeholder="placeholder"
           @compositionstart="startComposition" @compositionend="finishComposition" @input="sync({ event: $event })" @beforeinput="prepareInput({ event: $event })" @keydown="shortcut({ event: $event })"
           @select="remember" @keyup="remember" @mouseup="remember" @blur="remember" />
  </div>
  <div v-else class="script-editor" :class="{ 'short-script': compact }">
    <div v-if="notation !== 'plain'" class="ms-between toolbar" @mousedown.prevent>
      <div class="ms-row cue-actions">
        <button v-for="cue in compact ? [] : options.slice(0, 3)" :key="cue.open" type="button" class="cue-action shortcut"
                data-testid="speech-cue-shortcut" :title="shortcutTitle({ cue })" @click="applyShortcut({ cue })">{{ cue.label() }}</button>
        <button type="button" class="cue-action extra" aria-haspopup="dialog" :aria-expanded="!!palette && !picked" :aria-controls="palette ? id : undefined" data-testid="speech-add-cue" @click="addCue({ event: $event })"><PlusIcon :size="14" />{{ lazyStrings.SpeechScriptEditor__cues() }}<ChevronDownIcon :size="12" /></button>
      </div>
      <div class="ms-tabs format">
        <button type="button" :aria-pressed="visual" data-testid="speech-edit" @click="switchView({ showRaw: false, focusTag: false })">{{ lazyStrings.SpeechScriptEditor__edit() }}</button>
        <button type="button" :aria-pressed="raw" data-testid="speech-raw" @click="switchView({ showRaw: true, focusTag: false })">{{ lazyStrings.SpeechScriptEditor__raw() }}</button>
      </div>
    </div>
    <SpeechCuePalette v-if="palette" :id="id" :key="palette.start ?? 'new'" :notation="notation" :anchor="palette.anchor"
                      :current="picked && text.slice(picked.first.start, picked.first.end)" :scoped="picked?.first.pair !== undefined"
                      @apply="changeCue({ replacement: $event })" @remove="changeCue({ replacement: undefined })" @close="palette = undefined" @raw="switchView({ showRaw: true, focusTag: true })" />
    <div v-if="visual" :id="inputId" ref="editor" data-testid="speech-manuscript" class="manuscript" contenteditable="plaintext-only" role="textbox" aria-multiline="true"
         :aria-label="label" :data-placeholder="placeholder" @click="pick({ event: $event })" @keyup="remember" @mouseup="remember" @focusout="remember"
         @compositionstart="startComposition" @compositionend="finishComposition" @input="sync({ event: $event })" @beforeinput="prepareInput({ event: $event })" @keydown="shortcut({ event: $event })" @paste="paste({ event: $event })" @drop.prevent />
    <textarea v-else :id="inputId" ref="source" data-testid="speech-source" :value="text" :aria-label="label" class="manuscript" :class="{ 'raw-script': raw && notation !== 'plain' }"
              @compositionstart="startComposition" @compositionend="finishComposition" @input="sync({ event: $event })" @beforeinput="prepareInput({ event: $event })" @keydown="shortcut({ event: $event })"
              :placeholder="placeholder" @select="remember" @keyup="remember" @mouseup="remember" @blur="remember" @paste="paste({ event: $event })" />
  </div>
</template>

<style scoped>
.single-line.direction-control input {
  padding: 5px 9px;
  font-size: 12px;
  background: var(--subtle);
  color: var(--muted);
  border: none;
  border-radius: 7px;
}
.single-line input:focus {
  color: inherit;
}
.script-editor {
  container: manuscript / inline-size;
}
.script-editor .manuscript {
  display: block;
  width: 100%;
  min-height: 160px;
  height: clamp(200px, 100dvh - 525px, 455px);
  background: var(--surface);
  font-size: 16px;
  line-height: 2;
  border-radius: 0;
  padding: 18px 20px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  overflow-y: auto;
  border: 0;
  resize: vertical;
  outline: none;
}
.manuscript:empty::before {
  content: attr(data-placeholder);
  color: var(--muted);
  pointer-events: none;
}
.script-editor textarea::before {
  content: none;
}
.script-editor .raw-script {
  font-family: ui-monospace, monospace;
  font-size: 14px;
}
.toolbar {
  gap: 5px;
  padding: 7px 14px;
  background: var(--surface);
  border-bottom: 1px solid var(--faint);
}
.cue-actions {
  gap: 2px;
}
.cue-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 12px;
  min-height: 28px;
  border-radius: 7px;
  padding-inline: 8px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cue-action:hover, .cue-action[aria-expanded=true] {
  color: var(--accent);
  background: var(--selected);
}
.extra {
  color: var(--accent);
  flex-shrink: 0;
}
.format {
  padding: 2px;
  border-radius: 8px;
  flex: none;
}
.format button {
  padding: 4px 9px;
  font-size: 11px;
  border-radius: 6px;
}
.script-editor :deep(.cue-chip) {
  display: inline-block;
  background: var(--selected);
  border-radius: 7px;
  padding: 0 7px;
  margin: 0 3px;
  color: var(--accent);
  font-size: 0;
  vertical-align: middle;
  max-width: 95%;
  overflow: hidden;
  white-space: nowrap;
  border: 1px solid transparent;
  line-height: 1;
}
.script-editor :deep(.cue-chip::before) {
  content: attr(data-caption);
  display: block;
  font-size: 12px;
  line-height: 21px;
  text-overflow: ellipsis;
  overflow: hidden;
}
.script-editor :deep(.cue-chip[data-end=true]) {
  margin-left: 0;
  padding: 0 4px;
}
.script-editor :deep(.cue-chip:hover), .script-editor :deep(.cue-chip[aria-expanded=true]) {
  border-color: var(--edge);
}
.script-editor :deep(.voiced-span) {
  text-decoration: underline;
  text-underline-offset: .35em;
  text-decoration-color: var(--accent);
}
.short-script .toolbar {
  padding: 2px 0 5px;
  border: none;
}
.short-script .manuscript {
  height: 63px;
  min-height: 63px;
  padding: 5px 0;
  font-size: 15px;
  line-height: 1.75;
}
@container manuscript (max-width: 350px) {
  .shortcut {
    display: none;
  }
}
@container studio (max-width: 775px) {
  .script-editor:not(.short-script) .manuscript {
    height: 200px;
  }
}
</style>
