// Loaded only by the production-schedule variant of an inference diagnostic.
// Record timestamps on the passes the renderer already encodes. Keep the
// original command buffers, queue submits and native completion waits.
// A resolve starts at offset zero in a small GPU-only scratch buffer. Each
// encoder copies its results to its own slice of a shared readback page.
const pairsPerSlice = 16;
const slicesPerPage = 64;
const maximumLivePages = 16;
const maximumEarlyDecodeLivePages = 4;
const pairBytes = 2 * BigUint64Array.BYTES_PER_ELEMENT;
const sliceBytes = pairsPerSlice * pairBytes;
const readbackTimeoutMs = 2000;
export const productionPassLabel = 'profile_production_pass';
export const maximumPendingEarlyDecodePasses = maximumEarlyDecodeLivePages * slicesPerPage * pairsPerSlice;

export type ProductionGpuWork = {
  commandBuffers: number,
  computePasses: number,
  copyBytes: number,
  unknownCopySizes: number,
  mapRequests: number,
  unobservedMapBuffers: number,
};

type Capture = {
  shared: PagePool,
  earlyDecode: PagePool,
  recordingEarlyDecode: boolean,
  recording: boolean,
  onDroppedPass: () => void,
  errors: number,
  work: ProductionGpuWork,
  device?: GPUDevice,
};
type PagePool = {
  pages: Set<Page>,
  maximumLivePages: number,
  currentPage?: Page,
};
type Page = {
  owner: Capture,
  pool: PagePool,
  queries: GPUQuerySet,
  resolve: GPUBuffer,
  readback: GPUBuffer,
  reserved: number,
  unsubmitted: number,
  submitted: { offset: number, size: number }[],
  pending?: Promise<void>,
  released: boolean,
};
type Slice = { page: Page, index: number, used: number };
let active: Capture | undefined;

function captureFor({ device }: { device: GPUDevice }): Capture | undefined {
  if (active?.recording && (active.device === undefined || active.device === device)) {
    active.device = device;
    return active;
  }
  return undefined;
}

function retire({ page }: { page: Page }): void {
  if (!page.released) {
    page.released = true;
    page.pool.pages.delete(page);
    if (page.pool.currentPage === page) {
      page.pool.currentPage = undefined;
    }
    try {
      page.readback.destroy();
    } finally {
      try {
        page.resolve.destroy();
      } finally {
        page.queries.destroy();
      }
    }
  }
}

export function beginProductionPassCapture({ onDroppedPass }: { onDroppedPass: () => void }) {
  const owner: Capture = {
    shared: { pages: new Set(), maximumLivePages },
    // Prefill can consume every shared page while its GPU readbacks are
    // pending. Allocate the separate early decode pages only when used.
    earlyDecode: { pages: new Set(), maximumLivePages: maximumEarlyDecodeLivePages },
    recordingEarlyDecode: false,
    recording: true,
    onDroppedPass,
    errors: 0,
    work: { commandBuffers: 0, computePasses: 0, copyBytes: 0, unknownCopySizes: 0, mapRequests: 0, unobservedMapBuffers: 0 },
  };
  active = owner;
  const finish = () => {
    if (active === owner) {
      active = undefined;
    }
    for (const page of [...owner.shared.pages, ...owner.earlyDecode.pages]) {
      try {
        retire({ page });
      } catch {
        owner.errors++;
      }
    }
    return { errors: owner.errors };
  };
  return {
    finish,
    snapshot: (): ProductionGpuWork => ({ ...owner.work }),
    beginEarlyDecode(): void {
      owner.recordingEarlyDecode = true;
    },
    endEarlyDecode({ seal }: { seal: boolean }): void {
      owner.recordingEarlyDecode = false;
      const page = owner.earlyDecode.currentPage;
      if (seal && page) {
        owner.earlyDecode.currentPage = undefined;
        readSealedPage({ page });
      }
    },
    async drain({ signal }: { signal: AbortSignal | undefined }): Promise<void> {
      // Called after inference returns. No command from this measurement may
      // be submitted after we map a page, including a partially filled one.
      owner.recording = false;
      if (signal?.aborted) {
        return;
      }
      const pending = [...owner.earlyDecode.pages, ...owner.shared.pages].flatMap(page => {
        if (page.submitted.length && !page.pending) {
          page.pending = readPage({ page });
        }
        return page.pending ? [page.pending] : [];
      });
      if (!pending.length) {
        return;
      }
      let timer: ReturnType<typeof setTimeout> | undefined;
      let wake: (() => void) | undefined;
      try {
        await Promise.race([Promise.allSettled(pending), new Promise<void>(resolve => {
          wake = () => resolve();
          signal?.addEventListener('abort', wake, { once: true });
          timer = setTimeout(resolve, readbackTimeoutMs);
        })]);
      } finally {
        if (wake) {
          signal?.removeEventListener('abort', wake);
        }
        clearTimeout(timer);
      }
    },
  };
}

