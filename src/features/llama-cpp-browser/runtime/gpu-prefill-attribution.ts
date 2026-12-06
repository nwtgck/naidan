import {
  gpuPrefillPassSchema, prefillPositionBucket, prefillQueryBucket, prefillRoute, prefillStage,
  type GpuPrefillAttribution, type GpuPrefillPass,
} from '@/features/llama-cpp-browser/performance/gpu-prefill-attribution-schema';

export const nativePrefillPrefix = 'webgpu_prefill_v1 ';
const passPrefix = 'bicore-prefill-v1 ';
const nativeCall = /^call serial=(\d+)$/;
const nativeUbatch = /^ubatch serial=(\d+) ubatch=(\d+) pos=(\d+) tokens=(\d+) reuse=([01]) build_us=(\d+) alloc_us=(\d+) graph_wall_us=(\d+) encode_us=(\d+) pipelines=(\d+) pipeline_us=(\d+) success=([01])$/;
const nativeSelector = /^selector serial=(\d+) ubatch=(\d+) pos=(\d+) tokens=(\d+) layer=(\d+) kv=(\d+) visible=(\d+) visited=(\d+) unsupported=([01]) indexed=([01])$/;

type PassBucket = GpuPrefillAttribution['passes'][number];
type Example = GpuPrefillAttribution['examples'][number];
type SelectorExample = GpuPrefillAttribution['selectorExamples'][number];
export type ObservedPrefillPass = { call: number, metadata: GpuPrefillPass, bucket: PassBucket };

export type PrefillAttribution = ReturnType<typeof createPrefillAttribution>;

function u32({ value }: { value: number }): boolean {
  return Number.isInteger(value) && value >= 0 && value <= 0xffffffff;
}

