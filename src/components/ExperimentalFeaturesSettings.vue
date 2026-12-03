<script setup lang="ts">
import NaidanRpcFeatureRow from '@/features/naidan-rpc-integration/components/NaidanRpcFeatureRow.vue';
import { computed, reactive } from 'vue';
import { AlertTriangleIcon, FlaskConicalIcon, FolderIcon, GaugeIcon, ListRestartIcon, TerminalIcon } from 'lucide-vue-next';
import { useConfirm } from '@/composables/useConfirm';
import { useVolumeSettings } from '@/composables/useVolumeSettings';
import { useWeshToolSettings } from '@/composables/useWeshToolSettings';
import { useSettings } from '@/composables/useSettings';
import { useGenerationSpeedSettings } from '@/composables/useGenerationSpeedSettings';
import { useLauncherSettings } from '@/composables/useLauncherSettings';
import {
  FAKE_LM_ENDPOINT_URL,
  useFakeLmDebugMode,
  type FakeLmDebugModeStatus,
} from '@/features/fake-lm';
import ExperimentalFeatureRow from './ExperimentalFeatureRow.vue';
import SettingsChoiceControl from './SettingsChoiceControl.vue';
import GenerationSpeedServerSettings from './GenerationSpeedServerSettings.vue';
import BrowserInferenceWorkerSettings from './BrowserInferenceWorkerSettings.vue';
import { lazyStrings, ensureStrings } from '@/strings';

const { isEnabled: isVolumeEnabled, setEnabled: setVolumeEnabled } = useVolumeSettings();
const { isEnabled: isWeshToolEnabled, setEnabled: setWeshToolEnabled } = useWeshToolSettings();
const { showConfirm } = useConfirm();
const { settings, setFakeLmDebugModeStatus, captureExperimentalStorage, updateExperimentalForStorage } = useSettings();
const { status: generationSpeedStatus, inlineStats: generationSpeedInlineStats, saving: generationSpeedSaving, update: updateGenerationSpeedSettings } = useGenerationSpeedSettings();
const { unimplementedLauncherEntries, saving: launcherSettingsSaving, update: updateLauncherSettings } = useLauncherSettings();
const { fakeLmDebugModeAvailability } = useFakeLmDebugMode();
const pendingFeatureToggles = reactive(new Set<'volume' | 'weshTool'>());

const sidebarSendMessageReorder = computed(() => settings.value.experimental?.sidebarSendMessageReorder ?? 'disabled');
const toolConfigPersistence = computed(() => settings.value.experimental?.toolConfigPersistence ?? 'enabled');
const fakeLmDebugModeStatus = computed<FakeLmDebugModeStatus>(() => settings.value.experimental?.fakeLm ?? 'disabled');
const fakeLmToggleAvailability = computed(() => {
  switch (fakeLmDebugModeAvailability.value) {
  case 'available':
    return 'available';
  case 'unavailable_in_standalone':
    return 'unavailable';
  default: {
    const _ex: never = fakeLmDebugModeAvailability.value;
    throw new Error(`Unhandled fake LM debug mode availability: ${_ex}`);
  }
  }
});
const fakeLmDebugModeDetails = computed(() => {
  switch (fakeLmDebugModeAvailability.value) {
  case 'available':
    return lazyStrings.FeatureFlagsSettings__use_fake_lm_endpoint({ endpointUrl: FAKE_LM_ENDPOINT_URL });
  case 'unavailable_in_standalone':
    return lazyStrings.FeatureFlagsSettings__hosted_build_only();
  default: {
    const _ex: never = fakeLmDebugModeAvailability.value;
    throw new Error(`Unhandled fake LM debug mode availability: ${_ex}`);
  }
  }
});


type FeatureRowCopy = {
  readonly title: string,
  readonly summary: string,
  readonly details: string,
  readonly toggleLabel: string,
};

function resolveFeatureRowCopy({
  title,
  summary,
  details,
  toggleLabel,
}: {
  readonly title: string | undefined,
  readonly summary: string | undefined,
  readonly details: string | undefined,
  readonly toggleLabel: string | undefined,
}): FeatureRowCopy | undefined {
  if (
    title === undefined ||
    summary === undefined ||
    details === undefined ||
    toggleLabel === undefined
  ) {
    return undefined;
  }
  return { title, summary, details, toggleLabel };
}