function makePage({ device, owner, pool }: { device: GPUDevice, owner: Capture, pool: PagePool }): Page {
  const queries = device.createQuerySet({ type: 'timestamp', count: slicesPerPage * pairsPerSlice * 2 });
  let resolve: GPUBuffer | undefined;
  try {
    // QUERY_RESOLVE | COPY_SRC and MAP_READ | COPY_DST. Use the WebGPU bit
    // values so the observer also runs with the Node native adapter fixtures.
    resolve = device.createBuffer({ size: sliceBytes, usage: 0x0204 });
    const readback = device.createBuffer({ size: slicesPerPage * sliceBytes, usage: 0x0009 });
    const page: Page = { owner, pool, queries, resolve, readback, reserved: 0, unsubmitted: 0, submitted: [], released: false };
    pool.pages.add(page);
    return page;
  } catch (error) {
    resolve?.destroy();
    queries.destroy();
    throw error;
  }
}

function reserveSlice({ device, owner, pool }: { device: GPUDevice, owner: Capture, pool: PagePool }): Slice | undefined {
  if (pool.currentPage === undefined) {
    if (pool.pages.size >= pool.maximumLivePages) {
      return undefined;
    }
    pool.currentPage = makePage({ device, owner, pool });
  }
  const page = pool.currentPage;
  const index = page.reserved++;
  page.unsubmitted++;
  if (page.reserved === slicesPerPage) {
    pool.currentPage = undefined;
  }
  return { page, index, used: 0 };
}

function readSealedPage({ page }: { page: Page }): void {
  if (page.pool.currentPage !== page && page.unsubmitted === 0 && page.submitted.length && !page.pending) {
    page.pending = readPage({ page });
  }
}

async function readPage({ page }: { page: Page }): Promise<void> {
  try {
    await page.readback.mapAsync(1, 0, page.readback.size);
    if (!page.released) {
      try {
        // The existing observer reads these ranges. Omit holes left by
        // unsubmitted commands, which contain no valid GPU timestamps.
        for (const { offset, size } of page.submitted) {
          page.readback.getMappedRange(offset, size);
        }
      } finally {
        page.readback.unmap();
      }
    }
  } catch {
    if (!page.released) {
      page.owner.errors++;
    }
  } finally {
    try {
      retire({ page });
    } catch {
      page.owner.errors++;
    }
  }
}

