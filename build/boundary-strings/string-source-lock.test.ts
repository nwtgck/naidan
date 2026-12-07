import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { withStringSourceWriteLock } from './string-source-lock';

let root: string;
let lockPath: string;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'naidan-strings-lock-'));
  lockPath = path.join(root, 'node_modules/.tmp/naidan-string-catalogs.lock');
  fs.mkdirSync(lockPath, { recursive: true });
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

it('recovers an empty lock', () => {
  expect(withStringSourceWriteLock({ root, run: () => fs.readdirSync(lockPath) })).toEqual([
    expect.stringMatching(/^owner-/u),
  ]);
  expect(fs.existsSync(lockPath)).toBe(false);
});

it('takes over a lock held by a dead process and releases it on failure', () => {
  fs.writeFileSync(path.join(lockPath, 'owner-123-old'), '');
  using kill = vi.spyOn(process, 'kill').mockImplementation(() => {
    throw Object.assign(new Error('No such process'), { code: 'ESRCH' });
  });
  expect(() => withStringSourceWriteLock({
    root,
    run: () => {
      throw new Error('write failed');
    },
  })).toThrow('write failed');
  expect(kill).toHaveBeenCalledWith(123, 0);
  expect(fs.existsSync(lockPath)).toBe(false);
});

it('preserves a live process lock when a contender times out', () => {
  const marker = 'owner-123-live';
  fs.writeFileSync(path.join(lockPath, marker), '');
  using kill = vi.spyOn(process, 'kill').mockReturnValue(true);
  using now = vi.spyOn(Date, 'now').mockReturnValue(31_000).mockReturnValueOnce(0);
  const run = vi.fn();
  expect(() => withStringSourceWriteLock({ root, run })).toThrow('String message writes are locked');
  expect(kill).toHaveBeenCalledWith(123, 0);
  expect(now).toHaveBeenCalled();
  expect(run).not.toHaveBeenCalled();
  expect(fs.readdirSync(lockPath)).toEqual([marker]);
});
