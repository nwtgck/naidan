// Keep work and synchronous dependencies before the first render small.
// Wire startup here; place feature-specific UI and behavior in MainApp or AppAuxiliaryUi.
import { createApp, shallowRef } from 'vue';
import './style.css';
import App from './App.vue';
import { createRouter } from 'vue-router';
import { createAppHistory } from '@/logic/startup/app-history';
import { startPWAUpdateReloads } from '@/logic/pwa/update-reloads';
import { routes } from 'vue-router/auto-routes';
import { useSettings } from './composables/useSettings';
import { initializeThemeController } from './features/theme/composables/useTheme';
import type { StartupState } from './logic/startup/types';
import { scheduleStandaloneWorkerBootstrapWarmup } from 'virtual:naidan-standalone-worker-runtime';
import { scheduleAppBootstrap } from './logic/startup/app-bootstrap';
import {
  recordAppStartupFailure,
  reportAppStartupFailure,
} from './logic/startup/app-startup-failure';
import { startApp } from './logic/startup/app-startup';
import { createInitialNavigationGate } from './logic/startup/initial-navigation-gate';
import {
  debugRecordFileProtocolStandaloneStartupCheckpoint,
} from './features/file-protocol-standalone/debug/startup';

async function bootstrapApp(): Promise<void> {
  debugRecordFileProtocolStandaloneStartupCheckpoint({
    checkpoint: 'bootstrapping',
    details: undefined,
  });

  const appElement = document.querySelector('#app');
  if (appElement === null) {
    throw new Error('The #app mount element is missing.');
  }

  // The document bootstrap has already painted the saved theme. Initialize the
  // single reactive owner before mounting so onboarding never falls back to a
  // different theme while the normal app remains deferred.
  initializeThemeController({ window, document });

  const startupState = shallowRef<StartupState>({
    kind: 'initializing-foundation',
  });
  const router = createRouter({
    history: createAppHistory(),
    routes,
  });
  const navigationGate = createInitialNavigationGate({ router });
  const app = createApp(App, {
    startupState,
  });

  // Keep this assignment visible: it reports unhandled Vue rendering and
  // lifecycle errors in both hosted and standalone builds.
  app.config.errorHandler = (error, instance, info) => {
    console.error('Vue Error:', error);
    console.error('Vue Instance:', instance);
    console.error('Error Info:', info);
  };

  app.use(router);

  debugRecordFileProtocolStandaloneStartupCheckpoint({
    checkpoint: 'mounting-vue',
    details: undefined,
  });
  app.mount(appElement);
  startPWAUpdateReloads();
  debugRecordFileProtocolStandaloneStartupCheckpoint({
    checkpoint: 'app-mounted',
    details: undefined,
  });

  try {
    await startApp({
      startupState,
      settingsStore: useSettings(),
      router,
      navigationGate,
      window,
    });
  } catch (error) {
    recordAppStartupFailure({ error });
    const state = startupState.value;
    switch (state.kind) {
    case 'initializing-foundation':
      startupState.value = {
        kind: 'foundation-failed',
        error,
      };
      break;
    case 'starting-main':
    case 'rendering-main':
    case 'ready':
      startupState.value = {
        kind: 'main-failed',
        error,
      };
      break;
    case 'foundation-failed':
    case 'main-failed':
      break;
    default: {
      const _ex: never = state;
      throw new Error(`Unhandled startup state: ${JSON.stringify(_ex)}`);
    }
    }
    return;
  }

  if (__BUILD_MODE_IS_STANDALONE__) {
    scheduleStandaloneWorkerBootstrapWarmup();
  }
}

debugRecordFileProtocolStandaloneStartupCheckpoint({
  checkpoint: 'entry-evaluated',
  details: undefined,
});
scheduleAppBootstrap({
  document,
  bootstrap: bootstrapApp,
  onWaitingForDom: () => {
    debugRecordFileProtocolStandaloneStartupCheckpoint({
      checkpoint: 'waiting-dom',
      details: undefined,
    });
  },
  onFailure: ({ error }) => {
    reportAppStartupFailure({ document, error });
  },
});

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
