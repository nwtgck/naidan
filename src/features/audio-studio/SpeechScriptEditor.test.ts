import { beforeEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick, ref } from 'vue';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import SpeechScriptEditor from './SpeechScriptEditor.vue';
import type { Notation } from './speech-profile';

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

function openEditor({ initial, notation, singleLine, compact }: {
  initial: string, notation: Notation, singleLine?: boolean, compact?: boolean,
}) {
  const text = ref(initial);
  const mode = ref(notation);
  const scripts: string[] = [];
  const host = document.createElement('div');
  document.body.append(host);
  const wrapper = mount({
    components: { SpeechScriptEditor },
    setup: () => ({ text, mode, scripts, singleLine, compact }),
    template: `\
      <SpeechScriptEditor v-model="text" :notation="mode" label="Script" placeholder="Enter text"
        :single-line="singleLine" :compact="compact" @script="scripts.push($event)">
        <template #leading="{ replace }">
          <button data-testid="preset" @click="replace('calm')">Preset</button>
        </template>
      </SpeechScriptEditor>`,
  }, { attachTo: host });
  return {
    wrapper,
    text,
    mode,
    scripts,
    [Symbol.dispose]() {
      wrapper.unmount();
      host.remove();
      document.getSelection()?.removeAllRanges();
    },
  };
}

function selectRange({ node, start, end }: { node: Node, start: number, end: number }) {
  const range = document.createRange();
  range.setStart(node, start);
  range.setEnd(node, end);
  const selection = document.getSelection()!;
  selection.removeAllRanges();
  selection.addRange(range);
}

function paste({ target, text }: { target: Element, text: string }) {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: () => text },
  });
  target.dispatchEvent(event);
  return event;
}

