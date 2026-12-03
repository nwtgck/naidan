import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '@/01-models/types';
import { SettingsDtoSchema } from '@/00-format/00-dto/dto';
import { settingsToDomain, settingsToDto } from './mappers';

describe('debug panel tab persistence', () => {
  it.each(['system_events', 'llama_cpp_browser', 'engine_resources', undefined] as const)('round-trips the selected tab: %s', debugPanelTab => {
    const settings: Settings = {
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'llama_cpp_browser' },
      storageType: 'local',
      experimental: { debugPanelTab, locale: 'ja' },
    };
    const dto = settingsToDto({ domain: settings });
    const persisted = JSON.parse(JSON.stringify(dto));
    expect(persisted.experimental.debugPanelTab).toBe(debugPanelTab);
    const restored = settingsToDomain({ dto: SettingsDtoSchema.parse(persisted) });
    expect(restored.experimental?.debugPanelTab).toBe(debugPanelTab);
    expect(restored.experimental?.locale).toBe('ja');
  });
});
