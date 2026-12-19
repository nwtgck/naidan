import type {
  FileExplorerRemoteMount,
  FileExplorerRootDescriptor,
  FileExplorerZipUploadPlacement,
  FileExplorerZipUploadPreviewEntry,
  FileExplorerZipUploadPreviewSummary,
  FileViewFormat,
} from '@/features/file-explorer/worker/types';
import type { FileViewKind } from './file-view';
import type { AllowedHtml } from '@/logic/security/allowedHtml';

export type EntryKind = 'file' | 'directory';
export type MimeCategory = 'text' | 'image' | 'video' | 'audio' | 'binary';
export type ViewMode = 'icon' | 'list' | 'column';
export type SortField = 'name' | 'size' | 'dateModified' | 'type';
export type SortDirection = 'ascending' | 'descending';
export type PreviewVisibility = 'visible' | 'hidden';
export interface FileExplorerProps {
  root: FileExplorerRootDescriptor,
  remoteMounts?: readonly FileExplorerRemoteMount[],
  initialViewMode: ViewMode,
  initialPreviewVisibility: PreviewVisibility,
  initialPath: string[] | undefined,
  /** When true, the explorer starts in locked mode (write operations disabled). */
  initialLocked: boolean,
}
export type ClipboardOperation = 'cut' | 'copy';
export type PathBarMode = 'breadcrumb' | 'editable';
export type RenameState = 'idle' | 'renaming';


export type FileExplorerListEntryAppearance =
  | 'default'
  | 'selected'
  | 'focused'
  | 'planned'
  | 'warning'
  | 'blocked';

export type ZipUploadPhase = 'idle' | 'analyzing' | 'configuring' | 'uploading';

export interface ZipUploadState {
  visibility: 'visible' | 'hidden',
  phase: ZipUploadPhase,
  currentFileName: string | undefined,
  currentFileSize: number | undefined,
  targetDirectoryPath: string,
  currentZipIndex: number,
  totalZipCount: number,
  extractability: 'extractable' | 'not_extractable' | undefined,
  singleRootDirectoryName: string | undefined,
  placement: FileExplorerZipUploadPlacement,
  previewRelativePath: string,
  previewPathSegments: Array<{ name: string, relativePath: string }>,
  previewEntries: FileExplorerZipUploadPreviewEntry[],
  previewSummary: FileExplorerZipUploadPreviewSummary,
  errorMessage: string | undefined,
}

export interface FileExplorerUploadController {
  readonly state: ZipUploadState,
  begin({ files }: { files: FileList | File[] }): Promise<void>,
  setPlacement({ placement }: { placement: FileExplorerZipUploadPlacement }): Promise<void>,
  navigatePreview({ relativePath }: { relativePath: string }): Promise<void>,
  confirm(): Promise<void>,
  close(): Promise<void>,
  dispose(): void,
  readonly TEST_ONLY: Record<never, never>,
}

export type DirectoryDownloadSuggestion = {
  relativePath: string,
  name: string,
  kind: EntryKind,
};

export type DirectoryDownloadExclusion = DirectoryDownloadSuggestion;
export type DirectoryDownloadVisibility = 'visible' | 'hidden';
export type DirectoryArchiveCreationStatus = 'idle' | 'creating';
export type DirectoryArchiveSuggestionStatus = 'idle' | 'loading' | 'ready' | 'error';
export type DirectoryArchiveSuggestionResultState = 'complete' | 'truncated';

export interface DirectoryDownloadState {
  visibility: DirectoryDownloadVisibility,
  target: { path: string, name: string } | undefined,
  archiveName: string,
  exclusions: DirectoryDownloadExclusion[],
  query: string,
  querySuggestion: DirectoryDownloadSuggestion | undefined,
  suggestions: DirectoryDownloadSuggestion[],
  suggestionStatus: DirectoryArchiveSuggestionStatus,
  suggestionResultState: DirectoryArchiveSuggestionResultState,
  selectedSuggestionIndex: number | undefined,
  creationStatus: DirectoryArchiveCreationStatus,
}