describe('SpeechScriptEditor', () => {
  it('wraps a selection, edits both ends from the closing chip, and undoes across Raw and visual modes', async () => {
    using editor = openEditor({ initial: 'Quiet night.', notation: 'tags' });
    const { wrapper, text } = editor;
    const view = wrapper.get('[data-testid="speech-manuscript"]');
    selectRange({ node: view.element.firstChild!, start: 6, end: 11 });
    await view.trigger('mouseup');
    await wrapper.findAll('[data-testid="speech-cue-shortcut"]')[2]!.trigger('click');
    expect(text.value).toBe('Quiet <whisper>night</whisper>.');
    expect(view.element.textContent).toBe(text.value);
    const closing = wrapper.findAll('[data-testid="speech-cue-chip"]')[1]!;
    await closing.trigger('click');
    expect(closing.attributes('aria-expanded')).toBe('true');
    expect(wrapper.find('[data-testid="speech-custom-cue"]').exists()).toBe(false);
    await wrapper.get('[data-testid="speech-cue-choice"][title="<emphasis>"]').trigger('click');
    expect(text.value).toBe('Quiet <emphasis>night</emphasis>.');
    await wrapper.get('[data-testid="speech-cue-chip"]').trigger('click');
    await wrapper.get('[data-testid="speech-cue-raw"]').trigger('click');
    await nextTick();
    const source = wrapper.get<HTMLTextAreaElement>('[data-testid="speech-source"]');
    expect(source.element.value.slice(source.element.selectionStart, source.element.selectionEnd)).toBe('<emphasis>');
    await source.trigger('keydown', { key: 'z', metaKey: true });
    expect(text.value).toBe('Quiet <whisper>night</whisper>.');
    await wrapper.get('[data-testid="speech-edit"]').trigger('click');
    await nextTick();
    const restored = wrapper.get('[data-testid="speech-manuscript"]');
    await restored.trigger('keydown', { key: 'z', ctrlKey: true });
    await nextTick();
    expect(text.value).toBe('Quiet night.');
    expect(document.getSelection()?.toString()).toBe('night');
    await restored.trigger('keydown', { key: 'y', ctrlKey: true });
    expect(text.value).toBe('Quiet <whisper>night</whisper>.');
    await restored.trigger('keydown', { key: 'Z', shiftKey: true, metaKey: true });
    expect(text.value).toBe('Quiet <emphasis>night</emphasis>.');
    await wrapper.get('[data-testid="speech-cue-chip"]').trigger('click');
    await wrapper.get('[data-testid="speech-remove-cue"]').trigger('click');
    expect(text.value).toBe('Quiet night.');
  });

  it('inserts custom directions as literal text and keeps draft syntax when switching notation', async () => {
    using editor = openEditor({ initial: 'A<other>B</other><slow>', notation: 'tags', compact: true });
    const { wrapper, text, mode } = editor;
    await wrapper.get('[data-testid="speech-add-cue"]').trigger('click');
    const custom = wrapper.get('[data-testid="speech-custom-cue"]');
    const apply = wrapper.get<HTMLButtonElement>('[data-testid="speech-apply-cue"]');
    await custom.setValue('not]one');
    expect(apply.element.disabled).toBe(true);
    await custom.setValue('quiet <img>');
    await apply.trigger('click');
    expect(text.value).toBe('[quiet <img>]A<other>B</other><slow>');
    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.get('[data-testid="speech-cue-chip"]').attributes('data-caption')).toBe('quiet <img>');
    mode.value = 'plain';
    await nextTick();
    expect(wrapper.get<HTMLTextAreaElement>('[data-testid="speech-source"]').element.value).toBe(text.value);
    mode.value = 'emoji';
    await nextTick();
    expect(wrapper.find('[data-testid="speech-cue-chip"]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="speech-manuscript"]').element.textContent).toBe(text.value);
  });

  it('routes structured data and Drama 3 dialogue to import but pastes ordinary text and line breaks directly', async () => {
    using editor = openEditor({ initial: 'abc', notation: 'cues', compact: true });
    const { wrapper, text, scripts } = editor;
    const target = wrapper.get('[data-testid="speech-manuscript"]').element;
    const data = '{"speaker":0,"text":"Go"}';
    const tagged = '<|speaker:1|>Go';
    for (const value of [data, tagged]) {
      expect(paste({ target, text: value }).defaultPrevented).toBe(true);
    }
    expect(scripts).toEqual([data, tagged]);
    expect(text.value).toBe('abc');
    selectRange({ node: target.firstChild!, start: 1, end: 2 });
    expect(paste({ target, text: '[sighs]' }).defaultPrevented).toBe(true);
    await nextTick();
    await nextTick();
    expect(text.value).toBe('a[sighs]c');
    const lineBreak = new InputEvent('beforeinput', { cancelable: true, inputType: 'insertParagraph' });
    target.dispatchEvent(lineBreak);
    expect(lineBreak.defaultPrevented).toBe(true);
    expect(text.value).toBe(`\
a[sighs]
c`);
  });

  it('repaints literal Raw edits without turning unsupported markup into controls', async () => {
    using editor = openEditor({ initial: 'abc', notation: 'tags' });
    const { wrapper, text } = editor;
    await wrapper.get('[data-testid="speech-raw"]').trigger('click');
    const source = wrapper.get<HTMLTextAreaElement>('[data-testid="speech-source"]');
    await source.setValue('[pause]<unknown><whisper>abc</whisper>');
    await wrapper.get('[data-testid="speech-edit"]').trigger('click');
    await nextTick();
    const view = wrapper.get('[data-testid="speech-manuscript"]');
    expect(view.element.textContent).toBe('[pause]<unknown><whisper>abc</whisper>');
    expect(wrapper.findAll('[data-testid="speech-cue-chip"]')).toHaveLength(3);
    await view.trigger('keydown', { key: 'z', ctrlKey: true });
    await nextTick();
    expect(text.value).toBe('abc');
    expect(view.element.textContent).toBe('abc');
  });

  it('commits IME input once, and repairs a non-cancelable native history edit', async () => {
    using editor = openEditor({ initial: '', notation: 'plain' });
    const { wrapper, text } = editor;
    const source = wrapper.get<HTMLTextAreaElement>('[data-testid="speech-source"]');
    await source.trigger('compositionstart');
    source.element.value = 'に';
    await source.trigger('input');
    await source.trigger('keydown', { key: 'z', ctrlKey: true });
    expect(text.value).toBe('');
    source.element.value = '日本語';
    await source.trigger('compositionend');
    expect(text.value).toBe('日本語');
    const undo = new InputEvent('beforeinput', { inputType: 'historyUndo', cancelable: true });
    source.element.dispatchEvent(undo);
    await nextTick();
    expect(undo.defaultPrevented).toBe(true);
    expect(text.value).toBe('');
    source.element.value = 'native edit';
    source.element.dispatchEvent(new InputEvent('input', { inputType: 'historyRedo' }));
    await nextTick();
    expect(text.value).toBe('日本語');
    expect(source.element.value).toBe('日本語');
  });

  it('retains the single-line direction preset and an external replacement in one undo history', async () => {
    using editor = openEditor({ initial: 'neutral', notation: 'plain', singleLine: true });
    const { wrapper, text } = editor;
    await wrapper.get('[data-testid="preset"]').trigger('click');
    expect(text.value).toBe('calm');
    text.value = 'other';
    await nextTick();
    const source = wrapper.get('[data-testid="speech-direction"]');
    await source.trigger('keydown', { key: 'z', ctrlKey: true });
    expect(text.value).toBe('calm');
    await source.trigger('keydown', { key: 'z', ctrlKey: true });
    expect(text.value).toBe('neutral');
  });
});