function resolveDetailsAndToggleLabel({
  details,
  toggleLabel,
}: {
  readonly details: string | undefined,
  readonly toggleLabel: string | undefined,
}): Pick<FeatureRowCopy, 'details' | 'toggleLabel'> | undefined {
  if (details === undefined || toggleLabel === undefined) {
    return undefined;
  }
  return { details, toggleLabel };
}

function sidebarSendMessageReorderCopy(): Pick<FeatureRowCopy, 'details' | 'toggleLabel'> | undefined {
  switch (sidebarSendMessageReorder.value) {
  case 'disabled':
    return resolveDetailsAndToggleLabel({
      details: lazyStrings.FeatureFlagsSettings__move_chat_disabled_details(),
      toggleLabel: lazyStrings.FeatureFlagsSettings__enable_move_chat_on_send(),
    });
  case 'move_sent_chat':
    return resolveDetailsAndToggleLabel({
      details: lazyStrings.FeatureFlagsSettings__move_chat_enabled_details(),
      toggleLabel: lazyStrings.FeatureFlagsSettings__disable_move_chat_on_send(),
    });
  default: {
    const _ex: never = sidebarSendMessageReorder.value;
    throw new Error(`Unhandled sidebar send reorder setting: ${_ex}`);
  }
  }
}

function toolConfigPersistenceCopy(): Pick<FeatureRowCopy, 'details' | 'toggleLabel'> | undefined {
  switch (toolConfigPersistence.value) {
  case 'disabled':
    return resolveDetailsAndToggleLabel({
      details: lazyStrings.FeatureFlagsSettings__tool_persistence_disabled_details(),
      toggleLabel: lazyStrings.FeatureFlagsSettings__enable_tool_config_persistence(),
    });
  case 'enabled':
    return resolveDetailsAndToggleLabel({
      details: lazyStrings.FeatureFlagsSettings__tool_persistence_enabled_details(),
      toggleLabel: lazyStrings.FeatureFlagsSettings__disable_tool_config_persistence(),
    });
  default: {
    const _ex: never = toolConfigPersistence.value;
    throw new Error(`Unhandled tool config persistence setting: ${_ex}`);
  }
  }
}

function fakeLmToggleLabel(): string | undefined {
  switch (fakeLmDebugModeStatus.value) {
  case 'disabled':
    return lazyStrings.FeatureFlagsSettings__enable_fake_lm();
  case 'enabled':
    return lazyStrings.FeatureFlagsSettings__disable_fake_lm();
  default: {
    const _ex: never = fakeLmDebugModeStatus.value;
    throw new Error(`Unhandled fake LM debug mode status: ${_ex}`);
  }
  }
}

const volumeFeatureCopy = computed(() => resolveFeatureRowCopy({
  title: lazyStrings.FeatureFlagsSettings__folders(),
  summary: lazyStrings.FeatureFlagsSettings__shows_folders_tab(),
  details: isVolumeEnabled.value
    ? lazyStrings.FeatureFlagsSettings__folders_enabled_details()
    : lazyStrings.FeatureFlagsSettings__folders_disabled_details(),
  toggleLabel: isVolumeEnabled.value
    ? lazyStrings.FeatureFlagsSettings__disable_folders()
    : lazyStrings.FeatureFlagsSettings__enable_folders(),
}));

const weshToolFeatureCopy = computed(() => resolveFeatureRowCopy({
  title: lazyStrings.FeatureFlagsSettings__shell_in_browser(),
  summary: lazyStrings.FeatureFlagsSettings__shows_shell_in_chat_tools(),
  details: isWeshToolEnabled.value
    ? lazyStrings.FeatureFlagsSettings__shell_enabled_details()
    : lazyStrings.FeatureFlagsSettings__shell_disabled_details(),
  toggleLabel: isWeshToolEnabled.value
    ? lazyStrings.FeatureFlagsSettings__disable_shell()
    : lazyStrings.FeatureFlagsSettings__enable_shell(),
}));

