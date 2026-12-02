import { expect, it } from 'vitest';
import { stableDiffusionCppBrowserResources } from './engine-standalone';

it('reports standalone image inference resources as unavailable', async () => {
  expect(stableDiffusionCppBrowserResources.getStatus()).toBe('unavailable');
  await expect(stableDiffusionCppBrowserResources.release()).resolves.toBe('idle');
});
