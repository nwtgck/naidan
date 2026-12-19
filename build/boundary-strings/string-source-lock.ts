import fs from 'node:fs';
import path from 'node:path';

function hasCode({ error, codes }: { error: unknown; codes: readonly string[] }): boolean {
  return error instanceof Error && 'code' in error && typeof error.code === 'string' && codes.includes(error.code);
}

function removeIfEmpty({ directory }: { directory: string }): void {
  try {
    fs.rmdirSync(directory);
  } catch (error) {
    // Another writer can already have installed a populated lock directory.
    if (!hasCode({ error, codes: ['ENOENT', 'ENOTEMPTY', 'EEXIST'] })) {
      throw error;
    }
  }
}

function removeExpiredLock({ lockPath }: { lockPath: string }): void {
  let entries: string[];
  try {
    entries = fs.readdirSync(lockPath);
  } catch (error) {
    if (hasCode({ error, codes: ['ENOENT'] })) {
      return;
    }
    throw error;
  }
  const [marker, extra] = entries;
  if (marker === undefined) {
    // Also recover empty lock directories left by the previous implementation.
    removeIfEmpty({ directory: lockPath });
    return;
  }
  const pid = Number(/^owner-(\d+)-/u.exec(marker)?.[1]);
  if (extra !== undefined || !Number.isSafeInteger(pid) || pid <= 0) {
    return;
  }
  try {
    process.kill(pid, 0);
    return;
  } catch (error) {
    if (!hasCode({ error, codes: ['ESRCH'] })) {
      return;
    }
  }
  // The marker identifies this acquisition. If a contender already replaced
  // it, this path is absent and the new, populated lock cannot be removed.
  fs.rmSync(path.join(lockPath, marker), { force: true });
  removeIfEmpty({ directory: lockPath });
}

export function withStringSourceWriteLock<Result>({ root, run }: { root: string; run: () => Result }): Result {
  const directory = path.join(root, 'node_modules/.tmp');
  fs.mkdirSync(directory, { recursive: true });
  const lockPath = path.join(directory, 'naidan-string-catalogs.lock');
  const candidate = fs.mkdtempSync(path.join(directory, '.strings-lock-'));
  const marker = `owner-${process.pid}-${path.basename(candidate)}`;
  const deadline = Date.now() + 30_000;
  const wait = new Int32Array(new SharedArrayBuffer(4));
  let acquired = false;
  try {
    fs.writeFileSync(path.join(candidate, marker), '');
    for (;;) {
      try {
        // The owner marker becomes visible atomically with the lock itself.
        fs.renameSync(candidate, lockPath);
        acquired = true;
        break;
      } catch (error) {
        if (!hasCode({ error, codes: ['EEXIST', 'ENOTEMPTY'] })
          && !(hasCode({ error, codes: ['EPERM', 'EACCES'] }) && fs.existsSync(lockPath))) {
          throw error;
        }
        removeExpiredLock({ lockPath });
        if (Date.now() >= deadline) {
          throw new Error(`String message writes are locked: ${lockPath}`);
        }
        Atomics.wait(wait, 0, 0, 50);
      }
    }
    return run();
  } finally {
    if (acquired) {
      fs.rmSync(path.join(lockPath, marker), { force: true });
      removeIfEmpty({ directory: lockPath });
    } else {
      fs.rmSync(candidate, { recursive: true, force: true });
    }
  }
}