const sidebarSendMessageReorderFeatureCopy = computed(() => {
  const copy = sidebarSendMessageReorderCopy();
  return resolveFeatureRowCopy({
    title: lazyStrings.FeatureFlagsSettings__move_chat_on_send(),
    summary: lazyStrings.FeatureFlagsSettings__moves_active_chat_after_send(),
    details: copy?.details,
    toggleLabel: copy?.toggleLabel,
  });
});

const toolConfigPersistenceFeatureCopy = computed(() => {
  const copy = toolConfigPersistenceCopy();
  return resolveFeatureRowCopy({
    title: lazyStrings.FeatureFlagsSettings__tool_config_persistence(),
    summary: lazyStrings.FeatureFlagsSettings__saves_tool_settings(),
    details: copy?.details,
    toggleLabel: copy?.toggleLabel,
  });
});

const fakeLmFeatureCopy = computed(() => resolveFeatureRowCopy({
  title: lazyStrings.FeatureFlagsSettings__fake_lm_debug_mode(),
  summary: lazyStrings.FeatureFlagsSettings__uses_bundled_fake_lm(),
  details: fakeLmDebugModeDetails.value,
  toggleLabel: fakeLmToggleLabel(),
}));

const generationSpeedFeatureCopy = computed(() => resolveFeatureRowCopy({
  title: lazyStrings.FeatureFlagsSettings__generation_speed(),
  summary: lazyStrings.FeatureFlagsSettings__shows_generation_speed_in_chat(),
  details: lazyStrings.FeatureFlagsSettings__view_token_counts_and_measurement_intervals(),
  toggleLabel: lazyStrings.GenerationSpeed__show_generation_speed(),
}));


async function handleFeatureToggle({ feature, enabled, setEnabled }: {
  feature: 'volume' | 'weshTool',
  enabled: boolean,
  setEnabled: typeof setVolumeEnabled,
}) {
  if (pendingFeatureToggles.has(feature)) {
    return;
  }
  const isCurrent = captureExperimentalStorage();
  pendingFeatureToggles.add(feature);
  try {
    if (enabled) {
      const confirmed = await showConfirm({
        title: await ensureStrings.FeatureFlagsSettings__enable_experimental_feature(),
        message: await ensureStrings.FeatureFlagsSettings__experimental_feature_warning(),
        confirmButtonText: await ensureStrings.FeatureFlagsSettings__enable(),
        cancelButtonText: await ensureStrings.FeatureFlagsSettings__cancel(),
      });
      if (!confirmed) {
        return;
      }
    }
    await setEnabled({ enabled, isCurrent });
  } finally {
    pendingFeatureToggles.delete(feature);
  }
}

async function handleToolConfigPersistenceToggle() {
  const next = (() => {
    switch (toolConfigPersistence.value) {
    case 'disabled':
      return 'enabled';
    case 'enabled':
      return 'disabled';
    default: {
      const _ex: never = toolConfigPersistence.value;
      throw new Error(`Unhandled tool config persistence setting: ${_ex}`);
    }
    }
  })();
  await updateExperimentalForStorage({
    isCurrent: captureExperimentalStorage(),
    updater: ({ experimental }) => ({ ...experimental, toolConfigPersistence: next }),
  });
}

async function handleSidebarSendMessageReorderToggle() {
  const next = (() => {
    switch (sidebarSendMessageReorder.value) {
    case 'disabled':
      return 'move_sent_chat';
    case 'move_sent_chat':
      return 'disabled';
    default: {
      const _ex: never = sidebarSendMessageReorder.value;
      throw new Error(`Unhandled sidebar send reorder setting: ${_ex}`);
    }
    }
  })();
  await updateExperimentalForStorage({
    isCurrent: captureExperimentalStorage(),
    updater: ({ experimental }) => ({ ...experimental, sidebarSendMessageReorder: next }),
  });
}

async function handleFakeLmDebugModeToggle() {
  switch (fakeLmToggleAvailability.value) {
  case 'available':
    break;
  case 'unavailable':
    return;
  default: {
    const _ex: never = fakeLmToggleAvailability.value;
    throw new Error(`Unhandled fake LM toggle availability: ${_ex}`);
  }
  }

  const next = (() => {
    switch (fakeLmDebugModeStatus.value) {
    case 'disabled':
      return 'enabled';
    case 'enabled':
      return 'disabled';
    default: {
      const _ex: never = fakeLmDebugModeStatus.value;
      throw new Error(`Unhandled fake LM debug mode status: ${_ex}`);
    }
    }
  })();

  await setFakeLmDebugModeStatus({ status: next });
}

