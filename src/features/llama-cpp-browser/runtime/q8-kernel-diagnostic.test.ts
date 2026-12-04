// @vitest-environment node
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { attachCore, createCore, type Core } from './core';
import { createDiagnosticNativeFixture, diagnosticPrefix } from './q8-kernel-diagnostic.test-support';
import { Q8KernelDiagnosticFatalError, type Q8KernelDiagnosticPhase, type Q8KernelDiagnosticVariant } from './q8-kernel-diagnostic';

const revision2Auto = {
  codegen_revision: 2,
  actual_algorithm: 2,
  workgroup_size: 128,
  logical_subgroup_size: 16,
  rows_per_tile: 4,
  outputs_per_workgroup: 32,
  cooperative_subgroup_reduction: 0,
};

describe('optional Q8 native diagnostic adapter', () => {
  let base: Core;

  beforeAll(async () => {
    const baseURL = pathToFileURL(path.resolve('node_modules/llama-cpp-browser-core/runtimes/llama-cpp-browser-core/profiles') + '/');
    base = await createCore({
      profile: 'cpu-wasm32',
      baseURL,
      moduleOptions: {
        wasmBinary: await readFile(new URL('cpu-wasm32/browser/core.wasm', baseURL)),
        print() {},
        printErr() {},
      },
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it('uses the declared protocol and does not probe optional exports during attach or ordinary calls', async () => {
    using fixture = createDiagnosticNativeFixture({ base });
    expect(fixture.schema.baseAbiVersion).toBe(3);
    expect(fixture.probes).toEqual([]);
    expect(typeof await fixture.core.api.ggml_backend_dev_count()).toBe('bigint');
    expect(fixture.probes).toEqual([]);
    expect(fixture.core.q8KernelDiagnosticAvailability()).toBe('available');
    expect(fixture.probes).toHaveLength(2);
    expect(fixture.calls).toEqual([]);
    expect(Object.keys(fixture.core)).not.toContain('withAccess');
  });

  it('returns unavailable only for a completely absent extension', async () => {
    using fixture = createDiagnosticNativeFixture({ base });
    fixture.state.omitted = new Set(['version', 'run_v1']);
    fixture.omitDescriptor();
    expect(fixture.core.q8KernelDiagnosticAvailability()).toBe('unavailable');
    await expect(fixture.core.createQ8KernelDiagnostic()).resolves.toBeUndefined();
    expect(fixture.calls).toEqual([]);
    fixture.state.omitted.delete('run_v1');
    expect(() => fixture.core.q8KernelDiagnosticAvailability()).toThrow('Incomplete');
    fixture.state.omitted.clear();
    fixture.state.overrides.version = 1;
    expect(() => fixture.core.q8KernelDiagnosticAvailability()).toThrow('Incomplete');
  });

  it('rejects changed protocol fields, invalid identifiers and a mismatched compiled target before allocating records', async () => {
    using fixture = createDiagnosticNativeFixture({ base });
    const fields = fixture.schema.records[0]!.fields;
    const name = fields[0]!.name;
    fields[0]!.name = 'tampered';
    await expect(fixture.core.createQ8KernelDiagnostic()).rejects.toThrow('schema entries');
    fields[0]!.name = '日本語';
    await expect(fixture.core.createQ8KernelDiagnostic()).rejects.toThrow();
    fields[0]!.name = name;
    fields.push({ ...fields[0]!, name: 'extra' });
    await expect(fixture.core.createQ8KernelDiagnostic()).rejects.toThrow();
    fields.pop();
    fixture.replaceCompiledHash({ hash: 'f'.repeat(64) });
    expect(() => attachCore({ module: fixture.module, callMode: 'jspi' })).toThrow(/ABI|target|metadata/iu);
    expect(fixture.state.allocationCount).toBe(0);
    expect(() => fixture.core.assertIdle()).not.toThrow();
  });

  it.each([
    { leaf: 'sizeof_record', value: 0 }, { leaf: 'alignof_record', value: 3 }, { leaf: 'offsetof_field', value: 1 },
    { leaf: 'offsetof_field', value: 0 }, { leaf: 'sizeof_field', value: 8 }, { leaf: 'offsetof_field', value: 0xffffffff },
  ])('rejects invalid runtime $leaf layout ($value)', async ({ leaf, value }) => {
    using fixture = createDiagnosticNativeFixture({ base });
    const record = fixture.schema.records[0]!;
    if (leaf === 'sizeof_record') {
      record.size = value;
    } else if (leaf === 'alignof_record') {
      record.alignment = value;
    } else if (leaf === 'sizeof_field') {
      record.fields[0]!.size = value;
    } else {
      record.fields[value === 0 ? 1 : 0]!.offset = value;
    }
    await expect(fixture.core.createQ8KernelDiagnostic()).rejects.toThrow();
    expect(fixture.state.allocationCount).toBe(0);
  });

  it('uses supplied sizes and offsets with arbitrary IDs and declaration order', async () => {
    using fixture = createDiagnosticNativeFixture({ base });
    fixture.state.padding = 16;
    for (const record of fixture.schema.records) {
      record.id += 17;
      record.size += 16;
      for (const field of record.fields) {
        field.id += 17;
        field.offset += 16;
      }
    }
    fixture.schema.records.reverse();
    for (const record of fixture.schema.records) {
      record.fields.reverse();
    }
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    const result = await adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'prepare', repetitions: 0 });
    expect(result).toMatchObject({ status: 'ok', algorithm: 'independent', workgroupSize: 128, rowsPerTile: 2, dispatches: 0 });
    expect(fixture.freed).toHaveLength(2);
  });

  it('uses already-bound target metadata without hashing or fetching a second schema', async () => {
    using fixture = createDiagnosticNativeFixture({ base });
    using digest = vi.spyOn(crypto.subtle, 'digest');
    using fetcher = vi.spyOn(globalThis, 'fetch');
    expect(await fixture.core.createQ8KernelDiagnostic()).toBeDefined();
    expect(digest).not.toHaveBeenCalled();
    expect(fetcher).not.toHaveBeenCalled();
    expect(fixture.calls).toEqual([]);
    expect(() => fixture.core.assertIdle()).not.toThrow();
  });

  it('snapshots target metadata before the dynamic import await and checks idle again afterward', async () => {
    using fixture = createDiagnosticNativeFixture({ base });
    const record = fixture.schema.records[0]!;
    const size = record.size;
    const creating = fixture.core.createQ8KernelDiagnostic();
    record.size = 0;
    expect(await creating).toBeDefined();
    record.size = size;
    const nativeGate = Promise.withResolvers<number>();
    const core = attachCore({
      module: new Proxy(fixture.module, {
        get(target, property) {
          return property === '_ggml_backend_dev_count' ? () => nativeGate.promise : Reflect.get(target, property, target);
        },
      }),
      callMode: 'jspi',
    });
    const second = core.createQ8KernelDiagnostic();
    const pending = core.api.ggml_backend_dev_count();
    await expect(second).rejects.toThrow('Serialize access');
    nativeGate.resolve(0);
    await pending;
  });

  it.each(['prepare', 'execute'] as const)('holds the ordinary gate through %s suspension, validation and cleanup', async phase => {
    using fixture = createDiagnosticNativeFixture({ base });
    const gate = Promise.withResolvers<void>();
    fixture.state.delay = gate.promise;
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    const queries = fixture.metadataCalls.length;
    let cleanupChecks = 0;
    fixture.state.onFree = () => {
      expect(() => fixture.core.assertIdle()).toThrow('Serialize access');
      cleanupChecks++;
    };
    const pending = adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase, repetitions: phase === 'execute' ? 3 : 0 });
    expect(fixture.state.invokeCount).toBe(1);
    expect(fixture.allocations.size).toBe(2);
    expect(() => fixture.core.assertIdle()).toThrow('Serialize access');
    expect(() => fixture.core.q8KernelDiagnosticAvailability()).toThrow('Serialize access');
    expect(() => fixture.core.alloc({ bytes: 4 })).toThrow('Serialize access');
    expect(() => fixture.core.free({ pointer: 1n })).toThrow('Serialize access');
    expect(() => fixture.core.recordSize({ name: 'llama_batch' })).toThrow('Serialize access');
    await expect(fixture.core.api.ggml_backend_dev_count()).rejects.toThrow('Serialize access');
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'prepare', repetitions: 0 })).rejects.toThrow('Serialize access');
    gate.resolve();
    // The invoke can finish in a microtask before report/cleanup has finished.
    await expect(Promise.resolve().then(() => fixture.core.api.ggml_backend_dev_count())).rejects.toThrow('Serialize access');
    const result = await pending;
    expect(result).toMatchObject({
      status: 'ok',
      variant: 'auto',
      phase,
      algorithm: 'independent',
      workgroupSize: 128,
      logicalSubgroupSize: 8,
      rowsPerTile: 2,
      outputsPerWorkgroup: 32,
      shaderSha256: 'ab'.repeat(32),
      dispatches: phase === 'execute' ? 3 : 0,
    });
    expect(result.nativeWallMs).toBeGreaterThanOrEqual(0);
    expect(fixture.metadataCalls).toHaveLength(queries);
    expect(fixture.freed).toHaveLength(2);
    expect(cleanupChecks).toBe(2);
    expect(fixture.allocations.size).toBe(0);
    expect(() => fixture.core.assertIdle()).not.toThrow();
  });

  it('refuses diagnostic setup and execution while an ordinary native call owns the gate', async () => {
    using fixture = createDiagnosticNativeFixture({ base });
    const nativeGate = Promise.withResolvers<number>();
    const core = attachCore({
      module: new Proxy(fixture.module, {
        get(target, property) {
          return property === '_ggml_backend_dev_count' ? () => nativeGate.promise : Reflect.get(target, property, target);
        },
      }),
      callMode: 'jspi',
    });
    const adapter = await core.createQ8KernelDiagnostic();
    const pending = core.api.ggml_backend_dev_count();
    await expect(core.createQ8KernelDiagnostic()).rejects.toThrow('Serialize access');
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'prepare', repetitions: 0 })).rejects.toThrow('Serialize access');
    expect(fixture.state.allocationCount).toBe(0);
    nativeGate.resolve(0);
    await pending;
  });

  it.each(['cooperative-wg256-r4', 'independent-wg128-r4', 'independent-wg128-r1', 'independent-wg128-r2', 'cooperative-wg128-r2'] as const)('marshals %s and reacquires a grown heap after JSPI', async variant => {
    using fixture = createDiagnosticNativeFixture({ base });
    fixture.state.grow = true;
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    const observed: Readonly<Record<string, number>>[] = [];
    fixture.state.onRequest = ({ request }) => observed.push(request);
    const result = await adapter!.run({ backend: 1n, dst: 2n, variant, phase: 'execute', repetitions: 5 });
    expect(result.status).toBe('ok');
    expect(result.dispatches).toBe(5);
    expect(result.shaderSha256).toBe('ab'.repeat(32));
    expect(observed).toMatchObject([{ abi_version: 1, struct_size: 24, phase: 2, repetitions: 5, reserved: 0 }]);
    expect(fixture.freed).toHaveLength(2);
  });

  it.each([1, 2, 3, 4, 5])('preserves known native status %s and its report contract', async status => {
    using fixture = createDiagnosticNativeFixture({ base });
    fixture.state.status = status;
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    const result = await adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'execute', repetitions: 1 });
    expect(result.status).toBe(['ok', 'unavailable', 'bad-request', 'unsupported', 'not-prepared', 'busy'][status]);
    expect(result.shaderSha256).toBeUndefined();
    expect(result.dispatches).toBe(0);
    expect(() => fixture.core.assertIdle()).not.toThrow();
  });

  it.each([4, 8, 16, 32, 64])('keeps revision 1 fixed-width independent SG%s reports unchanged', async subgroup => {
    using fixture = createDiagnosticNativeFixture({ base });
    fixture.state.report = { logical_subgroup_size: subgroup, real_min_subgroup_size: subgroup, real_max_subgroup_size: subgroup, outputs_per_workgroup: 2 * 128 / subgroup };
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    const result = await adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'execute', repetitions: 1 });
    expect(result.codegenRevision).toBe(1);
    expect(result.logicalSubgroupSize).toBe(subgroup);
    expect(fixture.freed).toHaveLength(2);
  });

  it.each([
    { shape: '10240×320', m: 320, workgroup: 32, subgroup: 32, minimum: 32, rows: 4, outputs: 4 },
    { shape: '10240×320', m: 320, workgroup: 16, subgroup: 16, minimum: 16, rows: 4, outputs: 4 },
    { shape: '8192×256', m: 256, workgroup: 32, subgroup: 32, minimum: 32, rows: 4, outputs: 4 },
    { shape: '8192×260', m: 260, workgroup: 32, subgroup: 32, minimum: 32, rows: 4, outputs: 4 },
    { shape: '320×10240', m: 10240, workgroup: 128, subgroup: 32, minimum: 32, rows: 8, outputs: 32 },
    { shape: '320×10240', m: 10240, workgroup: 128, subgroup: 32, minimum: 8, rows: 8, outputs: 32 },
    { shape: '320×10240', m: 10240, workgroup: 128, subgroup: 16, minimum: 8, rows: 8, outputs: 64 },
  ])('accepts revision 1 AUTO $shape with WG$workgroup SG$subgroup, $rows rows and minimum $minimum',
    async ({ m, workgroup, subgroup, minimum, rows, outputs }) => {
      using fixture = createDiagnosticNativeFixture({ base });
      const grid = Math.ceil(m / outputs);
      fixture.state.report = {
        workgroup_size: workgroup,
        logical_subgroup_size: subgroup,
        real_min_subgroup_size: minimum,
        real_max_subgroup_size: subgroup,
        rows_per_tile: rows,
        outputs_per_workgroup: outputs,
        grid_x: grid,
      };
      const adapter = await fixture.core.createQ8KernelDiagnostic();
      for (const operation of [{ phase: 'prepare', repetitions: 0 }, { phase: 'execute', repetitions: 32 }] as const) {
        const result = await adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', ...operation });
        expect(result).toMatchObject({
          codegenRevision: 1,
          workgroupSize: workgroup,
          logicalSubgroupSize: subgroup,
          rowsPerTile: rows,
          outputsPerWorkgroup: outputs,
          grid: { x: grid, y: 1, z: 1 },
          dispatches: operation.repetitions,
        });
      }
      expect(fixture.freed).toHaveLength(4);
      expect(() => fixture.core.assertIdle()).not.toThrow();
    });

  it.each([
    { variant: 'auto', workgroup: 64, minimum: 32, rows: 4, outputs: 8 },
    { variant: 'auto', workgroup: 32, minimum: 8, rows: 4, outputs: 4 },
    { variant: 'auto', workgroup: 32, minimum: 32, rows: 2, outputs: 2 },
    { variant: 'independent-wg128-r4', workgroup: 32, minimum: 32, rows: 4, outputs: 4 },
    { variant: 'independent-wg128-r4', workgroup: 128, minimum: 32, rows: 8, outputs: 32 },
  ] as const)('rejects an unrelated revision 1 launch for $variant WG$workgroup with $rows rows and minimum $minimum',
    async ({ variant, workgroup, minimum, rows, outputs }) => {
      using fixture = createDiagnosticNativeFixture({ base });
      fixture.state.report = {
        workgroup_size: workgroup,
        logical_subgroup_size: 32,
        real_min_subgroup_size: minimum,
        real_max_subgroup_size: 32,
        rows_per_tile: rows,
        outputs_per_workgroup: outputs,
      };
      const adapter = await fixture.core.createQ8KernelDiagnostic();
      await expect(adapter!.run({ backend: 1n, dst: 2n, variant, phase: 'prepare', repetitions: 0 })).rejects.toBeInstanceOf(Q8KernelDiagnosticFatalError);
      expect(fixture.freed).toEqual([]);
      expect(() => fixture.core.assertIdle()).toThrow('Serialize access');
    });

  it.each([4, 8, 16].flatMap(minimum => [16, 32, 64, 128].map(maximum => ({ minimum, maximum }))))('accepts revision 2 AUTO with advertised range $minimum..$maximum for both phases and not-prepared', async ({ minimum, maximum }) => {
    for (const operation of [{ status: 0, phase: 'prepare', repetitions: 0 }, { status: 0, phase: 'execute', repetitions: 3 }, { status: 4, phase: 'execute', repetitions: 1 }] as const) {
      using fixture = createDiagnosticNativeFixture({ base });
      fixture.state.status = operation.status;
      fixture.state.report = { ...revision2Auto, real_min_subgroup_size: minimum, real_max_subgroup_size: maximum };
      const adapter = await fixture.core.createQ8KernelDiagnostic();
      const result = await adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: operation.phase, repetitions: operation.repetitions });
      expect(result).toMatchObject({ codegenRevision: 2, variant: 'auto', algorithm: 'independent', workgroupSize: 128, logicalSubgroupSize: 16, realMinSubgroupSize: minimum, realMaxSubgroupSize: maximum, rowsPerTile: 4, outputsPerWorkgroup: 32, cooperativeSubgroupReduction: false });
      expect(result.status).toBe(operation.status === 0 ? 'ok' : 'not-prepared');
      expect(result.dispatches).toBe(operation.status === 0 ? operation.repetitions : 0);
      expect(result.shaderSha256).toBe(operation.status === 0 ? 'ab'.repeat(32) : undefined);
      expect(fixture.freed).toHaveLength(2);
      expect(() => fixture.core.assertIdle()).not.toThrow();
    }
  });

  it.each([
    { field: 'codegen_revision', value: 0 }, { field: 'codegen_revision', value: 3 }, { field: 'codegen_revision', value: 0xffffffff },
    { field: 'actual_algorithm', value: 0 }, { field: 'actual_algorithm', value: 1 },
    { field: 'workgroup_size', value: 64 }, { field: 'workgroup_size', value: 256 },
    { field: 'logical_subgroup_size', value: 8 }, { field: 'logical_subgroup_size', value: 32 },
    { field: 'rows_per_tile', value: 2 }, { field: 'outputs_per_workgroup', value: 64 }, { field: 'cooperative_subgroup_reduction', value: 1 },
    { field: 'real_min_subgroup_size', value: 0 }, { field: 'real_min_subgroup_size', value: 1 }, { field: 'real_min_subgroup_size', value: 2 },
    { field: 'real_min_subgroup_size', value: 3 }, { field: 'real_min_subgroup_size', value: 12 }, { field: 'real_min_subgroup_size', value: 32 },
    { field: 'real_max_subgroup_size', value: 8 }, { field: 'real_max_subgroup_size', value: 24 }, { field: 'real_max_subgroup_size', value: 256 },
  ])('rejects malformed revision 2 $field=$value for both shaped statuses without freeing records', async ({ field, value }) => {
    for (const status of [0, 4]) {
      using fixture = createDiagnosticNativeFixture({ base });
      fixture.state.status = status;
      fixture.state.report = { ...revision2Auto, real_min_subgroup_size: 4, real_max_subgroup_size: 128, [field]: value };
      const adapter = await fixture.core.createQ8KernelDiagnostic();
      await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'execute', repetitions: 1 })).rejects.toBeInstanceOf(Q8KernelDiagnosticFatalError);
      expect(fixture.freed).toEqual([]);
      expect(() => fixture.core.assertIdle()).toThrow('Serialize access');
    }
  });

  it.each(['cooperative-wg256-r4', 'independent-wg128-r4', 'independent-wg128-r1', 'independent-wg128-r2', 'cooperative-wg128-r2'] as const)('rejects revision 2 for forced %s even with the AUTO tuple', async variant => {
    using fixture = createDiagnosticNativeFixture({ base });
    fixture.state.report = { ...revision2Auto, real_min_subgroup_size: 16, real_max_subgroup_size: 16 };
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant, phase: 'execute', repetitions: 1 })).rejects.toBeInstanceOf(Q8KernelDiagnosticFatalError);
    expect(fixture.freed).toEqual([]);
  });

  it('continues rejecting revision 1 independent reports on a variable advertised range', async () => {
    using fixture = createDiagnosticNativeFixture({ base });
    fixture.state.report = { real_min_subgroup_size: 4, real_max_subgroup_size: 128 };
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'execute', repetitions: 1 })).rejects.toBeInstanceOf(Q8KernelDiagnosticFatalError);
    expect(fixture.freed).toEqual([]);
  });

  it.each([1, 2])('cleans up safe allocation failure number %s and releases the gate', async oomAt => {
    using fixture = createDiagnosticNativeFixture({ base });
    fixture.state.oomAt = oomAt;
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'prepare', repetitions: 0 })).rejects.toThrow('allocation failed');
    expect(fixture.freed).toHaveLength(oomAt - 1);
    expect(fixture.state.invokeCount).toBe(0);
    expect(() => fixture.core.assertIdle()).not.toThrow();
  });

  it.each([
    { phase: 'prepare', repetitions: 1 }, { phase: 'execute', repetitions: 0 }, { phase: 'execute', repetitions: 129 }, { phase: 'execute', repetitions: 0.5 },
  ] as const)('rejects invalid $phase repetitions $repetitions before native work', async ({ phase, repetitions }) => {
    using fixture = createDiagnosticNativeFixture({ base });
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase, repetitions })).rejects.toThrow();
    await expect(adapter!.run({ backend: 0n, dst: 2n, variant: 'auto', phase: 'prepare', repetitions: 0 })).rejects.toThrow();
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'unknown' as Q8KernelDiagnosticVariant, phase: 'prepare', repetitions: 0 })).rejects.toThrow();
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'unknown' as Q8KernelDiagnosticPhase, repetitions: 0 })).rejects.toThrow();
    expect(fixture.state.allocationCount).toBe(0);
    expect(() => fixture.core.assertIdle()).not.toThrow();
  });

  it.each([
    { field: 'status', value: 99 }, { field: 'abi_version', value: 2 }, { field: 'struct_size', value: 4 }, { field: 'reserved', value: 1 },
    { field: 'requested_variant', value: 5 }, { field: 'phase', value: 2 }, { field: 'dispatches', value: 1 },
    { field: 'outputs_per_workgroup', value: 7 }, { field: 'actual_algorithm', value: 99 }, { field: 'codegen_revision', value: 2 },
    { field: 'shader_identity_id', value: 1 },
  ])('poisons without freeing records after a corrupt $field report', async ({ field, value }) => {
    using fixture = createDiagnosticNativeFixture({ base });
    fixture.state.report[field] = value;
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'prepare', repetitions: 0 })).rejects.toBeInstanceOf(Q8KernelDiagnosticFatalError);
    expect(fixture.freed).toEqual([]);
    expect(() => fixture.core.assertIdle()).toThrow('Serialize access');
    await expect(fixture.core.api.ggml_backend_dev_count()).rejects.toThrow('Serialize access');
  });

  it.each(['reject', 'unknown-result', 'cleanup-trap'] as const)('keeps a %s runtime poisoned until Worker disposal', async failure => {
    using fixture = createDiagnosticNativeFixture({ base });
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    if (failure === 'reject') {
      fixture.state.delay = Promise.reject(new Error('device lost'));
    }
    if (failure === 'unknown-result') {
      fixture.state.result = 99;
    }
    if (failure === 'cleanup-trap') {
      fixture.state.freeTrap = true;
    }
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'auto', phase: 'execute', repetitions: 1 })).rejects.toBeInstanceOf(Q8KernelDiagnosticFatalError);
    expect(fixture.freed).toEqual([]);
    expect(fixture.allocations.size).toBe(2);
    expect(() => fixture.core.assertIdle()).toThrow('Serialize access');
    await expect(fixture.core.api.ggml_backend_dev_count()).rejects.toThrow('Serialize access');
  });

  it.each(['zero-digest', 'prepare-not-prepared', 'failure-metadata', 'forced-mismatch'] as const)('rejects an inconsistent %s report without releasing ownership', async failure => {
    using fixture = createDiagnosticNativeFixture({ base });
    const adapter = await fixture.core.createQ8KernelDiagnostic();
    if (failure === 'zero-digest') {
      fixture.state.zeroDigest = true;
    }
    if (failure === 'prepare-not-prepared') {
      fixture.state.status = 4;
    }
    if (failure === 'failure-metadata') {
      fixture.state.status = 3;
      fixture.state.report.workgroup_size = 128;
    }
    if (failure === 'forced-mismatch') {
      fixture.state.report.rows_per_tile = 1;
      fixture.state.report.outputs_per_workgroup = 16;
    }
    await expect(adapter!.run({ backend: 1n, dst: 2n, variant: 'independent-wg128-r2', phase: 'prepare', repetitions: 0 })).rejects.toBeInstanceOf(Q8KernelDiagnosticFatalError);
    expect(fixture.freed).toEqual([]);
    expect(() => fixture.core.assertIdle()).toThrow('Serialize access');
  });

  it('detects a partial export independently of schema loading', () => {
    const module = new Proxy(base.module, {
      get(target, property) {
        if (typeof property === 'string' && property.startsWith(diagnosticPrefix)) {
          return property.endsWith('run_v1') ? () => 0 : undefined;
        }
        return Reflect.get(target, property, target);
      },
    });
    expect(() => attachCore({ module, callMode: 'jspi' }).q8KernelDiagnosticAvailability()).toThrow('Incomplete');
  });
});
