import AssistantWaitingIndicator from '@/components/AssistantWaitingIndicator.vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { llamaCppBrowserService } from '@/features/llama-cpp-browser';
import type { EngineState } from '@/features/llama-cpp-browser/types';
import { createPreparationProgress } from '@/features/llama-cpp-browser/worker/preparation-progress';
import LlamaCppBrowserLoadingIndicator from './LlamaCppBrowserLoadingIndicator.vue';
const listeners = vi.hoisted(() => new Set<(event: { state: EngineState }) => void>());
vi.mock('@/features/llama-cpp-browser', () => ({
  llamaCppBrowserService: {
    getState: vi.fn<() => EngineState>(() => ({ status: 'idle' })),
    subscribe: vi.fn(({ listener }: { listener: (event: { state: EngineState }) => void }) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }),
  },
}));

beforeEach(async () => {
  vi.clearAllMocks();
  listeners.clear();
  await ensureAllStringsForTest({ locale: 'en' });
});

function chatPreparation({ withProjector }: { withProjector: boolean }) {
  return createPreparationProgress({
    chat: { withProjector },
    onProgress({ progress }) {
      for (const listener of listeners) {
        listener({ state: { status: 'working', progress } });
      }
    },
  });
}

describe('scoped inline loading status', () => {
  it('prioritizes overall progress across one chat preparation across the runtime, language model, image model and inference setup', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] });
    using _clock = { [Symbol.dispose]: () => vi.useRealTimers() };
    vi.mocked(llamaCppBrowserService.getState).mockReturnValue({ status: 'idle' });
    const wrapper = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'inference', waiting: true } });
    const importer = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'import' } });
    using _components = {
      [Symbol.dispose]() {
        wrapper.unmount();
        importer.unmount();
      },
    };
    const progress = chatPreparation({ withProjector: true });
    progress.report({ progress: { phase: 'initializing', completed: 0, total: 0 } });
    await flushPromises();
    expect(wrapper.get('[data-testid="chat-preparation-toggle"]').text()).toBe('Starting runtime');
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('0');
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(false);

    vi.advanceTimersByTime(1000);
    progress.report({ progress: { phase: 'loading', completed: 3, total: 4 } });
    await flushPromises();
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('62');
    expect(wrapper.get('[data-testid="chat-preparation-toggle"]').text()).toBe('Loading model');
    vi.advanceTimersByTime(14000);
    progress.report({ progress: { phase: 'initializing', stage: 'projector', completed: 0, total: 0 } });
    progress.projectorProgress?.({ fraction: 0.64 });
    vi.advanceTimersByTime(3000);
    await flushPromises();
    expect(importer.find('[role="progressbar"]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="chat-preparation-toggle"]').text()).toBe('Loading image model');
    expect(wrapper.find('[data-testid="chat-preparation-elapsed"]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="chat-preparation-overall"]').text()).toBe('87%');
    expect(wrapper.get('[data-testid="chat-preparation-fill"]').attributes('style')).toContain('width: 87%');
    expect(vi.getTimerCount()).toBe(0);
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('87');
    const toggle = wrapper.get('[data-testid="chat-preparation-toggle"]');
    expect(toggle.attributes('aria-expanded')).toBe('false');
    expect(toggle.text()).toContain('Loading image model');
    await toggle.trigger('click');
    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(vi.getTimerCount()).toBe(1);
    expect(wrapper.get('[data-testid="chat-preparation-elapsed"]').text()).toBe('18 s elapsed');
    expect(wrapper.get('[data-testid="chat-preparation-runtime"]').text()).toContain('1 s');
    expect(wrapper.get('[data-testid="chat-preparation-weights"]').text()).toContain('14 s');
    const projector = wrapper.get('[data-testid="chat-preparation-projector"]');
    expect(projector.attributes('aria-current')).toBe('step');
    expect(projector.text()).toContain('64%');
    expect(projector.text()).toContain('3 s');
    expect(wrapper.get('[data-testid="chat-preparation-context"]').text()).toContain('Pending');
    expect(projector.text()).toContain('read images');
    progress.projectorProgress?.({ fraction: 1 });
    await flushPromises();
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('90');
    expect(wrapper.text()).not.toContain('100%');
    progress.report({ progress: { phase: 'initializing', stage: 'context', completed: 0, total: 0 } });
    vi.advanceTimersByTime(6000);
    await flushPromises();
    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(wrapper.get('[data-testid="chat-preparation-elapsed"]').text()).toBe('24 s elapsed');
    expect(projector.text()).toContain('3 s');
    expect(wrapper.get('[data-testid="chat-preparation-context"]').text()).toContain('6 s');
    expect(wrapper.text()).not.toContain('93%');
    expect(wrapper.get('[data-testid="chat-preparation-toggle"]').text()).toBe('Preparing for inference');
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('90');
    await toggle.trigger('click');
    expect(toggle.attributes('aria-expanded')).toBe('false');
    progress.report({ progress: { phase: 'initializing', stage: 'context-check', completed: 0, total: 0 } });
    await flushPromises();
    expect(wrapper.get('[data-testid="chat-preparation-toggle"]').text()).toBe('Preparing for inference');
    expect(wrapper.get('[data-testid="chat-preparation-overall"]').text()).toBe('99%');
    progress.ready();
    await flushPromises();
    expect(wrapper.find('[role="progressbar"]').exists()).toBe(false);
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('omits skipped stages and reports only measured fractions for the current initialization work', async () => {
    vi.mocked(llamaCppBrowserService.getState).mockReturnValue({ status: 'idle' });
    const wrapper = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'inference' } });
    using _component = { [Symbol.dispose]: () => wrapper.unmount() };
    const progress = chatPreparation({ withProjector: false });
    progress.report({ progress: { phase: 'loading', completed: 1, total: 2 } });
    await flushPromises();
    await wrapper.get('[data-testid="chat-preparation-toggle"]').trigger('click');
    expect(wrapper.find('[data-testid="chat-preparation-runtime"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="chat-preparation-projector"]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="chat-preparation-weights"]').text()).toContain('50%');
    progress.report({ progress: { phase: 'initializing', stage: 'context', completed: 0, total: 0 } });
    progress.contextProgress?.({ code: 2, done: 0n, total: 0n });
    await flushPromises();
    const context = wrapper.get('[data-testid="chat-preparation-context"]');
    expect(context.text()).toContain('Preparing the model cache');
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('92');
    progress.report({ progress: { phase: 'initializing', stage: 'context-retry', completed: 0, total: 0 } });
    await flushPromises();
    expect(context.text()).toContain('Adjusting settings and retrying');
    progress.contextProgress?.({ code: 4, done: 3n, total: 8n });
    await flushPromises();
    expect(context.text()).toContain('Loading additional weights');
    expect(context.text()).toContain('38%');
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('96');
    progress.contextProgress?.({ code: 4, done: 0n, total: 4n });
    await flushPromises();
    expect(context.text()).toContain('0%');
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('96');
    progress.report({ progress: { phase: 'initializing', stage: 'context-check', completed: 0, total: 0 } });
    await flushPromises();
    expect(wrapper.get('[data-testid="chat-preparation-toggle"]').text()).toBe('Preparing for inference');
    expect(context.text()).toContain('Inference setup');
    expect(context.text()).not.toContain('Loading additional weights');
    expect(context.text()).not.toContain('%');
  });

  it('keeps deferred lookahead separate from completed chat setup', async () => {
    vi.mocked(llamaCppBrowserService.getState).mockReturnValue({ status: 'idle' });
    const wrapper = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'inference', waiting: true } });
    using _component = { [Symbol.dispose]: () => wrapper.unmount() };
    const progress = chatPreparation({ withProjector: false });
    progress.report({ progress: { phase: 'initializing', stage: 'context', completed: 0, total: 0 } });
    progress.ready();
    await flushPromises();
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(true);
    progress.report({ progress: { phase: 'initializing', stage: 'lookahead', completed: 0, total: 0 } });
    await flushPromises();
    expect(wrapper.get('[role="status"]').text()).toBe('Preparing lookahead…');
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBeUndefined();
    expect(wrapper.find('[data-testid="chat-preparation-toggle"]').exists()).toBe(false);
    progress.report({ progress: { phase: 'generating', completed: 0, total: 12 } });
    await flushPromises();
    expect(wrapper.find('[role="progressbar"]').exists()).toBe(false);
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(true);
  });

  it('shows the named context stage only in the inference indicator', () => {
    vi.mocked(llamaCppBrowserService.getState).mockReturnValue({ status: 'working', progress: { phase: 'initializing', stage: 'context-retry', completed: 0, total: 0 } });
    const chat = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'inference', waiting: true } });
    const importer = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'import' } });
    expect(chat.get('[role="status"]').text()).toBe('Retrying context initialization…');
    expect(chat.get('[role="progressbar"]').attributes('aria-valuenow')).toBeUndefined();
    expect(chat.findComponent(AssistantWaitingIndicator).exists()).toBe(false);
    expect(importer.find('[role="status"]').exists()).toBe(false);
    chat.unmount();
    importer.unmount();
  });

  it.each<EngineState>([{ status: 'idle' }, { status: 'unavailable' }, { status: 'error', code: 'runtime-error' },
    { status: 'working', progress: { phase: 'prefill', completed: 30, total: 100 } },
    { status: 'working', progress: { phase: 'generating', completed: 15, total: 100 } }])('renders no persistent label or bar for $status', state => {
    vi.mocked(llamaCppBrowserService.getState).mockReturnValue(state);
    const wrapper = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'inference' } });
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    expect(wrapper.find('progress').exists()).toBe(false);
    wrapper.unmount();
  });

  it('shows bounded preparation progress and removes itself on completion', async () => {
    vi.mocked(llamaCppBrowserService.getState).mockReturnValue({ status: 'working', progress: { phase: 'loading', completed: 150, total: 100 } });
    const wrapper = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'inference' } });
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('100');
    expect(wrapper.text()).toContain('100%');
    expect(wrapper.find('progress').exists()).toBe(false);
    for (const listener of listeners) {
      listener({ state: { status: 'idle' } });
    }
    await flushPromises();
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    wrapper.unmount();
    expect(listeners.size).toBe(0);
  });

  it('keeps import status out of chat and inference status out of the import panel', async () => {
    vi.mocked(llamaCppBrowserService.getState).mockReturnValue({ status: 'working', progress: { phase: 'importing', completed: 1, total: 2 } });
    const chat = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'inference' } });
    const importer = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'import' } });
    expect(chat.find('[role="status"]').exists()).toBe(false);
    expect(importer.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('50');
    for (const listener of listeners) {
      listener({ state: { status: 'working', progress: { phase: 'initializing', completed: 0, total: 0 } } });
    }
    await flushPromises();
    expect(chat.get('[role="status"]').text()).not.toBe('');
    expect(chat.find('[role="progressbar"]').exists()).toBe(false);
    expect(importer.find('[role="status"]').exists()).toBe(false);
    chat.unmount();
    importer.unmount();
  });

  it('uses the ordinary response wait after loading, including prefill, without overlapping bars', async () => {
    vi.mocked(llamaCppBrowserService.getState).mockReturnValue({ status: 'working', progress: { phase: 'loading', completed: 0.96, total: 1 } });
    const wrapper = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'inference', waiting: true, isNested: true } });
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(false);
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('96');
    for (const phase of ['prefill', 'generating'] as const) {
      for (const listener of listeners) {
        listener({ state: { status: 'working', progress: { phase, completed: 5, total: 10 } } });
      }
      await flushPromises();
      expect(wrapper.find('[role="progressbar"]').exists()).toBe(false);
      expect(wrapper.find('[role="status"]').exists()).toBe(false);
      expect(wrapper.getComponent(AssistantWaitingIndicator).props('isNested')).toBe(true);
    }
    await wrapper.setProps({ waiting: false });
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(false);
    wrapper.unmount();
  });

  it('keeps an ordinary wait before a reused model starts decoding and shows no idle label', () => {
    vi.mocked(llamaCppBrowserService.getState).mockReturnValue({ status: 'idle' });
    const wrapper = mount(LlamaCppBrowserLoadingIndicator, { props: { scope: 'inference', waiting: true } });
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(true);
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    expect(wrapper.find('[role="progressbar"]').exists()).toBe(false);
    wrapper.unmount();
  });
});
