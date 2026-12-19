import fs from 'node:fs';
import path from 'node:path';

import {
  INDEPENDENT_MESSAGE_LIMIT,
  INDEPENDENT_MESSAGE_SUFFIX,
  isPendingMessageGroup,
  isSettledMessageGroup,
  readIndependentMessages,
  type IndependentMessage,
} from './independent-messages.ts';
import {
  BOUNDARY_STRING_LOCALES,
  createBoundaryStringProjectPaths,
  readBoundaryStringMessageCatalog,
  type BoundaryStringMessageDefinition,
} from './message-catalog.ts';
import { withStringSourceWriteLock } from './string-source-lock.ts';

function declarationText({ message }: { message: IndependentMessage }): string {
  return message.sourceFile.text.slice(message.start, message.end).trim();
}

function nextGroup({ name }: { name: string | undefined }): string {
  const index = Number(name ?? '0') + 1;
  if (index >= 9999) {
    throw new Error('No numbered independent message groups remain.');
  }
  return String(index).padStart(4, '0');
}

type GroupSnapshot = { directory: string; files: ReadonlyMap<string, string> };

function sourceGroup({ directory, message }: { directory: string; message: BoundaryStringMessageDefinition }): GroupSnapshot {
  const files = new Map(BOUNDARY_STRING_LOCALES.map(locale => {
    const independent = message.modulesByLocale[locale].independent;
    if (independent === undefined) {
      throw new Error('Missing independent message source for ' + message.key + ' (' + locale + ').');
    }
    return [locale + INDEPENDENT_MESSAGE_SUFFIX, independent.sourceFile.text];
  }));
  return { directory, files };
}

function matchesGroup({ directory, files }: { directory: string; files: GroupSnapshot['files'] }): boolean {
  if (!fs.lstatSync(directory, { throwIfNoEntry: false })?.isDirectory()) {
    return false;
  }
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  return entries.length === files.size && entries.every(entry =>
    entry.isFile() && files.has(entry.name) && fs.readFileSync(path.join(directory, entry.name), 'utf8') === files.get(entry.name));
}

function assertGroup({ directory, files }: { directory: string; files: GroupSnapshot['files'] }): void {
  if (!matchesGroup({ directory, files })) {
    throw new Error('String message files changed during repacking: ' + directory);
  }
}

function restoreGroup({ directory, backup }: { directory: string; backup: string }): void {
  if (fs.lstatSync(directory, { throwIfNoEntry: false }) !== undefined) {
    throw new Error('A message directory was recreated during repacking: ' + directory);
  }
  fs.renameSync(backup, directory);
}

function planGroupUpdates({ directory, existing, added }: {
  directory: string;
  existing: readonly BoundaryStringMessageDefinition[];
  added: readonly BoundaryStringMessageDefinition[];
}): GroupSnapshot {
  const files = new Map(BOUNDARY_STRING_LOCALES.map(locale => {
    const filePath = path.join(directory, locale + INDEPENDENT_MESSAGE_SUFFIX);
    const previous = existing[0]?.modulesByLocale[locale].independent?.sourceFile.text;
    const independent = ({ modulesByLocale, key }: BoundaryStringMessageDefinition) => {
      const message = modulesByLocale[locale].independent;
      if (message === undefined) {
        throw new Error(`Missing independent definition for ${key} (${locale}).`);
      }
      return message;
    };
    const additions = added.map(definition => declarationText({ message: independent(definition) }));
    const content = [previous?.trimEnd(), ...additions].filter(text => text !== undefined).join('\n\n') + '\n';
    const parsed = readIndependentMessages({ filePath, source: content });
    for (const message of [...existing, ...added]) {
      const output = parsed.get(message.key);
      if (output === undefined || declarationText({ message: output }) !== declarationText({ message: independent(message) })) {
        throw new Error(`Repacking would change the source of ${message.key} (${locale}).`);
      }
    }
    return [path.basename(filePath), content];
  }));
  return { directory, files };
}

export function repackIndependentMessages({ root }: { root: string }): number {
  return withStringSourceWriteLock({ root, run: () => repackLocked({ root }) });
}

