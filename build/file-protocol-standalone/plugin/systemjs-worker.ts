import { parentPort, workerData } from 'node:worker_threads';
import { z } from 'zod';
import { transformSystemJsChunk } from './systemjs-transform.ts';

if (!parentPort) {
  throw new Error('Expected a Node build worker');
}
const chunks = z.array(z.object({ fileName: z.string(), code: z.string() })).parse(workerData);
// eslint-disable-next-line local-rules-worker-transport/no-unchecked-worker-transport -- One-shot Node build worker. The parent checks the string array and its exact length.
parentPort.postMessage(chunks.map(transformSystemJsChunk));
