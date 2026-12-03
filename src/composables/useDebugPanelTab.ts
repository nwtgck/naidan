import { shallowRef, watch } from 'vue';
import type { Settings } from '@/01-models/types';
import { useSettings } from './useSettings';

type DebugPanelTab = NonNullable<NonNullable<Settings['experimental']>['debugPanelTab']>;
export const debugPanelTabs = ['system_events', 'llama_cpp_browser', 'engine_resources'] as const satisfies readonly DebugPanelTab[];

// Closing the panel unmounts it. Carry pending navigation through the next mount.
const pendingTab = shallowRef<{ tab: DebugPanelTab, isCurrent: (() => boolean) | undefined }>();
let saveTail = Promise.resolve();

export function useDebugPanelTab() {
  const { settings, initialized, captureExperimentalStorage, updateExperimentalForStorage } = useSettings();
  const selectedTab = shallowRef<DebugPanelTab>(debugPanelTabs[0]);
  let isMountedStorageCurrent: (() => boolean) | undefined;

  function saveTab({ tab }: { tab: DebugPanelTab }): void {
    const isCurrent = captureExperimentalStorage();
    const pending = { tab, isCurrent };
    pendingTab.value = pending;
    saveTail = saveTail.then(async () => {
      if (pendingTab.value !== pending) {
        return;
      }
      try {
        await updateExperimentalForStorage({ isCurrent, updater: ({ experimental }) => ({ ...experimental, debugPanelTab: tab }) });
        if (pendingTab.value === pending) {
          pendingTab.value = undefined;
        }
      } catch {
        // Keep the selection for this session if the storage write fails.
      }
    });
  }

  function selectTab({ tab }: { tab: DebugPanelTab }): void {
    if (selectedTab.value === tab) {
      return;
    }
    selectedTab.value = tab;
    if (initialized.value) {
      saveTab({ tab });
    } else {
      pendingTab.value = { tab, isCurrent: undefined };
    }
  }

  watch([initialized, settings], ([ready]) => {
    if (ready && isMountedStorageCurrent?.()) {
      // Other browser tabs update the saved choice for the next panel mount.
      return;
    }
    isMountedStorageCurrent = ready ? captureExperimentalStorage() : undefined;
    const pending = pendingTab.value;
    const saved = settings.value.experimental?.debugPanelTab;
    selectedTab.value = pending && (pending.isCurrent === undefined || pending.isCurrent()) ? pending.tab : saved ?? debugPanelTabs[0];
    if (ready && pending && pending.isCurrent === undefined) {
      saveTab({ tab: pending.tab });
    }
  }, { immediate: true });
  return { selectedTab, selectTab, ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) };
}

export const TEST_ONLY = {
};
