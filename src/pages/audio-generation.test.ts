import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import AudioGenerationPage from './audio-generation.vue';

enableAutoUnmount(afterEach);

vi.mock('@/features/audio-studio/Narration.vue', () => ({ default: { template: '<div data-testid="studio-narration" />' } }));
vi.mock('@/features/audio-generation/AudioGenerationView.vue', () => ({ __esModule: true, __isTeleport: false, default: { template: '<div data-testid="llama-generation" />' } }));

it.each(['?engine=llama.cpp', '#audio-generation-models', '#audio-generation-input', '#audio-generation-results'])('preserves llama.cpp links and lets the user switch to speech.cpp from %s', async suffix => {
  await ensureAllStringsForTest({ locale: 'en' });
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/audio-generation', component: AudioGenerationPage }] });
  await router.push('/audio-generation' + suffix);
  const view = mount(AudioGenerationPage, { global: { plugins: [router] } });
  await vi.waitFor(() => expect(view.find('[data-testid="llama-generation"]').exists()).toBe(true));
  expect(view.find('[data-testid="studio-narration"]').exists()).toBe(false);
  await view.get('a[href="/audio-generation"]').trigger('click');
  await vi.waitFor(() => expect(view.find('[data-testid="studio-narration"]').exists()).toBe(true));
  expect(view.find('[data-testid="llama-generation"]').exists()).toBe(false);
});
