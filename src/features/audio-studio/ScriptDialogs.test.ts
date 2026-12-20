import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import type { SpeechSynthesisModel } from '@/01-models/audio-inference';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import DramaScriptDialog from './DramaScriptDialog.vue';
import ScriptJson from './ScriptJson.vue';

const local = vi.hoisted(() => ({
  inspect: vi.fn(),
  catalogId: vi.fn(({ file }: { file: string }) => file),
  fallback: vi.fn(() => 'download/drama'),
  lookup: vi.fn(),
}));
vi.mock('./studio', () => ({ speakers: ['A', 'B'] }));
vi.mock('./models', () => ({
  localModels: new Set(['local/Irodori-Q6_K', 'local/Irodori-Q8_0']),
  catalog: [{ speech: 'irodori-v5', files: ['', 'download/Irodori-Q8_0'] }, { files: ['download/ASR'] }],
  modelIdFor: local.catalogId,
  defaultModel: local.fallback,
  modelFor: local.lookup,
}));
vi.mock('./inventory', () => ({ inspectStoredSynthesisModel: local.inspect }));
vi.mock('./StudioModelSelector.vue', () => ({
  default: {
    name: 'ScriptModelSelectorStub',
    props: ['remoteModelIds', 'modelValue', 'popupTarget'],
    emits: ['update:modelValue'],
    template: '<div />',
  },
}));

const peerCaption: SpeechSynthesisModel = {
  modelId: 'peer/voice',
  kind: 'irodori-tts',
  languages: [],
  voices: [],
  notation: 'tags',
  instructions: true,
  voiceCaption: true,
  reference: 'optional',
  voiceFile: false,
  continuation: false,
};
const peerDrama: SpeechSynthesisModel = {
  ...peerCaption,
  modelId: 'peer/drama',
  kind: 'drama3',
  notation: 'cues',
  instructions: false,
  voiceCaption: false,
};

beforeEach(async () => {
  vi.clearAllMocks();
  await ensureAllStringsForTest({ locale: 'en' });
});

function installDialog({ wrapper }: { wrapper: VueWrapper }) {
  const dialog = wrapper.get('[data-testid="script-dialog"]').element as HTMLDialogElement;
  dialog.showModal = () => {
    dialog.open = true;
  };
  dialog.close = () => {
    dialog.open = false;
    dialog.dispatchEvent(new Event('close'));
  };
  return {
    dialog,
    selector: () => wrapper.getComponent({ name: 'ScriptModelSelectorStub' }),
    [Symbol.dispose]() {
      wrapper.unmount();
    },
  };
}

function scriptFixture({ remoteModels }: { remoteModels?: SpeechSynthesisModel[] }) {
  const wrapper = mount(ScriptJson, {
    props: {
      modelId: 'local/Irodori-Q6_K',
      text: 'Before',
      seed: '8',
      caption: '',
      instructions: '',
      voice: 'reference',
      allowCaption: false,
      allowInstructions: false,
      busy: false,
      remoteModels,
    },
  });
  return { wrapper, ...installDialog({ wrapper }) };
}