function repackLocked({ root }: { root: string }): number {
  const paths = createBoundaryStringProjectPaths({ root });
  const directory = paths.messagesDirectoryPath;
  const stringsDirectory = path.dirname(directory);
  if (fs.existsSync(stringsDirectory)) {
    for (const entry of fs.readdirSync(stringsDirectory, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.startsWith('.strings-repack-')) {
        const scratch = path.join(stringsDirectory, entry.name);
        if (fs.readdirSync(scratch).some(name => name.startsWith('input-') || name.startsWith('rollback-'))) {
          throw new Error('Resolve the previous repacking before trying again. Recovery files: ' + scratch);
        }
      }
    }
  }
  const { messages } = readBoundaryStringMessageCatalog({ root, paths });
  const pending = messages.filter(message => isPendingMessageGroup({ name: path.basename(path.dirname(message.modulesByLocale.en.filePath)) }));
  if (pending.length === 0) {
    return 0;
  }

  const pendingSources = new Map<string, GroupSnapshot>();
  for (const message of pending) {
    const source = path.dirname(message.modulesByLocale.en.filePath);
    if (!pendingSources.has(source)) {
      pendingSources.set(source, sourceGroup({ directory: source, message }));
    }
  }
  let group = messages.map(message => path.basename(path.dirname(message.modulesByLocale.en.filePath)))
    .filter(name => isSettledMessageGroup({ name })).sort().at(-1);
  const lastDirectory = group === undefined ? undefined : path.join(directory, group);
  let existing = messages.filter(message => path.dirname(message.modulesByLocale.en.filePath) === lastDirectory);
  const lastMessage = existing[0];
  const originalTail = lastDirectory !== undefined && lastMessage !== undefined && existing.length < INDEPENDENT_MESSAGE_LIMIT
    ? sourceGroup({ directory: lastDirectory, message: lastMessage }) : undefined;
  if (group === undefined || originalTail === undefined) {
    group = nextGroup({ name: group });
    existing = [];
  }

  const output: GroupSnapshot[] = [];
  let consumed = 0;
  while (consumed < pending.length) {
    const added = pending.slice(consumed, consumed + INDEPENDENT_MESSAGE_LIMIT - existing.length);
    output.push(planGroupUpdates({ directory: path.join(directory, group), existing, added }));
    consumed += added.length;
    if (consumed < pending.length) {
      group = nextGroup({ name: group });
      existing = [];
    }
  }

  const inputs = [...pendingSources.values()];
  if (originalTail !== undefined) {
    inputs.push(originalTail);
  }
  applyGroupUpdates({ paths, root, inputs, output });
  return pending.length;
}

function applyGroupUpdates({ paths, root, inputs, output }: {
  paths: ReturnType<typeof createBoundaryStringProjectPaths>;
  root: string;
  inputs: readonly GroupSnapshot[];
  output: readonly GroupSnapshot[];
}): void {
  const scratch = fs.mkdtempSync(path.join(path.dirname(paths.messagesDirectoryPath), '.strings-repack-'));
  const captured: { snapshot: GroupSnapshot; backup: string }[] = [];
  const published: GroupSnapshot[] = [];
  let safeToRemoveScratch = false;
  try {
    const staged = output.map((snapshot, index) => {
      const directory = path.join(scratch, 'output-' + index);
      fs.mkdirSync(directory);
      for (const [name, content] of snapshot.files) {
        fs.writeFileSync(path.join(directory, name), content, 'utf8');
      }
      return { snapshot, directory };
    });

    for (const snapshot of inputs) {
      assertGroup(snapshot);
    }
    for (const [index, snapshot] of inputs.entries()) {
      const backup = path.join(scratch, 'input-' + index + '-' + path.basename(snapshot.directory));
      fs.renameSync(snapshot.directory, backup);
      captured.push({ snapshot, backup });
      // Verify what was actually moved, including a save after the earlier check.
      assertGroup({ directory: backup, files: snapshot.files });
    }
    for (const { snapshot, directory } of staged) {
      restoreGroup({ directory: snapshot.directory, backup: directory });
      published.push(snapshot);
    }
    readBoundaryStringMessageCatalog({ root, paths });
    for (const snapshot of published) {
      assertGroup(snapshot);
    }
    for (const { snapshot, backup } of captured) {
      assertGroup({ directory: backup, files: snapshot.files });
    }
    safeToRemoveScratch = true;
  } catch (error) {
    const failures: unknown[] = [error];
    for (const [index, snapshot] of published.entries()) {
      const displaced = path.join(scratch, 'rollback-' + index);
      try {
        fs.renameSync(snapshot.directory, displaced);
        if (!matchesGroup({ directory: displaced, files: snapshot.files })) {
          restoreGroup({ directory: snapshot.directory, backup: displaced });
          failures.push(new Error('A repacked directory was edited during rollback: ' + snapshot.directory));
        }
      } catch (rollbackError) {
        failures.push(rollbackError);
      }
    }
    for (const { snapshot, backup } of captured) {
      try {
        restoreGroup({ directory: snapshot.directory, backup });
      } catch (rollbackError) {
        failures.push(rollbackError);
      }
    }
    if (failures.length > 1) {
      throw new AggregateError(failures, 'Repacking conflicted with another change. Recovery files: ' + scratch);
    }
    safeToRemoveScratch = true;
    throw error;
  } finally {
    if (safeToRemoveScratch) {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
  }
}
