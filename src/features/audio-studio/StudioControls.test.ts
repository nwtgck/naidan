import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { AudioLinesIcon } from 'lucide-vue-next';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import StudioLayout from './StudioLayout.vue';
import StudioRunButton from './StudioRunButton.vue';
import StudioSelect from './StudioSelect.vue';

enableAutoUnmount(afterEach);

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

it('edits the session name without committing unfinished IME text, cancellation or a blank name', async () => {
  const view = mount(StudioLayout, { props: { name: 'First', title: 'Narration', icon: AudioLinesIcon } });
  const startEditing = async () => {
    await view.get('[data-testid="studio-rename-session"]').trigger('click');
    return view.get<HTMLInputElement>('[data-testid="studio-session-name"]');
  };
  const editor = await startEditing();
  await editor.setValue('draft');
  await editor.trigger('keydown', { key: 'Enter', isComposing: true });
  expect(view.find('[data-testid="studio-session-name"]').exists()).toBe(true);
  await editor.trigger('keydown', { key: 'Escape' });
  const blank = await startEditing();
  await blank.setValue(' ');
  await blank.trigger('blur');
  expect(view.emitted('update:name')).toBeUndefined();
  const next = await startEditing();
  await next.setValue('  Renamed session  ');
  await next.trigger('keydown', { key: 'Enter' });
  expect(view.emitted('update:name')).toEqual([['Renamed session']]);
});

it('keeps the value stable across display labels and emits the selected raw option', async () => {
  const view = mount(StudioSelect, {
    attachTo: document.body,
    props: { modelValue: 'auto', label: 'Language', options: ['auto', 'en', 'custom'], labels: { auto: 'Automatic', en: 'English' } },
  });
  expect(view.get('button').text()).toBe('Automatic');
  await view.get('button').trigger('click');
  expect(document.querySelector('[data-testid="settings-select-option-custom"]')?.textContent).toBe('custom');
  document.querySelector<HTMLButtonElement>('[data-testid="settings-select-option-en"]')?.click();
  expect(view.emitted('update:modelValue')).toEqual([['en']]);
});

it('allows cancellation while busy and only shows a percentage for measurable progress', async () => {
  const view = mount(StudioRunButton, { props: { progress: 0, status: 'Generating' }, slots: { default: 'Generate' } });
  await view.get('[data-testid="studio-start"]').trigger('click');
  expect(view.emitted('start')).toHaveLength(1);
  await view.setProps({ progress: -1, disabled: true });
  expect(view.text()).toContain('Generating');
  expect(view.text()).not.toContain('%');
  await view.get('[data-testid="studio-cancel"]').trigger('click');
  expect(view.emitted('cancel')).toHaveLength(1);
  await view.setProps({ progress: 23 });
  expect(view.text()).toContain('23%');
  await view.setProps({ progress: 0 });
  expect(view.get('[data-testid="studio-start"]').attributes('disabled')).toBeDefined();
});