describe('script model choice', () => {
  it('matches in pattern order, breaks ties in favor of installed files and lets the user correct an invalid pattern', async () => {
    using f = scriptFixture({});
    expect(local.inspect).not.toHaveBeenCalled();
    await f.wrapper.get('[data-testid="script-open"]').trigger('click');
    expect(f.selector().props('popupTarget')).toBe(f.dialog);
    const input = f.wrapper.get('[data-testid="script-input"]');
    await input.setValue(`\
models:
  - type: regex
    pattern: 'missing'
  - type: regex
    pattern: 'irodori.*q8_0$'
    flags: [i]
text: abc`);
    expect(f.selector().props('modelValue')).toBe('local/Irodori-Q8_0');
    expect(f.wrapper.text()).toContain('Matched pattern 2');
    await input.setValue(`\
models:
  - type: regex
    pattern: '^download/'
  - type: regex
    pattern: 'Irodori'
text: abc`);
    expect(f.selector().props('modelValue')).toBe('download/Irodori-Q8_0');
    const invalid = '{"text":"abc","models":[{"type":"regex","pattern":"["}]}';
    await input.setValue(invalid);
    expect(f.wrapper.text()).toContain('Check regular expression 1');
    expect(f.wrapper.get('[data-testid="script-apply"]').attributes('disabled')).toBeDefined();
    f.selector().vm.$emit('update:modelValue', 'local/Irodori-Q8_0');
    await nextTick();
    await input.setValue(invalid.slice(0, -1));
    await input.setValue(invalid.replace('abc', 'def'));
    expect(f.selector().props('modelValue')).toBe('local/Irodori-Q8_0');
    await f.wrapper.get('[data-testid="script-reset-model"]').trigger('click');
    expect(f.selector().props('modelValue')).toBe('');
    f.selector().vm.$emit('update:modelValue', 'local/Irodori-Q8_0');
    await input.setValue('{"text":"new","modelId":"download/Irodori-Q8_0"}');
    expect(f.selector().props('modelValue')).toBe('download/Irodori-Q8_0');
    expect(f.wrapper.emitted('update:modelId')).toBeUndefined();
  });

  it('uses only the selected provider, even with an empty inventory, a stale local ID, or a manual override', async () => {
    using f = scriptFixture({ remoteModels: [] });
    f.wrapper.vm.open({ pasted: '{"text":"Hi","modelId":"local/Irodori-Q8_0"}' });
    await nextTick();
    expect(f.selector().props('remoteModelIds')).toEqual([]);
    expect(f.selector().props('modelValue')).toBe('');
    await f.wrapper.setProps({ remoteModels: [peerCaption, peerDrama] });
    expect(f.selector().props('modelValue')).toBe('');
    await f.wrapper.get('[data-testid="script-input"]').setValue('{"text":"Hi","models":[{"type":"regex","pattern":"Irodori|voice"}]}');
    expect(f.selector().props('modelValue')).toBe('peer/voice');
    f.selector().vm.$emit('update:modelValue', 'peer/drama');
    await nextTick();
    expect(f.selector().props('modelValue')).toBe('peer/drama');
    await f.wrapper.setProps({ remoteModels: [] });
    expect(f.selector().props('modelValue')).toBe('');
    await f.wrapper.get('[data-testid="script-input"]').setValue('{"text":"Hi"}');
    expect(f.wrapper.get('[data-testid="script-apply"]').attributes('disabled')).toBeDefined();
    expect(local.lookup).not.toHaveBeenCalled();
    expect(local.inspect).not.toHaveBeenCalled();
    expect(local.catalogId).not.toHaveBeenCalled();
  });

  it('only applies supported fields after confirmation, including a zero seed and a new captioned voice', async () => {
    using f = scriptFixture({ remoteModels: [peerCaption] });
    f.wrapper.vm.open({ pasted: '{"text":"[calm]Hi","voice_caption":"deep","seed":0,"instructions":"slowly","modelId":"peer/voice"}' });
    await nextTick();
    expect(f.wrapper.emitted('update:text')).toBeUndefined();
    await f.wrapper.get('[data-testid="script-apply"]').trigger('click');
    expect(f.wrapper.emitted('update:modelId')).toEqual([['peer/voice']]);
    expect(f.wrapper.emitted('update:text')).toEqual([['[calm]Hi']]);
    expect(f.wrapper.emitted('update:voice')).toEqual([['new']]);
    expect(f.wrapper.emitted('update:caption')).toEqual([['deep']]);
    expect(f.wrapper.emitted('update:instructions')).toEqual([['slowly']]);
    expect(f.wrapper.emitted('update:seed')).toEqual([['0']]);
  });

  it('warns before omitting incompatible parameters in a multi-script import', async () => {
    using f = scriptFixture({ remoteModels: [peerDrama] });
    f.wrapper.vm.open({
      pasted: `\
{"modelId":"peer/drama"}
{"text":"one","instructions":"slowly"}
{"text":"two","voice_caption":"deep","seed":8}`,
    });
    await nextTick();
    expect(f.wrapper.get('[data-testid="script-ignored"]').text()).toContain('instructions, voice_caption');
    await f.wrapper.get('[data-testid="script-add"]').trigger('click');
    expect(f.wrapper.emitted('add')).toEqual([[{
      scripts: [{ text: 'one' }, { text: 'two', seed: 8 }],
      modelId: 'peer/drama',
      notation: 'cues',
    }]]);
    expect(f.wrapper.emitted('update:text')).toBeUndefined();
  });

  it('chooses a remote Drama 3 model for tagged text and warns about replacing whole-scene takes', async () => {
    const wrapper = mount(DramaScriptDialog, {
      props: {
        modelId: 'peer/voice',
        whole: false,
        nativeScene: false,
        cast: [],
        lines: [],
        busy: false,
        hasWholeTake: true,
        remoteModels: [peerCaption],
      },
    });
    using f = installDialog({ wrapper });
    wrapper.vm.open({ pasted: '<|speaker:2|>[laughs]Hi<|speaker:0|>Hello' });
    await nextTick();
    expect(f.selector().props('modelValue')).toBe('');
    expect(wrapper.get('[data-testid="drama-script-apply"]').attributes('disabled')).toBeDefined();
    await wrapper.setProps({ remoteModels: [peerCaption, peerDrama] });
    expect(f.selector().props('modelValue')).toBe('peer/drama');
    expect(wrapper.find('[data-testid="drama-script-replace-warning"]').exists()).toBe(true);
    await wrapper.get('[data-testid="drama-script-new"]').trigger('click');
    expect(wrapper.emitted('apply')).toMatchObject([[{
      lines: [{ actor: 2, text: '[laughs]Hi' }, { actor: 0, text: 'Hello' }],
      modelId: 'peer/drama',
      whole: true,
      notation: 'cues',
      destination: 'new',
      unchanged: false,
    }]]);
    expect(local.fallback).not.toHaveBeenCalled();
  });
});
