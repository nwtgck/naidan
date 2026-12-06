// Loaded only by the production-schedule variant of an inference diagnostic.
// Record timestamps on the passes the renderer already encodes. Keep the
// original command buffers, queue submits and native completion waits.
const pairsPerEncoder = 32;
const maximumLivePages = 16;
const pairBytes = 2 * BigUint64Array.BYTES_PER_ELEMENT;
const readbackTimeoutMs = 2000;
export const productionPassLabel = 'profile_production_pass';

export type ProductionGpuWork = {
  commandBuffers: number,
  computePasses: number,
  copyBytes: number,
  unknownCopySizes: number,
  mapRequests: number,
  unobservedMapBuffers: number,
};

type Capture = {
  pages: Set<Page>,
  dropped: number,
  errors: number,
  work: ProductionGpuWork,
  device?: GPUDevice,
};
type Page = {
  owner: Capture,
  queries: GPUQuerySet,
  resolve: GPUBuffer,
  readback: GPUBuffer,
  used: number,
  pending?: Promise<void>,
  released: boolean,
};
let active: Capture | undefined;

function captureFor({ device }: { device: GPUDevice }): Capture | undefined {
  if (active && (active.device === undefined || active.device === device)) {
    active.device = device;
    return active;
  }
  return undefined;
}

function retire({ page }: { page: Page }): void {
  if (!page.released) {
    page.released = true;
    page.owner.pages.delete(page);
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

export function beginProductionPassCapture() {
  const owner: Capture = {
    pages: new Set(),
    dropped: 0,
    errors: 0,
    work: { commandBuffers: 0, computePasses: 0, copyBytes: 0, unknownCopySizes: 0, mapRequests: 0, unobservedMapBuffers: 0 },
  };
  active = owner;
  const finish = () => {
    if (active === owner) {
      active = undefined;
    }
    for (const page of owner.pages) {
      try {
        retire({ page });
      } catch {
        owner.errors++;
      }
    }
    return { dropped: owner.dropped, errors: owner.errors };
  };
  return {
    finish,
    snapshot: (): ProductionGpuWork => ({ ...owner.work }),
    async drain({ signal }: { signal: AbortSignal | undefined }): Promise<void> {
      const pending = [...owner.pages].flatMap(page => page.pending ? [page.pending] : []);
      if (!pending.length || signal?.aborted) {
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

function makePage({ device, owner }: { device: GPUDevice, owner: Capture }): Page {
  const queries = device.createQuerySet({ type: 'timestamp', count: pairsPerEncoder * 2 });
  const size = pairsPerEncoder * pairBytes;
  let resolve: GPUBuffer | undefined;
  try {
    // QUERY_RESOLVE | COPY_SRC and MAP_READ | COPY_DST. Use the WebGPU bit
    // values so the observer also runs with the Node native adapter fixtures.
    resolve = device.createBuffer({ size, usage: 0x0204 });
    const readback = device.createBuffer({ size, usage: 0x0009 });
    const page: Page = { owner, queries, resolve, readback, used: 0, released: false };
    owner.pages.add(page);
    return page;
  } catch (error) {
    resolve?.destroy();
    queries.destroy();
    throw error;
  }
}

async function readPage({ page }: { page: Page }): Promise<void> {
  const size = page.used * pairBytes;
  try {
    await page.readback.mapAsync(1, 0, size);
    if (!page.released) {
      try {
        // The existing timestamp observer reads the same mapped range. Keep
        // this data in that observer rather than exporting another raw stream.
        page.readback.getMappedRange(0, size);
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
  const pagesByCommand = new WeakMap<GPUCommandBuffer, Page>();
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
        let page: Page | undefined;
        return facade({
          target: encoder,
          overrides: {
            beginComputePass(passDescriptor) {
              const owner = commandOwner === active ? commandOwner : undefined;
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
                  owner.dropped++;
                  return encoder.beginComputePass(passDescriptor);
                }
              }
              try {
                if (!page && owner.pages.size < maximumLivePages) {
                  page = makePage({ device, owner });
                }
              } catch {
                owner.errors++;
              }
              if (!page || page.owner !== owner || page.released || page.used >= pairsPerEncoder) {
                owner.dropped++;
                return encoder.beginComputePass(passDescriptor);
              }
              const begin = page.used * 2;
              const pass = encoder.beginComputePass({
                label: productionPassLabel,
                timestampWrites: {
                  querySet: page.queries,
                  beginningOfPassWriteIndex: begin,
                  endOfPassWriteIndex: begin + 1,
                },
              });
              page.used++;
              return pass;
            },
            finish(commandDescriptor) {
              const capture = page && !page.released && page.owner === active && page.used ? page : undefined;
              if (capture) {
                encoder.resolveQuerySet(capture.queries, 0, capture.used * 2, capture.resolve, 0);
                encoder.copyBufferToBuffer(capture.resolve, 0, capture.readback, 0, capture.used * pairBytes);
              }
              const command = encoder.finish(commandDescriptor);
              if (capture) {
                pagesByCommand.set(command, capture);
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
                const page = pagesByCommand.get(command);
                if (page && page.owner === active && !page.released) {
                  pagesByCommand.delete(command);
                  page.pending = readPage({ page });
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