export interface FileExplorerDirectoryDownloadController {
  readonly state: DirectoryDownloadState,
  open({ target }: { target: { path: string, name: string } }): void,
  close(): Promise<void>,
  setArchiveName({ value }: { value: string }): void,
  setQuery({ value }: { value: string }): void,
  openSuggestions(): void,
  closeSuggestions(): void,
  selectSuggestion({ index }: { index: number }): void,
  moveSuggestionSelection({ direction }: { direction: 'previous' | 'next' }): void,
  applySelectedSuggestion(): void,
  applySuggestion({ suggestion }: { suggestion: DirectoryDownloadSuggestion }): void,
  addQueryExclusion(): void,
  addExclusion({ suggestion }: { suggestion: DirectoryDownloadSuggestion }): void,
  removeExclusion({ relativePath }: { relativePath: string }): void,
  confirm(): Promise<void>,
  dispose(): void,
  readonly TEST_ONLY: Record<never, never>,
}

export interface FileExplorerEntry {
  path: string,
  name: string,
  kind: EntryKind,
  handle?: FileSystemHandle | undefined,
  directory?: string | undefined,
  size: number | undefined,
  lastModified: number | undefined,
  extension: string,
  mimeCategory: MimeCategory,
  readOnly: boolean,
  canNavigate: boolean,
  canMutate: boolean,
}

export interface SortConfig {
  field: SortField,
  direction: SortDirection,
}

export interface SelectionState {
  selectedNames: Set<string>,
  anchorName: string | undefined,
  focusName: string | undefined,
}

export type SelectionAction =
  | { type: 'single', name: string }
  | { type: 'toggle', name: string }
  | { type: 'range', name: string, allEntries: FileExplorerEntry[] }
  | { type: 'all', allEntries: FileExplorerEntry[] }
  | { type: 'clear' };

export interface ColumnPaneState {
  path: string,
  name: string,
  readOnly: boolean,
  entries: FileExplorerEntry[],
  selectedEntryName: string | undefined,
  isLoading: boolean,
}

export type FileExplorerTreeMenuEvent = {
  event: MouseEvent,
  entry: FileExplorerEntry,
  directoryPath: string,
  directoryReadOnly: boolean,
  open: () => void,
};

export type FileExplorerTreeMenu = {
  directoryPath: string,
  directoryReadOnly: boolean,
  open: () => void,
  runMutation: ({ paths, mutate }: { paths: readonly string[], mutate: () => Promise<void> }) => Promise<void>,
  onMutation: ({ paths }: { paths: readonly string[] }) => void,
};

export type ContextMenuTarget =
  | { kind: 'entry', entry: FileExplorerEntry, selectedEntries: FileExplorerEntry[], tree?: FileExplorerTreeMenu }
  | { kind: 'background' };

export interface ContextMenuState {
  visibility: 'visible' | 'hidden',
  x: number,
  y: number,
  target: ContextMenuTarget,
}

export interface ClipboardState {
  operation: ClipboardOperation | undefined,
  sourceDirectoryPath: string | undefined,
  sourceDirectory?: string | undefined,
  entries: FileExplorerEntry[],
}

export interface FileExplorerBinaryPreview {
  bytes: Uint8Array<ArrayBuffer>,
  partial: boolean,
  size?: number | undefined,
  lastModified?: number | undefined,
  rangeReadable?: boolean | undefined,
}

export interface PreviewState {
  visibility: PreviewVisibility,
  entry: FileExplorerEntry | undefined,
  rawTextContent?: string | undefined,
  textContent: string | undefined,
  highlightedHtml: AllowedHtml | undefined,
  objectUrl: string | undefined,
  jsonFormatMode: 'formatted' | 'raw',
  loadingState: 'idle' | 'loading' | 'loaded' | 'error',
  errorMessage: string | undefined,
  oversized: boolean,
  partial?: boolean,
  modelFile?: Blob | undefined,
  binaryPreview?: FileExplorerBinaryPreview | undefined,
  kind?: FileViewKind | undefined,
  format?: FileViewFormat | undefined,
}

export type DragState =
  | { status: 'idle' }
  | { status: 'dragging', entries: FileExplorerEntry[], sourceDirectoryPath: string }
  | { status: 'over-target', targetEntryName: string };

export type ContextMenuAction =
  | 'open'
  | 'rename'
  | 'delete'
  | 'copy'
  | 'cut'
  | 'paste'
  | 'download'
  | 'newFile'
  | 'newFolder'
  | 'getInfo'
  | 'selectAll';

export interface StatusBarInfo {
  totalItems: number,
  selectedCount: number,
  totalSize: number,
  selectedSize: number,
}

