import type { IndexedDbHandleRequests, IndexedDbLocation } from '@/00-format/indexed-db-records';

/** Opens the declared database and creates its initial store when required. */
export function openIndexedDb({ location }: { location: IndexedDbLocation }): IDBOpenDBRequest {
  const request = indexedDB.open(location.name, location.version);
  request.onupgradeneeded = () => {
    const database = request.result;
    const { name, options } = location.store;
    if (!database.objectStoreNames.contains(name)) {
      database.createObjectStore(name, options);
    }
  };
  return request;
}

type RunHandleRequest = <T>({ location, mode, start }: {
  location: IndexedDbLocation,
  mode: 'readonly' | 'readwrite',
  start({ store }: { store: IDBObjectStore }): IDBRequest<T>,
}) => Promise<unknown>;

export function indexedDbHandleRequests({ run }: { run: RunHandleRequest }): IndexedDbHandleRequests {
  return {
    read({ location, key }) {
      return run({ location, mode: 'readonly', start: ({ store }) => store.get(key) });
    },
    write({ location, key, handle }) {
      return run({ location, mode: 'readwrite', start: ({ store }) => store.put(handle(), key) });
    },
    delete({ location, key }) {
      return run({ location, mode: 'readwrite', start: ({ store }) => store.delete(key) });
    },
  };
}

async function openExistingIndexedDb({ name }: { name: string }): Promise<IDBDatabase | undefined> {
  if (typeof indexedDB === 'undefined') {
    return undefined;
  }
  return new Promise<IDBDatabase | undefined>((resolve, reject) => {
    // Opening without a version leaves an existing database unchanged. Aborting
    // the initial upgrade leaves an absent database unchanged as well.
    const request = indexedDB.open(name);
    let absent = false;
    request.onupgradeneeded = () => {
      absent = true;
      request.transaction!.abort();
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      if (absent && request.error?.name === 'AbortError') {
        resolve(undefined);
      } else {
        reject(request.error);
      }
    };
  });
}

/** Reads an opaque handle without persisting a new IndexedDB database. */
export async function readExistingIndexedDbHandle({ location, key }: { location: IndexedDbLocation, key: string }): Promise<unknown> {
  const database = await openExistingIndexedDb({ name: location.name });
  if (database === undefined) {
    return undefined;
  }
  try {
    return await new Promise((resolve, reject) => {
      const request = database.transaction(location.store.name, 'readonly').objectStore(location.store.name).get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
}

export async function deleteIndexedDbHandle({ location, key }: { location: IndexedDbLocation, key: string }): Promise<void> {
  const database = await openExistingIndexedDb({ name: location.name });
  if (database === undefined) {
    return;
  }
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(location.store.name, 'readwrite');
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error ?? new Error('Could not detach the linked folder'));
      transaction.objectStore(location.store.name).delete(key);
    });
  } finally {
    database.close();
  }
}

/** The original host-volume driver settles on request success. */
export const indexedDbRequestSuccessHandles = indexedDbHandleRequests({
  async run({ location, mode, start }) {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = openIndexedDb({ location });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(location.store.name, mode);
      const request = start({ store: transaction.objectStore(location.store.name) });
      request.onsuccess = () => {
        switch (mode) {
        case 'readonly':
          resolve(request.result);
          return;
        case 'readwrite':
          resolve(undefined);
          return;
        default: {
          const _ex: never = mode;
          throw new Error(`Unhandled IndexedDB mode: ${_ex}`);
        }
        }
      };
      request.onerror = () => reject(request.error);
    });
  },
});

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
