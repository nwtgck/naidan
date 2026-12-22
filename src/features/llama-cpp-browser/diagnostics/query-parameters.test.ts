// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { parseQuery, stringifyQuery } from 'vue-router';
import { conflictingSwaCacheSettings, diagnosticsQueryParameters, parseDiagnosticsQuery, serializeDiagnosticsQuery, isDiagnosticsEditValid, type DiagnosticsQueryConfig } from './query-parameters';

describe('disposable diagnostics URL configuration', () => {
  it('ignores unknown, obsolete, version and inherited parameters independently', () => {
    const query = { obsolete: 'x', v: '999', repeats: '3', mode: 'both' };
    Object.setPrototypeOf(query, { 'all-models': null, notes: 'inherited' });
    expect(parseDiagnosticsQuery({ query })).toEqual({ repeats: 3, mode: 'both' });
  });

  it('keeps all-models as a bare presence flag, overriding the explicit list', () => {
    expect(parseDiagnosticsQuery({ query: parseQuery('all-models&model=a&model=b') })).toEqual({ allModels: true });
    expect(stringifyQuery(serializeDiagnosticsQuery({ config: { allModels: true, modelIds: ['a'], mode: 'both', placement: true } }))).toBe('all-models&mode=both&placement=1');
  });

  it.each(['all-models=', 'all-models=0', 'all-models=1', 'all-models&all-models'])('ignores invalid presence flags: %s', value => {
    expect(parseDiagnosticsQuery({ query: parseQuery(`${value}&model=a`) })).toEqual({ modelIds: ['a'] });
  });

  it('accepts many exact IDs, preserves order and deduplicates without trimming or splitting', () => {
    const ids = [' user/x ', '日本語/a&b+c,#?', 'a,b', ...Array.from({ length: 50 }, (_, i) => `user/${i}`)];
    const config = parseDiagnosticsQuery({ query: parseQuery(stringifyQuery(serializeDiagnosticsQuery({ config: { modelIds: [...ids, ids[0]!] } }))) });
    expect(config.modelIds).toEqual(ids);
  });

  it('distinguishes unspecified, empty selection, empty string and bare model keys', () => {
    expect(parseDiagnosticsQuery({ query: {} })).toEqual({});
    expect(parseDiagnosticsQuery({ query: parseQuery('model') })).toEqual({});
    expect(parseDiagnosticsQuery({ query: parseQuery('model=') })).toEqual({ modelIds: [] });
    expect(parseDiagnosticsQuery({ query: parseQuery('model=&model=a&model') })).toEqual({ modelIds: ['a'] });
    expect(stringifyQuery(serializeDiagnosticsQuery({ config: { modelIds: [] } }))).toBe('model=');
  });

  it.each(['', 'NaN', 'Infinity', '-1', '0', '6', '1e0', '1.0', '01', ' 1', '9007199254740992'])('ignores invalid repeats without rejecting other fields: %s', raw => {
    expect(parseDiagnosticsQuery({ query: { repeats: raw, mode: 'both' } })).toEqual({ mode: 'both' });
  });

  it('rejects duplicated scalars, empty choices and invalid flags independently', () => {
    expect(parseDiagnosticsQuery({ query: { mode: ['both', 'standard'], worker: ['dedicated', 'shared'], text: ['0', '1'], image: '', repeats: ['3'], placement: 'true', profile: 'webgpu-wasm64-jspi-gpu-profile' } })).toEqual({});
  });

  it('decodes independent workload exclusions and ignores the former choice', () => {
    expect(parseDiagnosticsQuery({ query: parseQuery('workload=vision&text=0') })).toEqual({ includeText: false });
    expect(parseDiagnosticsQuery({ query: parseQuery('workload=text&image=0') })).toEqual({ includeImages: false });
    expect(stringifyQuery(serializeDiagnosticsQuery({ config: { includeText: false, includeImages: false } }))).toBe('text=0&image=0');
  });

  it('round trips every registered field and respects the optional runtime defaults', () => {
    const config = {
      modelIds: ['a'],
      modelFilter: 'qwen',
      includeText: false,
      includeImages: true,
      mode: 'standard' as const,
      workerMode: 'shared' as const,
      repeats: 5,
      maxTokens: 512,
      timeoutMinutes: 60,
      longContext: '16k' as const,
      placement: false,
      q2Placement: 'ab' as const,
      swaCache: 'ab' as const,
      qwen4Comparison: 'ba' as const,
      memoryPolicyVariants: ['global', 'balanced', 'speed-priority'],
      profile: 'cpu-wasm32' as const,
      contextTokens: 1048576,
      visionBf16Storage: 'retain-checked' as const,
      notes: `\
line 1
日本語`,
    } satisfies DiagnosticsQueryConfig;
    expect(Object.keys(diagnosticsQueryParameters)).toHaveLength(Object.keys(config).length + 2);
    expect(parseDiagnosticsQuery({ query: parseQuery(stringifyQuery(serializeDiagnosticsQuery({ config }))) })).toEqual(config);
    expect(parseDiagnosticsQuery({ query: { contextTokens: '511', visionBf16Storage: 'old' } })).toEqual({});
  });

  it('accepts a single long-context setting without changing the image default', () => {
    expect(parseDiagnosticsQuery({ query: parseQuery('longContext=16k&model=a&model=b') }))
      .toEqual({ longContext: '16k', modelIds: ['a', 'b'] });
    for (const query of ['longContext', 'longContext=16384', 'longContext=16K', 'longContext=16k&longContext=16k']) {
      expect(parseDiagnosticsQuery({ query: parseQuery(query) })).toEqual({});
    }
  });

  it('accepts several distinct memory policies in display order', () => {
    const query = parseQuery('memoryPolicy=speed-priority&memoryPolicy=unknown&memoryPolicy=global&memoryPolicy=global');
    expect(parseDiagnosticsQuery({ query })).toEqual({ memoryPolicyVariants: ['global', 'speed-priority'] });
    expect(parseDiagnosticsQuery({ query: parseQuery('memoryPolicy=unknown') })).toEqual({});
  });

  it.each(['q2Placement', 'swaCache'] as const)('accepts only one explicit A/B value for %s', key => {
    expect(parseDiagnosticsQuery({ query: parseQuery(`${key}=ab`) })).toEqual({ [key]: 'ab' });
    for (const query of ['', key, `${key}=on`, `${key}=AB`, `${key}=ab&${key}=ab`]) {
      expect(parseDiagnosticsQuery({ query: parseQuery(query) })).toEqual({});
    }
  });

  it('keeps unique Qwen4 choices in request order and gives them priority over a comparison shortcut', () => {
    const query = parseQuery('qwen4Comparison=ba&qwen4Optimization=disabled&qwen4Optimization=x&qwen4Optimization=global&qwen4Optimization=disabled');
    const config = parseDiagnosticsQuery({ query });
    expect(config).toEqual({ qwen4OptimizationVariants: ['disabled', 'global'] });
    expect(serializeDiagnosticsQuery({ config })).toEqual({ qwen4Optimization: ['disabled', 'global'] });
    expect(parseDiagnosticsQuery({ query: parseQuery('qwen4Optimization=x') })).toEqual({});
  });

  it('accepts either order for the Qwen4 comparison', () => {
    expect(parseDiagnosticsQuery({ query: parseQuery('qwen4Comparison=ab') })).toEqual({ qwen4Comparison: 'ab' });
    expect(parseDiagnosticsQuery({ query: parseQuery('qwen4Comparison=ba') })).toEqual({ qwen4Comparison: 'ba' });
    expect(parseDiagnosticsQuery({ query: parseQuery('qwen4Comparison=ab&qwen4Comparison=ba') })).toEqual({});
  });

  it('preserves conflicting SWA settings in the URL and detects them together', () => {
    const query = parseQuery('swaCache=ab&q2Placement=ab&text=0&image=1&mode=both&placement=1&profile=cpu-wasm32');
    const config = parseDiagnosticsQuery({ query });
    expect(serializeDiagnosticsQuery({ config })).toEqual(query);
    expect(conflictingSwaCacheSettings({ config })).toEqual(['q2Placement', 'text', 'image', 'mode', 'placement', 'profile']);
  });

  it.each(['swaCache=ab', 'swaCache=ab&text=1&image=0&mode=standard&placement=0&profile=auto', 'swaCache=ab&profile=webgpu-wasm64-jspi',
    'q2Placement=ab&image=1&mode=both&placement=1&profile=cpu-wasm32'])('accepts compatible or implicit SWA settings and keeps Q2 behavior for %s', query => {
    expect(conflictingSwaCacheSettings({ config: parseDiagnosticsQuery({ query: parseQuery(query) }) })).toEqual([]);
  });

  it('keeps text within its limits and never writes invalid local numeric edits', () => {
    expect(parseDiagnosticsQuery({ query: { notes: 'x'.repeat(10001), modelFilter: 'x'.repeat(201) } })).toEqual({});
    expect(isDiagnosticsEditValid({ patch: { repeats: NaN } })).toBe(false);
    expect(isDiagnosticsEditValid({ patch: { repeats: undefined } })).toBe(true);
    expect(isDiagnosticsEditValid({ patch: { contextTokens: 4096, modelIds: [] } })).toBe(true);
  });
});