/** The inner device already observes timestamp queries, resolves and maps. */
export function wrapProductionPassDevice({ device, facade }: {
  device: GPUDevice,
  facade: <T extends object>({ target, overrides }: { target: T, overrides: Partial<T> }) => T,
}): GPUDevice {
  const slicesByCommand = new WeakMap<GPUCommandBuffer, Slice[]>();
  const workByCommand = new WeakMap<GPUCommandBuffer, { owner: Capture, passes: number, copyBytes: number, unknownCopies: number }>();
  const queue = device.queue;
  return facade({
    target: device,
    overrides: {
      createBuffer(descriptor) {
        const buffer = device.createBuffer(descriptor);
        const owner = captureFor({ device });
        if (owner && (buffer.usage & 0x0003)) {
          const map = buffer.mapAsync.bind(buffer);
          try {
            Object.defineProperty(buffer, 'mapAsync', {
              configurable: true,
              writable: true,
              value(...args: Parameters<GPUBuffer['mapAsync']>) {
                if (active?.device === device) {
                  active.work.mapRequests++;
                }
                return map(...args);
              },
            });
          } catch {
            owner.work.unobservedMapBuffers++;
          }
        }
        return buffer;
      },
      createCommandEncoder(descriptor) {
        const encoder = device.createCommandEncoder(descriptor);
        const commandOwner = captureFor({ device });
        let passes = 0, copyBytes = 0, unknownCopies = 0;
        const slices: Slice[] = [];
        return facade({
          target: encoder,
          overrides: {
            beginComputePass(passDescriptor) {
              const owner = commandOwner === active && commandOwner?.recording ? commandOwner : undefined;
              passes++;
              // Emdawn supplies own data properties. Other descriptors may have
              // getters or nonstandard prototypes. Do not evaluate them here.
              if (!owner) {
                return encoder.beginComputePass(passDescriptor);
              }
              if (passDescriptor) {
                const prototype = Object.getPrototypeOf(passDescriptor);
                const label = Object.getOwnPropertyDescriptor(passDescriptor, 'label');
                const timestamps = Object.getOwnPropertyDescriptor(passDescriptor, 'timestampWrites');
                if (timestamps && 'value' in timestamps && timestamps.value !== undefined) {
                  owner.errors++;
                  return encoder.beginComputePass(passDescriptor);
                }
                if ((prototype !== Object.prototype && prototype !== null) || (label && !('value' in label)) || (timestamps && !('value' in timestamps))) {
                  owner.onDroppedPass();
                  return encoder.beginComputePass(passDescriptor);
                }
              }
              const pool = owner.recordingEarlyDecode ? owner.earlyDecode : owner.shared;
              let slice = slices.at(-1);
              if (!slice || slice.page.pool !== pool || slice.used === pairsPerSlice) {
                try {
                  slice = reserveSlice({ device, owner, pool });
                  if (slice) {
                    slices.push(slice);
                  }
                } catch {
                  slice = undefined;
                  owner.errors++;
                }
              }
              if (!slice) {
                owner.onDroppedPass();
                return encoder.beginComputePass(passDescriptor);
              }
              const begin = (slice.index * pairsPerSlice + slice.used) * 2;
              const pass = encoder.beginComputePass({
                label: productionPassLabel,
                timestampWrites: {
                  querySet: slice.page.queries,
                  beginningOfPassWriteIndex: begin,
                  endOfPassWriteIndex: begin + 1,
                },
              });
              slice.used++;
              return pass;
            },
            finish(commandDescriptor) {
              const captured = commandOwner === active && commandOwner?.recording
                ? slices.filter(slice => slice.used > 0) : [];
              for (const { page, index, used } of captured) {
                encoder.resolveQuerySet(page.queries, index * pairsPerSlice * 2, used * 2, page.resolve, 0);
                encoder.copyBufferToBuffer(page.resolve, 0, page.readback, index * sliceBytes, used * pairBytes);
              }
              const command = encoder.finish(commandDescriptor);
              if (captured.length) {
                slicesByCommand.set(command, captured);
              }
              if (commandOwner) {
                workByCommand.set(command, { owner: commandOwner, passes, copyBytes, unknownCopies });
              }
              return command;
            },
            copyBufferToBuffer(...args: [GPUBuffer, GPUBuffer, GPUSize64?] | [GPUBuffer, GPUSize64, GPUBuffer, GPUSize64, GPUSize64?]) {
              Reflect.apply(encoder.copyBufferToBuffer, encoder, args);
              const size = typeof args[1] === 'number' ? args[4] ?? args[0].size - args[1] : args[2] ?? args[0].size;
              if (typeof size === 'number' && size >= 0 && Number.isSafeInteger(copyBytes + size)) {
                copyBytes += size;
              } else {
                unknownCopies++;
              }
            },
          },
        });
      },
      queue: facade({
        target: queue,
        overrides: {
          submit(commands) {
            queue.submit(commands);
            if (Array.isArray(commands)) {
              for (const command of commands) {
                const encoded = workByCommand.get(command);
                if (encoded && encoded.owner === active) {
                  const work = encoded.owner.work;
                  workByCommand.delete(command);
                  work.commandBuffers++;
                  work.computePasses += encoded.passes;
                  work.copyBytes += encoded.copyBytes;
                  work.unknownCopySizes += encoded.unknownCopies;
                }
                const slices = slicesByCommand.get(command);
                if (slices) {
                  slicesByCommand.delete(command);
                  for (const { page, index, used } of slices) {
                    if (page.owner !== active || !page.owner.recording || page.released) {
                      continue;
                    }
                    page.submitted.push({ offset: index * sliceBytes, size: used * pairBytes });
                    page.unsubmitted--;
                    readSealedPage({ page });
                  }
                }
              }
            }
          },
        },
      }),
    },
  });
}

export const TEST_ONLY = {
};
