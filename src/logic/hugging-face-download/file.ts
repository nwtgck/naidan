import { pendingDownloadSchema, readPendingDownload } from './pending';
import { createFileMoveSupportCache, moveStagedFile, temporaryFileName, type FileMoveSupportCache } from '@/utils/file-system-publication';
import type { DownloadFetch } from './fetch-types';
import { createSha256Hasher, type Sha256Hasher } from '@/utils/sha256';
import { responseOffset } from './response';
import { withDownloadRepository } from './storage';
import { modelFileMarker, optionalModelFile, publishModelFile, readModelMarkerJson, writeModelMarkerJson } from '@/logic/model-file-publication';
import { inspectWeightFile, type ModelMetadataFile } from '@/logic/model-file-inspection/metadata';
import { huggingFaceFileSchema, type HuggingFaceFile } from './source';
import { openModelDownloadAccess, type HostWriteFailure, type ModelDownloadAccess } from './access';
import type { DownloadDestination } from '@/01-models/download';
import { isPrivacyFetchError } from '@/features/privacy-fetch/errors';

const chunkBytes = 256 * 1024;
const checkpointInterval = 16 * 1024 * 1024;
const maximumTransferRetryWindow = 30 * 60 * 1000;
const initialRetryDelay = 250;
const maximumRetryDelay = 30_000;
const retryableHttpStatuses = new Set([408, 429, 500, 502, 503, 504]);
const hostWriteRetryDelays = [250, 500, 1000];
const permanentWriteErrors = new Set(['QuotaExceededError', 'NotAllowedError', 'SecurityError', 'NotFoundError']);
export type FileTransferProgress = { phase: 'transferring' | 'verifying', bytes: number, processed: number };

/** Permit cancellation messages without adding a timer delay per 256 KiB. */
function createYieldPoint(): () => Promise<void> {
  let yieldedAt = performance.now();
  return async () => {
    if (performance.now() - yieldedAt < 40) {
      return;
    }
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    yieldedAt = performance.now();
  };
}

async function hashFile({ file, signal, report }: { file: File, signal: AbortSignal, report: ({ bytes }: { bytes: number }) => void }): Promise<string> {
  const hash = createSha256Hasher(), yieldIfDue = createYieldPoint();
  for (let offset = 0; offset < file.size; offset += chunkBytes) {
    signal.throwIfAborted();
    const bytes = new Uint8Array(await file.slice(offset, Math.min(file.size, offset + chunkBytes)).arrayBuffer());
    if (bytes.length !== Math.min(chunkBytes, file.size - offset)) {
      throw new Error('Stored file changed during verification');
    }
    hash.update({ bytes });
    report({ bytes: offset + bytes.length });
    await yieldIfDue();
  }
  signal.throwIfAborted();
  return hash.digestHex();
}

function sourceReceipt({ file }: { file: HuggingFaceFile }) {
  return { kind: 'hugging-face' as const, repository: file.repository, revision: file.revision, path: file.path, sha256: file.sha256 };
}

async function assertWeights({ file, signal }: { file: ModelMetadataFile, signal: AbortSignal }): Promise<void> {
  const inspection = await inspectWeightFile({ file, signal });
  if (inspection.status !== 'weights' || inspection.value.unsupported) {
    throw new Error('Downloaded file is not a supported model weight');
  }
}

function sameSource({ a, b }: { a: HuggingFaceFile, b: HuggingFaceFile }): boolean {
  return a.repository === b.repository && a.revision === b.revision && a.path === b.path && a.size === b.size && a.sha256 === b.sha256;
}

type TransferState = { received: number, processed: number, hash: Sha256Hasher };