export function createPrefillAttribution() {
  let serial: number | undefined;
  let calls = 0;
  let invalidRecords = 0;
  let lastUbatch = 0;
  const passes = new Map<string, PassBucket>();
  const ubatches = new Map<string, GpuPrefillAttribution['ubatches'][number]>();
  const examples = new Map<string, { priority: number, example: Example }>();
  const selectors = new Map<string, GpuPrefillAttribution['selectors'][number]>();
  const selectorExamples = new Map<string, SelectorExample>();

  return {
    captureNative({ message }: { message: string }): void {
      if (message.length > 256) {
        invalidRecords++;
        return;
      }
      const line = message.slice(nativePrefillPrefix.length).replace(/\r?\n$/, '');
      const begin = nativeCall.exec(line);
      if (begin?.[0] === line) {
        const next = Number(begin[1]);
        if (!u32({ value: next }) || next === serial || next === 0) {
          invalidRecords++;
          return;
        }
        serial = next;
        lastUbatch = 0;
        calls++;
        return;
      }
      const match = nativeUbatch.exec(line);
      if (match?.[0] === line) {
        const [, callId, batch, position, tokens, reuse, build, alloc, wall, encode, pipelineCount, pipelineTime, success] = match;
        const batchIndex = Number(batch);
        const pos = Number(position);
        const tokenCount = Number(tokens);
        const graphBuildUs = Number(build);
        const graphAllocUs = Number(alloc);
        const graphWallUs = Number(wall);
        const encodeUs = Number(encode);
        const pipelines = Number(pipelineCount);
        const pipelineUs = Number(pipelineTime);
        if (Number(callId) !== serial || batchIndex !== lastUbatch + 1 || tokenCount === 0 ||
            ![batchIndex, pos, tokenCount, pipelines].every(value => u32({ value })) ||
            ![graphBuildUs, graphAllocUs, graphWallUs, encodeUs, pipelineUs].every(value => Number.isSafeInteger(value) && value >= 0)) {
          invalidRecords++;
          return;
        }
        lastUbatch = batchIndex;
        const positionBucket = prefillPositionBucket({ position: pos });
        const query = prefillQueryBucket({ tokens: tokenCount });
        const key = positionBucket + '/' + query;
        const row = ubatches.get(key) ?? { position: positionBucket, query, ubatches: 0, reusedGraphs: 0, graphBuildUs: 0, graphAllocUs: 0, graphWallUs: 0, encodeUs: 0, pipelines: 0, pipelineUs: 0, succeeded: 0 };
        row.ubatches++;
        row.reusedGraphs += Number(reuse === '1');
        row.graphBuildUs += graphBuildUs;
        row.graphAllocUs += graphAllocUs;
        row.graphWallUs += graphWallUs;
        row.encodeUs += encodeUs;
        row.pipelines += pipelines;
        row.pipelineUs += pipelineUs;
        row.succeeded += Number(success === '1');
        ubatches.set(key, row);
        return;
      }
      const selector = nativeSelector.exec(line);
      if (selector?.[0] === line) {
        const [, callId, batch, at, size, layerId, keys, visible, visited, unsupportedFlag, indexedFlag] = selector;
        const ubatch = Number(batch);
        const position = Number(at);
        const tokens = Number(size);
        const layer = Number(layerId);
        const kv = Number(keys);
        const visibleRows = Number(visible);
        const visitedRows = Number(visited);
        const unsupported = unsupportedFlag === '1';
        const indexed = indexedFlag === '1';
        if (Number(callId) !== serial || ubatch !== lastUbatch + 1 || tokens < 32 || tokens > 128 || kv < 8192 || kv > 32768 ||
            layer > 65535 || ![ubatch, position, visibleRows, visitedRows].every(value => u32({ value })) ||
            visibleRows > visitedRows || visitedRows > Math.ceil(tokens / 4) * kv ||
            indexed !== (!unsupported && visitedRows > 0 && 4 * visibleRows <= 3 * visitedRows)) {
          invalidRecords++;
          return;
        }
        const positionBucket = prefillPositionBucket({ position });
        const query = prefillQueryBucket({ tokens });
        const key = positionBucket + '/' + query;
        const row = selectors.get(key) ?? { position: positionBucket, query, samples: 0, indexed: 0, unsupported: 0, noVisitedRows: 0, denseByDensity: 0, visibleRows: 0, visitedRows: 0 };
        row.samples++;
        row.visibleRows += visibleRows;
        row.visitedRows += visitedRows;
        if (unsupported) {
          row.unsupported++;
        } else if (!visitedRows) {
          row.noVisitedRows++;
        } else if (indexed) {
          row.indexed++;
        } else {
          row.denseByDensity++;
        }
        selectors.set(key, row);
        // Use the same deterministic position strata as the GPU pass examples.
        const previous = selectorExamples.get(positionBucket);
        if (!previous || (calls + ubatch + layer) % 31 < (previous.call + previous.ubatch + previous.layer) % 31) {
          selectorExamples.set(positionBucket, { call: calls, ubatch, position, tokens, layer, kv, visibleRows, visitedRows, unsupported, indexed });
        }
        return;
      }
      invalidRecords++;
    },

    observePass({ label }: { label: string }): ObservedPrefillPass | undefined {
      if (!label.startsWith(passPrefix)) {
        return undefined;
      }
      if (label.length > 256) {
        invalidRecords++;
        return undefined;
      }
      const fields = label.slice(passPrefix.length).split('/');
      if (fields.length !== 19 || !fields.every(value => /^\d{1,10}$/.test(value))) {
        invalidRecords++;
        return undefined;
      }
      const [callId, ubatch, position, tokens, layer, kv, stage, route, inputType, i0, i1, i2, i3, outputType, o0, o1, o2, o3, operation] = fields.map(Number);
      const parsed = gpuPrefillPassSchema.safeParse({
        ubatch,
        position,
        tokens,
        layer,
        kv,
        operation,
        stage: stage === undefined ? undefined : prefillStage.options[stage],
        route: route === undefined ? undefined : prefillRoute.options[route],
        input: { type: inputType, shape: [i0, i1, i2, i3] },
        output: { type: outputType, shape: [o0, o1, o2, o3] },
      });
      if (!parsed.success || callId !== serial || parsed.data.ubatch !== lastUbatch + 1) {
        invalidRecords++;
        return undefined;
      }
      const data = parsed.data;
      const positionBucket = prefillPositionBucket({ position: data.position });
      const query = prefillQueryBucket({ tokens: data.tokens });
      const key = [positionBucket, query, data.stage, data.route].join('/');
      const bucket = passes.get(key) ?? { position: positionBucket, query, stage: data.stage, route: data.route, observedPasses: 0, measuredPasses: 0, gpuMs: 0 };
      bucket.observedPasses++;
      passes.set(key, bucket);
      return { call: calls, metadata: data, bucket };
    },

    measurePass({ sample, gpuMs, kernel }: {
      sample: ObservedPrefillPass, gpuMs: number, kernel: string,
    }): void {
      sample.bucket.measuredPasses++;
      sample.bucket.gpuMs += gpuMs;
      if (!/^[a-zA-Z0-9_.-]{1,128}$/.test(kernel)) {
        return;
      }
      const { metadata, call } = sample;
      const key = [prefillPositionBucket({ position: metadata.position }), metadata.stage, metadata.route].join('/');
      // Select independently in each position/stage bucket over the entire request.
      const priority = Math.imul(call ^ (call >>> 16), 0x45d9f3b)
        ^ Math.imul(metadata.ubatch, 0x165667b1) ^ Math.imul(metadata.layer + 1, 0x9e3779b1);
      const previous = examples.get(key);
      if (!previous || priority < previous.priority) {
        examples.set(key, { priority, example: { call, ...metadata, kernel } });
      }
    },

    finish(): GpuPrefillAttribution {
      return {
        source: 'bicore-prefill-v1',
        calls,
        invalidRecords,
        passes: [...passes.values()],
        ubatches: [...ubatches.values()],
        selectors: [...selectors.values()],
        selectorExamples: [...selectorExamples.values()],
        examples: [...examples.values()].map(row => row.example),
      };
    },
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
