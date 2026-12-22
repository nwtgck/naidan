import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it } from 'vitest';
import { progressSchema } from '@/features/llama-cpp-browser/types';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import LlamaCppBrowserModelLoadProgress from './LlamaCppBrowserModelLoadProgress.vue';

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

describe('measured model load progress', () => {
  it.each([
    ['runtime', 'Preparing the runtime…'],
    ['model-files', 'Opening model files…'],
    ['projector', 'Loading the companion model…'],
    ['context', 'Initializing the model context…'],
    ['context-retry', 'Retrying context initialization…'],
    ['context-check', 'Checking the context cache…'],
    ['lookahead', 'Preparing lookahead…'],
  ] as const)('reports %s without a time estimate', (stage, text) => {
    const progress = progressSchema.parse({ phase: 'initializing', stage, completed: 0, total: 0 });
    const wrapper = mount(LlamaCppBrowserModelLoadProgress, { props: { progress } });
    expect(wrapper.text()).toContain(text);
    expect(wrapper.text().includes('Loading model…')).toBe(stage !== 'lookahead');
    expect(wrapper.get('[role="progressbar"]').attributes('aria-label')).toBe(text);
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBeUndefined();
    expect(wrapper.text()).not.toContain('%');
    wrapper.unmount();
  });

  it('displays byte counts only with explicit weight units', async () => {
    const progress = progressSchema.parse({ phase: 'loading', completed: 1024, total: 4096 });
    const wrapper = mount(LlamaCppBrowserModelLoadProgress, { props: { progress, appearance: 'compact' } });
    expect(wrapper.find('[data-testid="model-load-bytes"]').exists()).toBe(false);
    await wrapper.setProps({ progress: progressSchema.parse({ ...progress, unit: 'bytes' }) });
    expect(wrapper.get('[data-testid="model-load-bytes"]').text()).toBe('1.00 / 4.00 KiB');
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('25');
    wrapper.unmount();
  });

  it.each([
    { phase: 'generating', stage: 'context', completed: 0, total: 0 },
    { phase: 'loading', stage: 'model-files', completed: 0, total: 1 },
    { phase: 'initializing', stage: 'context', completed: 0, total: 1 },
    { phase: 'prefill', unit: 'bytes', completed: 0, total: 1 },
    { phase: 'loading', unit: 'bytes', completed: 0.5, total: 1 },
    { phase: 'loading', unit: 'bytes', completed: 1, total: 0 },
    { phase: 'loading', unit: 'bytes', completed: 3, total: 2 },
  ])('rejects incompatible preparation details for $phase', value => {
    expect(progressSchema.safeParse(value).success).toBe(false);
  });

  it('labels the measured percentage as model weights and returns to indeterminate initialization', async () => {
    const wrapper = mount(LlamaCppBrowserModelLoadProgress, { props: { progress: { phase: 'loading', completed: 37, total: 100 } } });
    expect(wrapper.get('[role="status"]').text()).toBe('Loading model…');
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('37');
    expect(wrapper.get('[role="progressbar"]').attributes('aria-label')).toBe('Loading model weights');
    await wrapper.setProps({ progress: { phase: 'initializing', completed: 0, total: 0 } });
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBeUndefined();
    expect(wrapper.text()).not.toContain('%');
    expect(wrapper.text()).toContain('context');
    wrapper.unmount();
  });

  it.each([undefined, { phase: 'loading' as const, completed: 0, total: 0 }, { phase: 'loading' as const, completed: NaN, total: 1 }, { phase: 'generating' as const, completed: 5, total: 10 }])('does not turn unknown or unrelated progress into a load percentage', progress => {
    const wrapper = mount(LlamaCppBrowserModelLoadProgress, { props: { progress } });
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBeUndefined();
    wrapper.unmount();
  });

  it.each([[-1, '0'], [2, '100']] as const)('bounds an observed fraction %s to %s', (completed, expected) => {
    const wrapper = mount(LlamaCppBrowserModelLoadProgress, { props: { progress: { phase: 'loading', completed, total: 1 } } });
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe(expected);
    wrapper.unmount();
  });
});