async function hashStoredPrefix({ access, state, signal, report, yieldIfDue }: {
  access: ModelDownloadAccess, state: TransferState, signal: AbortSignal, report: ({ progress }: { progress: FileTransferProgress }) => void, yieldIfDue: () => Promise<void>,
}): Promise<void> {
  const buffer = new Uint8Array(chunkBytes);
  for (let offset = 0; offset < state.received; offset += chunkBytes) {
    signal.throwIfAborted();
    const bytes = buffer.subarray(0, Math.min(chunkBytes, state.received - offset));
    if (await access.read({ bytes, at: offset }) !== bytes.length) {
      throw new Error('Short read in saved model prefix');
    }
    state.hash.update({ bytes });
    report({ progress: { phase: 'verifying', bytes: offset + bytes.length, processed: state.processed } });
    await yieldIfDue();
  }
}

async function waitForTransferRetry({ delay, signal }: { delay: number, signal: AbortSignal }): Promise<void> {
  signal.throwIfAborted();
  const ready = Promise.withResolvers<void>();
  const timer = setTimeout(ready.resolve, delay);
  const abort = (): void => ready.resolve();
  signal.addEventListener('abort', abort, { once: true });
  try {
    await ready.promise;
    signal.throwIfAborted();
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
}

async function transferHuggingFaceFile({ file, state, access, fetch, signal, report, checkpoint, yieldIfDue }: {
  file: HuggingFaceFile, state: TransferState, access: ModelDownloadAccess, fetch: DownloadFetch, signal: AbortSignal,
  report: ({ progress }: { progress: FileTransferProgress }) => void, checkpoint: () => Promise<void>, yieldIfDue: () => Promise<void>,
}): Promise<void> {
  const url = `https://huggingface.co/${file.repository}/resolve/${file.revision}/${file.path.split('/').map(encodeURIComponent).join('/')}`;
  const periodicCheckpoint = (() => {
    switch (access.checkpointMode) {
    case 'periodic': return true;
    case 'on-close': return false;
    default: throw new Error(String(access.checkpointMode satisfies never));
    }
  })();
  let checkpointBytes = state.received;
  let needsPrefixHash = state.received > 0;
  // Storage, verification and invalid response errors propagate directly.
  async function attempt(): Promise<{ error: unknown, retryAfter?: number } | undefined> {
    signal.throwIfAborted();
    let response: Awaited<ReturnType<DownloadFetch>>;
    try {
      response = await fetch({ request: { url, signal, ...(state.received ? { headers: [['Range', `bytes=${state.received}-`]] } : {}) } });
    } catch (error) {
      return { error };
    }
    let reader: ReadableStreamDefaultReader<Uint8Array<ArrayBuffer>> | undefined;
    const abortRead = (): void => {
      void reader?.cancel().catch(() => undefined);
    };
    signal.addEventListener('abort', abortRead, { once: true });
    try {
      signal.throwIfAborted();
      if (retryableHttpStatuses.has(response.status)) {
        const header = response.headers.get('retry-after');
        const retryAfter = header && /^\d+$/.test(header) ? Number(header) * 1000 : header ? Date.parse(header) - Date.now() : 0;
        return { error: new Error(`Download HTTP ${response.status}`), retryAfter: Number.isFinite(retryAfter) ? retryAfter : 0 };
      }
      const start = responseOffset({ status: response.status, headers: response.headers, offset: state.received, size: file.size });
      if (start !== state.received) {
        // A valid HTTP 200 can replace the temporary bytes from byte zero.
        await access.truncate({ size: start });
        state.received = start;
        state.hash = createSha256Hasher();
        checkpointBytes = start;
        if (periodicCheckpoint) {
          await checkpoint();
        }
      } else if (needsPrefixHash) {
        await hashStoredPrefix({ access, state, signal, report, yieldIfDue });
      }
      needsPrefixHash = false;
      report({ progress: { phase: 'transferring', bytes: state.received, processed: state.processed } });
      reader = response.body.getReader();
      while (true) {
        signal.throwIfAborted();
        let chunk: ReadableStreamReadResult<Uint8Array<ArrayBuffer>>;
        try {
          chunk = await reader.read();
        } catch (error) {
          return { error };
        }
        signal.throwIfAborted();
        if (chunk.done) {
          return state.received === file.size ? undefined : { error: new Error(`Download ended early at ${state.received} of ${file.size} bytes`) };
        }
        const { value } = chunk;
        if (value.length > file.size - state.received) {
          throw new Error('Download exceeds expected size');
        }
        for (let offset = 0; offset < value.length; offset += chunkBytes) {
          signal.throwIfAborted();
          const bytes = value.subarray(offset, offset + chunkBytes);
          const count = await access.write({ bytes, at: state.received });
          if (count !== bytes.length) {
            throw new Error('Incomplete model storage write');
          }
          state.hash.update({ bytes });
          state.received += count;
          state.processed += count;
          if (periodicCheckpoint && state.received - checkpointBytes >= checkpointInterval) {
            await checkpoint();
            checkpointBytes = state.received;
          }
          report({ progress: { phase: 'transferring', bytes: state.received, processed: state.processed } });
          await yieldIfDue();
        }
      }
    } finally {
      signal.removeEventListener('abort', abortRead);
      if (reader) {
        await reader.cancel().catch(() => undefined);
        reader.releaseLock();
      } else {
        await response.body.cancel().catch(() => undefined);
      }
    }
  }

  let retryStartedAt: number | undefined;
  let delay = initialRetryDelay;
  let furthestOffset = state.received;
  while (true) {
    const failure = await attempt();
    if (failure === undefined) {
      return;
    }
    signal.throwIfAborted();
    const { error } = failure;
    if (state.received === 0 || state.received === file.size || (isPrivacyFetchError(error) && error.code !== 'fetch_failed') || (error instanceof Error && error.name === 'AbortError')) {
      throw error;
    }
    if (state.received > furthestOffset) {
      furthestOffset = state.received;
      retryStartedAt = undefined;
      delay = initialRetryDelay;
    }
    const now = Date.now();
    retryStartedAt ??= now;
    const remaining = maximumTransferRetryWindow - (now - retryStartedAt);
    const wait = Math.max(delay, failure.retryAfter ?? 0);
    await waitForTransferRetry({ delay: Math.max(0, Math.min(wait, remaining)), signal });
    if (wait >= remaining) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Download interrupted at ${state.received} of ${file.size} bytes after retrying for 30 minutes: ${message}`, { cause: error });
    }
    delay = Math.min(delay * 2, maximumRetryDelay);
  }
}

/** A new download uses its filename for the entire publication protocol:
 * `name.tmp` while writing and `name` after a successful move. There are no
 * new journal/receipt files. The pinned request supplies the expected hash;
 * an existing .tmp is a resumable prefix, not evidence of completed content.
 * This runs under the same repository mutation lock as the legacy writer.
 */
async function saveStagedHuggingFaceFile({ directory, name, staged, file, kind, signal, report, fetch, validation, moveSupport }: {
  directory: FileSystemDirectoryHandle, name: string, staged: FileSystemFileHandle | undefined,
  file: HuggingFaceFile, kind: 'opfs' | 'host', signal: AbortSignal,
  report: ({ progress }: { progress: FileTransferProgress }) => void, fetch: DownloadFetch,
  validation: 'model-weight' | 'none', moveSupport: FileMoveSupportCache,
}): Promise<HostWriteFailure | undefined> {
  const temporaryName = temporaryFileName({ name });
  const handle = staged ?? await directory.getFileHandle(temporaryName, { create: true });
  const existing = await handle.getFile();
  if (existing.size > file.size) {
    throw new Error('Temporary download is larger than the pinned file; preserved without overwrite');
  }
  let restartCorruptTmp = false;
  if (existing.size === file.size) {
    const digest = await hashFile({ file: existing, signal, report: ({ bytes }) => report({ progress: { phase: 'verifying', bytes, processed: 0 } }) });
    if (digest === file.sha256) {
      switch (validation) {
      case 'model-weight': await assertWeights({ file: existing, signal });
        break;
      case 'none': break;
      default: {
        const exhaustive: never = validation;
        throw new Error(String(exhaustive));
      }
      }
      signal.throwIfAborted();
      await moveStagedFile({ directory, name, handle, snapshot: existing, moveSupport });
      return;
    }
    // The explicit retry may replace a corrupt .tmp, but never an existing
    // published file. Otherwise a failed full-length transfer is unrecoverable.
    restartCorruptTmp = true;
  }
  let access: ModelDownloadAccess | undefined;
  const state: TransferState = { received: restartCorruptTmp ? 0 : existing.size, processed: 0, hash: createSha256Hasher() };
  const yieldIfDue = createYieldPoint();
  try {
    const writer = await openModelDownloadAccess({ handle, kind, offset: state.received });
    access = writer;
    if (writer.getSize() !== existing.size) {
      throw new Error('Temporary download changed before resuming');
    }
    if (restartCorruptTmp) {
      await writer.truncate({ size: 0 });
    }
    await transferHuggingFaceFile({ file, state, access: writer, fetch, signal, report, checkpoint: writer.flush, yieldIfDue });
    if (state.received !== file.size || state.hash.digestHex() !== file.sha256) {
      throw new Error('Downloaded model size or SHA-256 does not match the pinned source');
    }
    report({ progress: { phase: 'verifying', bytes: state.received, processed: state.processed } });
    signal.throwIfAborted();
    await access.flush();
    await access.close();
    access = undefined;
    const snapshot = await handle.getFile();
    if (snapshot.size !== file.size) {
      throw new Error('Stored model size mismatch');
    }
    switch (validation) {
    case 'model-weight': await assertWeights({ file: snapshot, signal });
      break;
    case 'none': break;
    default: {
      const exhaustive: never = validation;
      throw new Error(String(exhaustive));
    }
    }
    signal.throwIfAborted();
    await moveStagedFile({ directory, name, handle, snapshot, moveSupport });
  } catch (error) {
    const writeFailure = access?.hostWriteFailure?.({ error });
    if (writeFailure) {
      return writeFailure;
    }
    // A graceful interruption commits the partial .tmp, especially on Host
    // FS where a writable stream publishes its bytes on close.
    await access?.close().catch(() => undefined);
    throw error;
  }
  return undefined;
}

/** Runs in a dedicated Worker. Pending bytes are never inference inputs, even
 * when their small GGUF header looks valid. Sync writes checkpoint after flush;
 * resume hashes the stored prefix before accepting any Range response suffix.
 */
export async function saveHuggingFaceFile({ file, signal, report, fetch, destination, expectedRoot, validation, moveSupport }: {
  fetch: DownloadFetch,
  moveSupport?: FileMoveSupportCache,
  file: HuggingFaceFile, signal: AbortSignal, report: ({ progress }: { progress: FileTransferProgress }) => void,
  destination?: DownloadDestination,
  expectedRoot: FileSystemDirectoryHandle | undefined,
  validation: 'model-weight' | 'none',
}): Promise<void> {
  file = huggingFaceFileSchema.parse(file);
  const target = destination ?? { kind: 'opfs' };
  const support = moveSupport ?? createFileMoveSupportCache();
  const saveOnce = () => withDownloadRepository({
    repository: file.repository,
    destination: target,
    expectedRoot,
    signal,
    run: async ({ folder: root }) => {
      if (await optionalModelFile({ directory: root, name: '.llama-cpp-import-pending' })) {
        throw new Error('Repository has an unfinished operation; its existing data was not modified');
      }
      // Publish the verified bytes at their exact repository-relative path.
      // Variant labels and GGUF shard grouping are only for selection.
      const parts = file.path.split('/');
      const name = parts.pop()!;
      let directory = root;
      for (const part of parts) {
        directory = await directory.getDirectoryHandle(part, { create: true });
      }
      const pendingName = modelFileMarker({ name, state: 'pending' });
      const completeName = modelFileMarker({ name, state: 'complete' });
      const pendingHandle = await optionalModelFile({ directory, name: pendingName });
      const final = await optionalModelFile({ directory, name });
      const staged = await optionalModelFile({ directory, name: temporaryFileName({ name }) });
      if (staged && final) {
        throw new Error('Both temporary and published model files exist; preserved without overwrite');
      }
      if (staged && pendingHandle) {
        throw new Error('Legacy journal conflicts with a temporary model file; preserved without overwrite');
      }
      if (!pendingHandle) {
        if (final) {
          // Old published files and new markerless publications use the same
          // exact-source verification; neither requires writing new metadata.
          const snapshot = await final.getFile();
          if (snapshot.size !== file.size || await hashFile({ file: snapshot, signal, report: ({ bytes }) => report({ progress: { phase: 'verifying', bytes, processed: 0 } }) }) !== file.sha256) {
            throw new Error(`Existing file differs from the pinned source; preserved without overwrite: ${file.path}`);
          }
          switch (validation) {
          case 'model-weight': await assertWeights({ file: snapshot, signal });
            break;
          case 'none': break;
          default: {
            const exhaustive: never = validation;
            throw new Error(String(exhaustive));
          }
          }
          signal.throwIfAborted();
          const current = await directory.getFileHandle(name);
          const now = await current.getFile();
          if (!await current.isSameEntry(final) || now.size !== snapshot.size || now.lastModified !== snapshot.lastModified) {
            throw new Error('Model changed during verification');
          }
          return undefined;
        }
        const capability = await support.detect({ directory });
        switch (capability) {
        case 'supported':
          return saveStagedHuggingFaceFile({ directory, name, staged, file, kind: target.kind, signal, report, fetch, validation, moveSupport: support });
        case 'unsupported':
          if (staged) {
            throw new DOMException('Existing temporary model requires move support', 'NotSupportedError');
          }
          break;
        default: {
          const exhaustive: never = capability;
          throw new Error(String(exhaustive));
        }
        }
      }
      let pending: ReturnType<typeof readPendingDownload> | undefined;
      let ownedMarker = pendingHandle;
      let observedMarker: string | undefined;
      let lostOwnership = false;
      const assertPending = async (): Promise<void> => {
        try {
          const current = await optionalModelFile({ directory, name: pendingName });
          if (!current || !ownedMarker || !await current.isSameEntry(ownedMarker) || JSON.stringify(await readModelMarkerJson({ handle: current })) !== observedMarker) {
            lostOwnership = true;
            throw new Error('Pending download ownership changed; existing data was preserved');
          }
        } catch (error) {
          lostOwnership = true;
          throw error;
        }
      };
      const writePending = async (): Promise<void> => {
        if (ownedMarker) {
          await assertPending();
        } else if (await optionalModelFile({ directory, name: pendingName })) {
          lostOwnership = true;
          throw new Error('Another operation created the pending marker');
        }
        const value = pendingDownloadSchema.parse(pending);
        ownedMarker = await writeModelMarkerJson({ directory, name: pendingName, value });
        observedMarker = JSON.stringify(value);
      };
      if (pendingHandle) {
        const value = await readModelMarkerJson({ handle: pendingHandle });
        observedMarker = JSON.stringify(value);
        pending = readPendingDownload({ value });
        if (!sameSource({ a: pending.source, b: file })) {
          throw new Error('Another download owns this pending file; existing data was preserved');
        }
      }
      let handle = await optionalModelFile({ directory, name });
      if (!pending) {
        pending = { version: 2, kind: 'naidan-file-download', source: file, bytes: 0, state: 'partial' };
        await writePending();
      }
      if (!handle) {
        if (pending.bytes !== 0) {
          throw new Error('Pending model file is missing; its journal was preserved');
        }
        handle = await directory.getFileHandle(name, { create: true });
        if ((await handle.getFile()).size !== 0) {
          throw new Error('Model destination changed during creation');
        }
      }
      await assertPending();
      // A crash may leave both markers. Pending continues to suppress the file
      // until this exact source is verified and its receipt is republished.
      if (await optionalModelFile({ directory, name: completeName })) {
        await directory.removeEntry(completeName);
      }
      let access: ModelDownloadAccess | undefined;
      const state: TransferState = { received: pending.bytes, processed: 0, hash: createSha256Hasher() };
      const yieldIfDue = createYieldPoint();
      const checkpoint = async (): Promise<void> => {
        if (!access) {
          return;
        }
        await assertPending();
        await access.flush();
        pending!.bytes = state.received;
        await writePending();
      };
      try {
        await assertPending();
        access = await openModelDownloadAccess({ handle, kind: target.kind, offset: state.received });
        const actual = access.getSize();
        if (actual < pending.bytes || actual > file.size) {
          throw new Error('Pending model differs from its journal; preserved without overwrite');
        }
        switch (pending.state) {
        case 'partial': break;
        case 'invalid': {
          state.received = 0;
          pending.bytes = 0;
          pending.state = 'partial';
          // Persist the restart intent before removing the invalid bytes.
          await writePending();
          break;
        }
        default: {
          const exhaustive: never = pending.state;
          throw new Error(String(exhaustive));
        }
        }
        if (actual !== state.received) {
          await access.truncate({ size: state.received });
        }
        if (state.received < file.size) {
          await transferHuggingFaceFile({ file, state, access, fetch, signal, report, checkpoint, yieldIfDue });
        } else {
          await hashStoredPrefix({ access, state, signal, report, yieldIfDue });
        }
        if (state.received !== file.size) {
          throw new Error('Downloaded model size or SHA-256 does not match the pinned source');
        }
        report({ progress: { phase: 'verifying', bytes: state.received, processed: state.processed } });
        if (state.hash.digestHex() !== file.sha256) {
          pending.state = 'invalid';
          throw new Error('Downloaded model size or SHA-256 does not match the pinned source');
        }
        signal.throwIfAborted();
        await checkpoint();
        await access.close();
        access = undefined;
        const snapshot = await handle.getFile();
        if (snapshot.size !== file.size) {
          throw new Error('Stored model size mismatch');
        }
        switch (validation) {
        case 'model-weight': await assertWeights({ file: snapshot, signal });
          break;
        case 'none': break;
        default: {
          const exhaustive: never = validation;
          throw new Error(String(exhaustive));
        }
        }
        await assertPending();
        await publishModelFile({ directory, name, handle, file: snapshot, source: sourceReceipt({ file }) });
        signal.throwIfAborted();
        // The sole publication point. A failure above retains pending, even if
        // writing the complete receipt itself was interrupted.
        await assertPending();
        await directory.removeEntry(pendingName);
      } catch (error) {
        const writeFailure = access?.hostWriteFailure?.({ error });
        if (writeFailure) {
          return writeFailure;
        }
        if (!lostOwnership) {
          await checkpoint().catch(() => undefined);
        }
        await (lostOwnership ? access?.abort() : access?.close())?.catch(() => undefined);
        throw error;
      }
      return undefined;
    },
  });
  for (let retries = 0; ; retries++) {
    signal.throwIfAborted();
    const failure = await saveOnce();
    if (!failure) {
      return;
    }
    const { cause } = failure;
    const delay = hostWriteRetryDelays[retries];
    if (delay === undefined || (cause instanceof Error && permanentWriteErrors.has(cause.name))) {
      const message = cause instanceof Error ? `${cause.name}: ${cause.message}` : String(cause);
      throw new Error(message, { cause });
    }
    // A failed linked-folder stream discards its uncommitted bytes. A new
    // writer can only resume from the temporary file or journal on disk.
    await waitForTransferRetry({ delay, signal });
  }
}

export const TEST_ONLY = {
  hashFile,
  pendingSchema: pendingDownloadSchema,
};
