// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerPreferences } from '@/logic/browser-inference-worker-config';
import { openSharedSpeechDialogueTransport, openSharedSpeechRecognitionTransport, openSpeechHostedTransport, recordSpeechWorkerTransport } from './hosted-transport';

const attach = vi.hoisted(() => vi.fn());
vi.mock('@/utils/shared-worker-connection', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/shared-worker-connection')>(),
  openSharedWorkerConnection: attach,
}));

const opened: { name: string | undefined, worker: WorkerDouble }[] = [];
class WorkerDouble extends EventTarget {
  constructor(_url: URL, options: WorkerOptions) {
    super();
    opened.push({ name: options.name, worker: this });
  }
}

beforeEach(() => {
  vi.stubGlobal('SharedWorker', WorkerDouble);
  vi.stubGlobal('document', { baseURI: 'https://example.test/naidan/' });
  opened.length = 0;
  attach.mockReset();
  attach.mockImplementation(() => {
    const channel = new MessageChannel();
    const controller = new AbortController();
    return Promise.resolve({
      endpoint: channel.port1,
      signal: controller.signal,
      close() {
        controller.abort();
        channel.port1.close();
        channel.port2.close();
      },
    });
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
});

it('uses the same named worker for both normal speech roles and isolated instances for investigations', async () => {
  const dialogue = await openSharedSpeechDialogueTransport({ isolated: false });
  using dialogueConnection = { [Symbol.dispose]: dialogue.close };
  const recognition = await openSharedSpeechRecognitionTransport({ isolated: false });
  using recognitionConnection = { [Symbol.dispose]: recognition.close };
  const investigated = await openSharedSpeechRecognitionTransport({ isolated: true });
  using investigationConnection = { [Symbol.dispose]: investigated.close };
  expect(opened[0]!.name).toBe(opened[1]!.name);
  expect(opened[2]!.name).toContain(':investigation:');
  expect(attach.mock.calls.map(([{ role }]) => role)).toEqual(['dialogue', 'recognition', 'recognition']);
  expect(investigated.isolated).toBe(true);
  void dialogueConnection;
  void recognitionConnection;
  void investigationConnection;
});

it('records the actual Dedicated worker and Shared startup failure in an investigation', async () => {
  setBrowserInferenceWorkerPreferences({ modes: { speechCppBrowser: 'shared' }, modelPlacement: undefined });
  attach.mockRejectedValue(new Error('Blocked by the hosting policy'));
  const ports = new MessageChannel();
  const transport = await openSpeechHostedTransport({
    dedicated: () => ({
      endpoint: ports.port1,
      remote: {},
      shared: false,
      isolated: true,
      fallbackReason: undefined,
      cancel() {},
      subscribeFailure: () => () => {},
      close() {
        ports.port1.close();
        ports.port2.close();
      },
    }),
    shared: () => openSharedSpeechDialogueTransport({ isolated: true }),
  });
  using connection = { [Symbol.dispose]: transport.close };
  const observer = vi.fn();
  recordSpeechWorkerTransport({ investigation: { source: 'investigation', operationId: 'speech-fallback' }, observer, transport });
  expect(observer).toHaveBeenCalledWith(expect.objectContaining({
    event: expect.objectContaining({ stage: 'worker_transport', details: { workerKind: 'dedicated', isolated: true, fallbackReason: 'startup-failed' } }),
  }));
  void connection;
});

it('keeps a Dedicated fallback visible while another speech role opens and closes a Shared connection', async () => {
  const engine = 'speechCppBrowser';
  setBrowserInferenceWorkerPreferences({ modes: { speechCppBrowser: 'shared' }, modelPlacement: undefined });
  attach.mockRejectedValueOnce(new Error('Blocked by the hosting policy'));
  const ports = new MessageChannel();
  const dialogue = await openSpeechHostedTransport({
    dedicated: () => ({
      endpoint: ports.port1,
      remote: {},
      shared: false,
      isolated: true,
      fallbackReason: undefined,
      cancel() {},
      subscribeFailure: () => () => {},
      close() {
        ports.port1.close();
        ports.port2.close();
      },
    }),
    shared: () => openSharedSpeechDialogueTransport({ isolated: false }),
  });
  using dialogueConnection = { [Symbol.dispose]: dialogue.close };
  const recognition = await openSpeechHostedTransport({
    dedicated() {
      throw new Error('Dedicated recognition was not expected');
    },
    shared: () => openSharedSpeechRecognitionTransport({ isolated: false }),
  });
  using recognitionConnection = { [Symbol.dispose]: recognition.close };
  expect(getBrowserInferenceWorkerActualMode({ engine })).toEqual({ mode: 'mixed', reason: 'startup-failed' });
  recognition.close();
  expect(getBrowserInferenceWorkerActualMode({ engine })).toEqual({ mode: 'dedicated', reason: 'startup-failed' });
  dialogue.close();
  expect(getBrowserInferenceWorkerActualMode({ engine })).toBeUndefined();
  void recognitionConnection;
  void dialogueConnection;
});
