import type { IndexedZipArchive, IndexedZipFile } from './zip-archive';
import type { BackupContents, BackupDirectorySection, BackupEntry, BackupFileSection, BackupSection } from '@/storage/service/backup-types';

const backupDirectories = {
  workflowDocuments: 'experimental/workflows/documents/',
  workflowRuns: 'experimental/workflows/runs/',
  imageGeneration: 'experimental/image-generation/',
  volumes: 'volumes/',
} as const satisfies Record<BackupDirectorySection, string>;

const backupFiles = {
  modelGraph: 'experimental/experimental-model-graph-registry.json',
  rpcConnections: 'experimental/naidan-rpc-connections.json',
} as const satisfies Record<BackupFileSection, string>;

export interface BackupSectionEntry {
  readonly path: readonly string[],
  readonly file: IndexedZipFile,
}

export function backupDirectoryPath({ rootPath, section }: { rootPath: string, section: BackupDirectorySection }): string {
  return rootPath + backupDirectories[section];
}

export function backupFilePath({ rootPath, section }: { rootPath: string, section: BackupFileSection }): string {
  return rootPath + backupFiles[section];
}

function canonicalEntryPath({ file, legacyWrapperName }: { file: IndexedZipFile, legacyWrapperName: string | undefined }): string {
  const { name, isDirectory } = file;
  const relativeName = legacyWrapperName !== undefined && (name === legacyWrapperName || name.startsWith(legacyWrapperName + '/'))
    ? name.slice(legacyWrapperName.length)
    : name;
  if (isDirectory !== name.endsWith('/') || relativeName.includes('\\') || name.includes('\0') || /^[a-z]:/i.test(name)) {
    throw new Error('Invalid backup entry path: ' + name);
  }
  const path = isDirectory ? name.slice(0, -1) : name;
  if (path.split('/').some(part => part === '' || part === '.' || part === '..')) {
    throw new Error('Invalid backup entry path: ' + name);
  }
  // Including the separator makes a directory and its children adjacent when sorted.
  return path + '/';
}

export function readBackupEntries({ zip, archivePath }: {
  zip: IndexedZipArchive, archivePath: string,
}): readonly BackupSectionEntry[] | undefined {
  const isDirectory = archivePath.endsWith('/');
  const sectionPath = isDirectory ? archivePath : archivePath + '/';
  const sectionRootName = sectionPath.slice(0, -1);
  // Older exporters accepted backslashes in custom names. The wrapper is
  // matched literally and never written to storage, unlike its contents.
  const wrapperName = archivePath.split('/')[0];
  const legacyWrapperName = wrapperName?.startsWith('naidan-data-') && wrapperName.includes('\\') ? wrapperName : undefined;
  const belongsToSection = ({ file }: { file: IndexedZipFile }) =>
    file.name === sectionRootName || file.name.startsWith(sectionPath);
  if (!zip.entries.some(file => belongsToSection({ file }))) {
    return undefined;
  }

  const entriesByPath = new Map<string, 'file' | 'directory'>();
  const entries: BackupSectionEntry[] = [];
  for (const file of zip.entries) {
    const { name } = file;
    const directoryPath = name.endsWith('/') ? name : name + '/';
    if (!belongsToSection({ file }) && !sectionPath.startsWith(directoryPath)) {
      continue;
    }
    if (file.isSymbolicLink) {
      throw new Error('Symbolic links are not supported in backups: ' + name);
    }
    const path = canonicalEntryPath({ file, legacyWrapperName });
    if (!file.isDirectory && sectionPath.startsWith(path) && (isDirectory || path !== sectionPath)) {
      throw new Error('Backup file is used as a directory: ' + name);
    }
    if (file.isDirectory && file.uncompressedSize !== 0) {
      throw new Error('Backup directory has unexpected file content: ' + name);
    }
    const kind = file.isDirectory ? 'directory' : 'file';
    const previous = entriesByPath.get(path);
    if (previous === kind) {
      throw new Error('Duplicate backup entry: ' + name);
    }
    if (previous !== undefined) {
      throw new Error('Backup file and directory share a path: ' + path);
    }
    entriesByPath.set(path, kind);

    if (path === sectionPath && !isDirectory) {
      entries.push({ path: [], file });
    } else if (path.startsWith(sectionPath) && path !== sectionPath) {
      entries.push({ path: path.slice(sectionPath.length, -1).split('/'), file });
    }
  }

  const paths = [...entriesByPath.keys()].sort();
  for (const [index, path] of paths.entries()) {
    if (entriesByPath.get(path) === 'file' && paths[index + 1]?.startsWith(path)) {
      throw new Error('Backup file is used as a directory: ' + path);
    }
  }
  return entries;
}

/** An explicit empty directory produces an empty section. */
export function readBackupSection({ zip, rootPath, section }: {
  zip: IndexedZipArchive, rootPath: string, section: BackupDirectorySection,
}): readonly BackupSectionEntry[] | undefined {
  return readBackupEntries({ zip, archivePath: backupDirectoryPath({ rootPath, section }) });
}

export function readBackupArchiveFile({ zip, archivePath }: {
  zip: IndexedZipArchive, archivePath: string,
}): IndexedZipFile | undefined {
  const entries = readBackupEntries({ zip, archivePath });
  if (entries === undefined) {
    return undefined;
  }
  const entry = entries[0];
  if (entries.length !== 1 || entry === undefined || entry.path.length !== 0 || entry.file.isDirectory) {
    throw new Error('Expected a backup file at ' + archivePath);
  }
  return entry.file;
}

export function readBackupSectionFile({ zip, rootPath, section }: {
  zip: IndexedZipArchive, rootPath: string, section: BackupFileSection,
}): IndexedZipFile | undefined {
  return readBackupArchiveFile({ zip, archivePath: backupFilePath({ rootPath, section }) });
}

export function readBackupBinaryEntries({ zip, rootPath }: {
  zip: IndexedZipArchive, rootPath: string,
}): readonly BackupSectionEntry[] {
  return readBackupEntries({ zip, archivePath: rootPath + 'binary-objects/' }) ?? [];
}

function backupFile({ path, file }: { path: BackupSectionEntry['path'], file: IndexedZipFile }): Extract<BackupEntry, { kind: 'file' }> {
  return {
    path,
    kind: 'file',
    size: file.uncompressedSize,
    openStream: file.openStream,
    readText: file.readTextLimited,
  };
}

export function readBackupContents({ zip, rootPath }: { zip: IndexedZipArchive, rootPath: string }): BackupContents {
  const directories: Partial<Record<BackupDirectorySection, readonly BackupEntry[]>> = {};
  for (const section of Object.keys(backupDirectories) as BackupDirectorySection[]) {
    const entries = readBackupSection({ zip, rootPath, section });
    if (entries !== undefined) {
      directories[section] = entries.map(({ path, file }) => file.isDirectory
        ? { path, kind: 'directory' }
        : backupFile({ path, file }));
    }
  }

  const files: Partial<Record<BackupFileSection, Extract<BackupEntry, { kind: 'file' }>>> = {};
  for (const section of Object.keys(backupFiles) as BackupFileSection[]) {
    const file = readBackupSectionFile({ zip, rootPath, section });
    if (file !== undefined) {
      files[section] = backupFile({ path: [], file });
    }
  }
  return { directories, files };
}

export function listBackupSections({ contents }: { contents: BackupContents }): BackupSection[] {
  return [
    ...Object.keys(contents.directories) as BackupDirectorySection[],
    ...Object.keys(contents.files) as BackupFileSection[],
  ];
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
