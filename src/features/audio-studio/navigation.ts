import { shallowRef } from 'vue';

export type MediaNavigation = {
  path: string,
  title: string,
  sessions: { id: number, name: string }[],
  selected: number,
  create: () => void,
  open: ({ id }: { id: number }) => void,
  remove?: ({ id }: { id: number }) => void,
};

export const mediaNavigation = shallowRef<MediaNavigation>();

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