export interface FileExplorerPathSegment {
  name: string,
  path: string,
  kind: 'root' | 'directory' | 'archive',
}

export interface FileExplorerContext {
  root: FileExplorerRootDescriptor,
  currentDirectoryPath: string,
  pathSegments: FileExplorerPathSegment[],
  navigateToDirectory: ({ path }: { path: string }) => Promise<void>,
  navigateUp: () => Promise<void>,
  jumpToBreadcrumb: ({ index }: { index: number }) => Promise<void>,
  refresh: () => Promise<void>,

  entries: FileExplorerEntry[],
  sortedFilteredEntries: FileExplorerEntry[],
  isLoading: boolean,
  loadError: string | undefined,

  viewMode: ViewMode,
  setViewMode: ({ mode }: { mode: ViewMode }) => void,

  sortConfig: SortConfig,
  toggleSortField: ({ field }: { field: SortField }) => void,

  filterQuery: string,
  setFilterQuery: ({ query }: { query: string }) => void,

  selectionState: SelectionState,
  selectedEntries: FileExplorerEntry[],
  applySelection: ({ action }: { action: SelectionAction }) => void,
  moveFocus: ({ direction, extend }: { direction: 'prev' | 'next', extend: boolean }) => void,

  newFileDirectoryPath: string | undefined,
  openNewFile: () => void,
  closeNewFile: () => void,
  createFile: ({ name, blob }: { name: string, blob: Blob }) => Promise<boolean>,
  createFolder: ({ name }: { name: string }) => Promise<void>,
  deleteEntries: ({ entries }: { entries: FileExplorerEntry[] }) => Promise<void>,
  renameEntry: ({ entry, newName }: { entry: FileExplorerEntry, newName: string }) => Promise<void>,
  moveEntries: ({ entries, targetPath }: { entries: FileExplorerEntry[], targetPath: string }) => Promise<void>,
  copyEntriesToDir: ({ entries, targetPath }: { entries: FileExplorerEntry[], targetPath: string }) => Promise<void>,
  downloadEntry: ({ entry }: { entry: FileExplorerEntry }) => Promise<void>,
  uploadFiles: ({ files }: { files: FileList | File[] }) => Promise<void>,
  upload: FileExplorerUploadController,

  renamingEntryName: string | undefined,
  startRename: ({ entry }: { entry: FileExplorerEntry }) => void,
  cancelRename: () => void,

  previewState: PreviewState,
  openEntry: ({ entry }: { entry: FileExplorerEntry }) => Promise<void>,
  loadPreview: ({ entry }: { entry: FileExplorerEntry }) => Promise<void>,
  loadPreviewForced: ({ entry }: { entry: FileExplorerEntry }) => Promise<void>,
  clearPreview: () => void,
  togglePreviewVisibility: () => void,
  toggleJsonFormat: () => void,

  contextMenuState: ContextMenuState,
  showContextMenu: ({ event, target }: { event: MouseEvent, target: ContextMenuTarget }) => void,
  hideContextMenu: () => void,
  executeContextAction: ({ action }: { action: ContextMenuAction }) => Promise<void>,

  clipboardState: ClipboardState,
  clipboardCut: ({ entries }: { entries: FileExplorerEntry[] }) => void,
  clipboardCopy: ({ entries }: { entries: FileExplorerEntry[] }) => void,
  clipboardPaste: () => Promise<void>,

  dragState: DragState,
  onDragStart: ({ event, entries }: { event: DragEvent, entries: FileExplorerEntry[] }) => void,
  onDragOverEntry: ({ event, entry }: { event: DragEvent, entry: FileExplorerEntry }) => void,
  onDragLeaveEntry: () => void,
  onDropEntry: ({ entry }: { entry: FileExplorerEntry }) => Promise<void>,
  onDragEnd: () => void,

  readOnly: boolean,
  readOnlyReason: 'lock' | 'source' | undefined,
  isDeletionOnly: ({ path }: { path: string }) => boolean,

  isLocked: boolean,
  toggleLock: () => void,

  columnPanes: ColumnPaneState[],
  selectColumnEntry: ({ paneIndex, entryName }: { paneIndex: number, entryName: string }) => Promise<void>,

  directoryDownload: FileExplorerDirectoryDownloadController,

  statusBarInfo: StatusBarInfo,
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