defineExpose({
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      handleFeatureToggle,
      handleToolConfigPersistenceToggle,
      handleSidebarSendMessageReorderToggle,
      handleFakeLmDebugModeToggle,
    },
  }) || {}),
});
</script>

<template>
  <div tw-class="space-y-3" data-testid="feature-flags-settings">
    <div
      tw-class="overflow-hidden rounded-2xl border border-gray-200/80 bg-white/60 shadow-sm divide-y divide-gray-200/80 dark:border-gray-800 dark:bg-gray-900/30 dark:divide-gray-800"
      data-testid="experimental-feature-list"
    >
      <ExperimentalFeatureRow
        v-if="volumeFeatureCopy"
        id="feature-volume"
        :title="volumeFeatureCopy.title"
        :summary="volumeFeatureCopy.summary"
        :details="volumeFeatureCopy.details"
        :status="isVolumeEnabled ? 'enabled' : 'disabled'"
        :toggle-availability="pendingFeatureToggles.has('volume') ? 'unavailable' : 'available'"
        :toggle-label="volumeFeatureCopy.toggleLabel"
        toggle-test-id="volume-setting-toggle"
        @toggle="handleFeatureToggle({ feature: 'volume', enabled: !isVolumeEnabled, setEnabled: setVolumeEnabled })"
      >
        <template #icon>
          <FolderIcon tw-class="h-4 w-4" />
        </template>
      </ExperimentalFeatureRow>

      <ExperimentalFeatureRow
        v-if="weshToolFeatureCopy"
        id="feature-wesh-tool"
        :title="weshToolFeatureCopy.title"
        :summary="weshToolFeatureCopy.summary"
        :details="weshToolFeatureCopy.details"
        :status="isWeshToolEnabled ? 'enabled' : 'disabled'"
        :toggle-availability="pendingFeatureToggles.has('weshTool') ? 'unavailable' : 'available'"
        :toggle-label="weshToolFeatureCopy.toggleLabel"
        toggle-test-id="wesh-tool-setting-toggle"
        @toggle="handleFeatureToggle({ feature: 'weshTool', enabled: !isWeshToolEnabled, setEnabled: setWeshToolEnabled })"
      >
        <template #icon>
          <TerminalIcon tw-class="h-4 w-4" />
        </template>
      </ExperimentalFeatureRow>

      <ExperimentalFeatureRow
        v-if="sidebarSendMessageReorderFeatureCopy"
        id="feature-sidebar-send-reorder"
        :title="sidebarSendMessageReorderFeatureCopy.title"
        :summary="sidebarSendMessageReorderFeatureCopy.summary"
        :details="sidebarSendMessageReorderFeatureCopy.details"
        :status="sidebarSendMessageReorder === 'move_sent_chat' ? 'enabled' : 'disabled'"
        toggle-availability="available"
        :toggle-label="sidebarSendMessageReorderFeatureCopy.toggleLabel"
        toggle-test-id="feature-sidebar-send-reorder-toggle"
        @toggle="handleSidebarSendMessageReorderToggle"
      >
        <template #icon>
          <ListRestartIcon tw-class="h-4 w-4" />
        </template>
      </ExperimentalFeatureRow>

      <ExperimentalFeatureRow
        v-if="toolConfigPersistenceFeatureCopy"
        id="feature-tool-config-persistence"
        :title="toolConfigPersistenceFeatureCopy.title"
        :summary="toolConfigPersistenceFeatureCopy.summary"
        :details="toolConfigPersistenceFeatureCopy.details"
        :status="toolConfigPersistence === 'enabled' ? 'enabled' : 'disabled'"
        toggle-availability="available"
        :toggle-label="toolConfigPersistenceFeatureCopy.toggleLabel"
        toggle-test-id="feature-tool-config-persistence-toggle"
        @toggle="handleToolConfigPersistenceToggle"
      >
        <template #icon>
          <FlaskConicalIcon tw-class="h-4 w-4" />
        </template>
      </ExperimentalFeatureRow>

      <ExperimentalFeatureRow
        v-if="fakeLmFeatureCopy"
        id="feature-fake-lm"
        :title="fakeLmFeatureCopy.title"
        :summary="fakeLmFeatureCopy.summary"
        :details="fakeLmFeatureCopy.details"
        :status="fakeLmDebugModeStatus"
        :toggle-availability="fakeLmToggleAvailability"
        :toggle-label="fakeLmFeatureCopy.toggleLabel"
        toggle-test-id="feature-fake-lm-toggle"
        @toggle="handleFakeLmDebugModeToggle"
      >
        <template #icon>
          <FlaskConicalIcon tw-class="h-4 w-4" />
        </template>
      </ExperimentalFeatureRow>
      <div v-if="generationSpeedFeatureCopy">
        <ExperimentalFeatureRow
          id="feature-generation-speed"
          :title="generationSpeedFeatureCopy.title"
          :summary="generationSpeedFeatureCopy.summary"
          :details="generationSpeedFeatureCopy.details"
          :status="generationSpeedStatus"
          :toggle-availability="generationSpeedSaving ? 'unavailable' : 'available'"
          :toggle-label="generationSpeedFeatureCopy.toggleLabel"
          toggle-test-id="feature-generation-speed-toggle"
          @toggle="updateGenerationSpeedSettings({ patch: { status: generationSpeedStatus === 'enabled' ? 'disabled' : 'enabled' } })"
        >
          <template #icon><GaugeIcon tw-class="h-4 w-4" /></template>
        </ExperimentalFeatureRow>
        <label tw-class="flex cursor-pointer items-center justify-between gap-4 border-t border-gray-100 px-4 py-3 text-xs text-gray-600 dark:border-gray-800 dark:text-gray-400 sm:px-5">
          <span tw-class="ml-12">{{ lazyStrings.GenerationSpeed__always_show_token_count_and_interval() }}</span>
          <SettingsChoiceControl presentation="switch" tone="amber"><input type="checkbox" :checked="generationSpeedInlineStats === 'always'" :disabled="generationSpeedSaving" data-testid="feature-generation-speed-always-show-toggle" @change="updateGenerationSpeedSettings({ patch: { inlineStats: ($event.target as HTMLInputElement).checked ? 'always' : 'on_demand' } })" /></SettingsChoiceControl>
        </label>
        <div tw-class="border-t border-gray-100 px-4 py-3 dark:border-gray-800 sm:px-5">
          <GenerationSpeedServerSettings presentation="settings" tw-class="sm:ml-12" />
        </div>
      </div>
      <BrowserInferenceWorkerSettings />
      <NaidanRpcFeatureRow />
      <label data-testid="launcher-unimplemented-entries-row" tw-class="flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
        <span tw-class="space-y-1">
          <span tw-class="block text-sm font-semibold text-gray-900 dark:text-gray-300">{{ lazyStrings.LauncherSettings__show_unimplemented_launcher_entries() }}</span>
          <span tw-class="block text-xs leading-relaxed text-gray-600 dark:text-gray-400">{{ lazyStrings.LauncherSettings__only_changes_visibility_on_home_and_in_the_launcher() }}</span>
        </span>
        <SettingsChoiceControl presentation="switch" tone="amber"><input type="checkbox" :checked="unimplementedLauncherEntries === 'show'" :disabled="launcherSettingsSaving" data-testid="launcher-unimplemented-entries-toggle" @change="updateLauncherSettings({ visibility: ($event.target as HTMLInputElement).checked ? 'show' : 'hide' })" /></SettingsChoiceControl>
      </label>
    </div>

    <div
      tw-class="rounded-xl border border-gray-200/80 bg-gray-50/70 px-4 py-2.5 dark:border-gray-800 dark:bg-gray-900/30"
      data-testid="experimental-feature-warning"
    >
      <div tw-class="flex items-start gap-2.5">
        <AlertTriangleIcon tw-class="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
        <p tw-class="text-xs leading-relaxed text-gray-600 dark:text-gray-400">
          {{ lazyStrings.FeatureFlagsSettings__features_may_change() }}
        </p>
      </div>
    </div>
  </div>
</template>
