import {
  RESOLVED_THEME_ATTRIBUTE_NAME,
  THEME_CONTROL_ATTRIBUTE_NAME,
  type ResolvedTheme,
  type ThemeControl,
} from '@/features/theme/logic/theme';
import type { ThemeMode } from '@/storage/service/theme-mode';

export function resolveTheme({ mode, systemTheme }: {
  mode: ThemeMode,
  systemTheme: ResolvedTheme,
}): ResolvedTheme {
  switch (mode) {
  case 'light':
    return 'light';
  case 'dark':
    return 'dark';
  case 'system':
    return systemTheme;
  default: {
    const _ex: never = mode;
    return _ex;
  }
  }
}

export function readSystemTheme({ mediaQueryList }: {
  mediaQueryList: Pick<MediaQueryList, 'matches'>,
}): ResolvedTheme {
  return mediaQueryList.matches ? 'dark' : 'light';
}

export function applyResolvedTheme({ document, resolvedTheme, control }: {
  document: Pick<Document, 'documentElement'>,
  resolvedTheme: ResolvedTheme,
  control: ThemeControl,
}): void {
  const rootElement = document.documentElement;
  switch (resolvedTheme) {
  case 'dark':
    rootElement.classList.add('dark');
    break;
  case 'light':
    rootElement.classList.remove('dark');
    break;
  default: {
    const _ex: never = resolvedTheme;
    return _ex;
  }
  }

  rootElement.style.colorScheme = resolvedTheme;
  rootElement.setAttribute(RESOLVED_THEME_ATTRIBUTE_NAME, resolvedTheme);
  rootElement.setAttribute(THEME_CONTROL_ATTRIBUTE_NAME, control);
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
