import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { toMessageId } from '@/01-models/ids';
import type { ContextUsagePresentation } from '@/composables/chat/global/context-usage-state';
import { useLayout } from '@/composables/useLayout';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import ContextUsageDialog from './ContextUsageDialog.vue';

const identity = { messageId: toMessageId({ raw: 'assistant-1' }), modelId: 'local/model' };
const contextUsage = {
  inputTokens: 38_400,
  inputContextSlots: 38_400,
  contextCapacityTokens: 65_536,
  maximumOutputTokens: 12_000,
  reusedInputTokens: 31_000,
  outputTokens: 492,
};

describe('ContextUsageDialog', () => {
  let wrapper: VueWrapper | undefined;

  beforeEach(async () => {
    await ensureAllStringsForTest({ locale: 'en' });
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    document.body.replaceChildren();
  });

  function render({ presentation, kvCache, restoreFocusTo }: {
    presentation: ContextUsagePresentation | undefined, kvCache?: { bytes: bigint, status: 'measured' | 'partial' }, restoreFocusTo?: HTMLElement,
  }) {
    const view = mount(ContextUsageDialog, {
      attachTo: document.body,
      props: { presentation, kvCache, restoreFocusTo },
      global: { stubs: { teleport: true } },
    });
    wrapper = view;
    return view;
  }

  it('shows the last measured input, remaining capacity, and current KV allocation independently', () => {
    const view = render({
      presentation: { status: 'recorded', ...identity, contextUsage },
      kvCache: { bytes: 1280n * 1024n ** 2n, status: 'measured' },
    });

    expect(view.get('[data-testid="context-usage-window"]').text()).toBe('38,400 / 65,536 tokens');
    expect(view.get('[data-testid="context-usage-percent"]').text()).toBe('58.6%');
    expect(view.get('meter').attributes()).toMatchObject({ value: '38400', max: '65536' });
    expect(view.get('[data-testid="context-usage-remaining"]').text()).toBe('27,136');
    expect(view.get('[data-testid="context-usage-reused"]').text()).toBe('31,000');
    expect(view.get('[data-testid="context-usage-kv-cache"]').text()).toBe('1.3 GiB');
    expect(view.text()).toContain('Maximum output tokens');
    expect(view.findAll('dd').map(value => value.text())).toContain('12,000');
  });

  it('labels a known zero as only the measured part when coverage is partial', () => {
    const view = render({
      presentation: { status: 'recorded', ...identity, contextUsage },
      kvCache: { bytes: 0n, status: 'partial' },
    });

    const value = view.get('[data-testid="context-usage-kv-cache"]');
    expect(value.text()).toBe('0 B');
    expect(value.element.previousElementSibling?.textContent?.trim()).toBe('Measured part of the model’s WebGPU KV cache');
  });

  it('shows model positions separately when multimodal input uses a different number of positions', () => {
    const view = render({
      presentation: {
        status: 'recorded',
        ...identity,
        contextUsage: { ...contextUsage, inputContextSlots: 40_100, mediaInputTokens: 800, reusedInputTokens: 0 },
      },
    });

    expect(view.get('[data-testid="context-usage-window"]').text()).toBe('40,100 / 65,536 context positions');
    expect(view.get('[data-testid="context-usage-remaining"]').text()).toBe('25,436');
    expect(view.get('[data-testid="context-usage-reused"]').text()).toBe('0');
    expect(view.text()).toContain('Image input tokens');
    expect(view.findAll('dd').map(value => value.text())).toContain('800');
    expect(view.find('[data-testid="context-usage-kv-cache"]').exists()).toBe(false);
  });

  it('shows the previous measurement during generation and replaces it when the new measurement arrives', async () => {
    const view = render({
      presentation: {
        status: 'pending',
        ...identity,
        previousMeasurement: { status: 'recorded', messageId: toMessageId({ raw: 'previous-assistant' }), modelId: 'local/previous-model', contextUsage },
      },
    });

    expect(view.get('[role="status"]').text()).toBe('Usage updates when this request finishes.');
    expect(view.text()).toContain('At the start of the last measured request');
    expect(view.text()).toContain('local/previous-model');
    expect(view.text()).not.toContain(identity.modelId);
    expect(view.get('[data-testid="context-usage-window"]').text()).toBe('38,400 / 65,536 tokens');
    expect(view.get('[data-testid="context-usage-percent"]').text()).toBe('58.6%');

    await view.setProps({
      presentation: {
        status: 'recorded',
        ...identity,
        contextUsage: { ...contextUsage, inputTokens: 49_152, inputContextSlots: 49_152 },
      },
    });
    expect(view.find('[role="status"]').exists()).toBe(false);
    expect(view.get('[data-testid="context-usage-window"]').text()).toBe('49,152 / 65,536 tokens');
    expect(view.get('[data-testid="context-usage-percent"]').text()).toBe('75%');
  });

  it('shows only the status for a pending first measurement or unavailable usage', async () => {
    const view = render({ presentation: { status: 'pending', ...identity, previousMeasurement: undefined } });
    expect(view.get('[role="status"]').text()).toBe('Usage updates when this request finishes.');
    expect(view.find('[data-testid="context-usage-window"]').exists()).toBe(false);
    expect(view.find('[data-testid="context-usage-percent"]').exists()).toBe(false);

    await view.setProps({ presentation: { status: 'unavailable', ...identity } });
    expect(view.get('[role="status"]').text()).toBe('Usage is unavailable for this request.');
    expect(view.find('[data-testid="context-usage-window"]').exists()).toBe(false);
  });

  it('shows an empty state for an unmeasured branch', () => {
    const view = render({ presentation: undefined });

    expect(view.get('[role="status"]').text()).toBe('No usage has been recorded for this branch yet.');
    expect(view.find('[data-testid="context-usage-window"]').exists()).toBe(false);
  });

  it('supports Escape and returns focus to the menu trigger', async () => {
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const view = render({ presentation: undefined, restoreFocusTo: opener });
    const close = view.get('[data-testid="context-usage-close"]');
    expect(document.activeElement).toBe(close.element);
    expect(useLayout().activeFocusArea.value).toBe('dialog');
    await close.trigger('keydown', { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(close.element);
    await close.trigger('keydown', { key: 'Escape' });
    expect(view.emitted('close')).toEqual([[]]);
    view.unmount();
    wrapper = undefined;
    expect(document.activeElement).toBe(opener);
  });
});
