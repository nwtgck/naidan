import { ensureStrings } from '@/strings';
import { ref, computed } from 'vue';
import type { FileExplorerWorkerClient } from '@/features/file-explorer/worker/types';
import type { FileExplorerEntry, SortConfig, ColumnPaneState, FileExplorerPathSegment } from '@/features/file-explorer/logic/types';
import { sortEntries, filterEntries } from '@/features/file-explorer/logic/utils';
import { isFileExplorerNotDirectoryError } from '@/features/file-explorer/logic/errors';

type NavigationResult = 'navigated' | 'not-directory' | 'failed';

function normalizeExplorerPath({ path }: { path: string }): string {
  if (!path || path === '/') {
    return '/';
  }
  return `/${path.split('/').filter(segment => segment.length > 0).join('/')}`;
}

function getParentPath({ path }: { path: string }): string {
  const normalizedPath = normalizeExplorerPath({ path });
  if (normalizedPath === '/') {
    return '/';
  }
  const segments = normalizedPath.slice(1).split('/');
  if (segments.length <= 1) {
    return '/';
  }
  return `/${segments.slice(0, -1).join('/')}`;
}

async function resolveDirectoryLoadError({ error }: { error: unknown }): Promise<string> {
  if (error instanceof DOMException && error.name === 'NotFoundError') {
    return await ensureStrings.fileExplorer__folder_is_no_longer_available();
  }
  return error instanceof Error ? error.message : String(error);
}

export function useFileExplorerNavigation({
  client,
  initialPath,
  sortConfig,
  filterQuery,
}: {
  client: FileExplorerWorkerClient,
  initialPath: string | undefined,
  sortConfig: { value: SortConfig },
  filterQuery: { value: string },
}) {
  const currentDirectoryPath = ref<string>(normalizeExplorerPath({ path: initialPath ?? '/' }));
  const currentDirectoryName = ref<string>('root');
  const currentDirectoryReadOnly = ref<boolean>(false);
  const pathSegments = ref<FileExplorerPathSegment[]>([]);
  const entries = ref<FileExplorerEntry[]>([]);
  const isLoading = ref(false);
  const loadError = ref<string | undefined>(undefined);
  const columnPanes = ref<ColumnPaneState[]>([]);
  // Selection updates clone panes, so request ownership is tracked per slot.
  const columnPaneRequests: Array<symbol | undefined> = [];
  let pendingVisibleLoads = 0;

  const sortedFilteredEntries = computed(() =>
    filterEntries({
      entries: sortEntries({ entries: entries.value, config: sortConfig.value }),
      query: filterQuery.value,
    }),
  );

  async function loadDirectory({
    path,
    errorMode,
  }: {
    path: string,
    errorMode: 'report' | 'silent',
  }): Promise<NavigationResult> {
    const normalizedPath = normalizeExplorerPath({ path });
    const visibleLoad = (() => {
      switch (errorMode) {
      case 'report': return true;
      case 'silent': return false;
      default: {
        const _exhaustiveCheck: never = errorMode;
        throw new Error(`Unhandled directory load error mode: ${_exhaustiveCheck}`);
      }
      }
    })();
    if (visibleLoad) {
      pendingVisibleLoads += 1;
      isLoading.value = true;
      loadError.value = undefined;
    }
    try {
      const response = await client.readDirectory({ path: normalizedPath });
      loadError.value = undefined;
      currentDirectoryPath.value = response.directoryPath;
      currentDirectoryName.value = response.directoryName;
      currentDirectoryReadOnly.value = response.readOnly;
      pathSegments.value = response.pathSegments;
      entries.value = response.entries;
      return 'navigated';
    } catch (error) {
      if (!visibleLoad && isFileExplorerNotDirectoryError({ error })) {
        return 'not-directory';
      }
      loadError.value = await ensureStrings.fileExplorer__failed_to_load_directory({
        errorMessage: await resolveDirectoryLoadError({ error }),
      });
      return 'failed';
    } finally {
      if (visibleLoad) {
        pendingVisibleLoads -= 1;
        isLoading.value = pendingVisibleLoads > 0;
      }
    }
  }

  async function loadColumnPane({
    paneIndex,
    path,
  }: {
    paneIndex: number,
    path: string,
  }): Promise<void> {
    const panes = [...columnPanes.value];
    const pane = panes[paneIndex];
    if (!pane || pane.path !== path) {
      return;
    }
    const request = Symbol();
    columnPaneRequests[paneIndex] = request;
    panes[paneIndex] = { ...pane, isLoading: true };
    columnPanes.value = panes;

    try {
      const response = await client.readDirectory({ path });
      const nextPanes = [...columnPanes.value];
      const target = nextPanes[paneIndex];
      if (columnPaneRequests[paneIndex] !== request || !target || target.path !== path || !target.isLoading) {
        return;
      }
      nextPanes[paneIndex] = {
        ...target,
        path: response.directoryPath,
        name: response.directoryName,
        readOnly: response.readOnly,
        entries: response.entries,
        isLoading: false,
      };
      columnPanes.value = nextPanes;
    } catch {
      const nextPanes = [...columnPanes.value];
      const target = nextPanes[paneIndex];
      if (columnPaneRequests[paneIndex] !== request || !target || target.path !== path || !target.isLoading) {
        return;
      }
      nextPanes[paneIndex] = {
        ...target,
        entries: [],
        isLoading: false,
      };
      columnPanes.value = nextPanes;
    }
  }

  function syncColumnPanesToPath(): void {
    const currentPath = currentDirectoryPath.value;
    const nextPanes: ColumnPaneState[] = pathSegments.value.map((segment, index, segments) => {
      const sameSlot = columnPanes.value[index]?.path === segment.path;
      if (!sameSlot || segment.path === currentPath) {
        columnPaneRequests[index] = undefined;
      }
      const existingPane = columnPanes.value.find(pane => pane.path === segment.path);
      const selectedEntryName = segments[index + 1]?.name ?? existingPane?.selectedEntryName;
      if (segment.path === currentPath) {
        return {
          path: currentPath,
          name: currentDirectoryName.value,
          readOnly: currentDirectoryReadOnly.value,
          entries: entries.value,
          selectedEntryName,
          isLoading: false,
        };
      }
      return {
        path: segment.path,
        name: segment.name,
        readOnly: existingPane?.readOnly ?? true,
        entries: existingPane?.entries ?? [],
        selectedEntryName,
        isLoading: sameSlot && (existingPane?.isLoading ?? false),
      };
    });
    columnPaneRequests.length = nextPanes.length;
    columnPanes.value = nextPanes;
    for (let i = 0; i < nextPanes.length; i += 1) {
      const pane = nextPanes[i]!;
      if (pane.path !== currentPath && pane.entries.length === 0 && !pane.isLoading) {
        void loadColumnPane({ paneIndex: i, path: pane.path });
      }
    }
  }

  function syncColumnPanesAfterNavigation({ result }: { result: NavigationResult }): void {
    switch (result) {
    case 'navigated':
      syncColumnPanesToPath();
      break;
    case 'not-directory':
    case 'failed':
      break;
    default: {
      const _exhaustiveCheck: never = result;
      throw new Error(`Unhandled navigation result: ${_exhaustiveCheck}`);
    }
    }
  }

  async function navigateToDirectory({ path }: { path: string }): Promise<void> {
    const result = await loadDirectory({ path, errorMode: 'report' });
    syncColumnPanesAfterNavigation({ result });
  }

  async function tryNavigateToDirectory({ path }: { path: string }): Promise<NavigationResult> {
    const result = await loadDirectory({ path, errorMode: 'silent' });
    syncColumnPanesAfterNavigation({ result });
    return result;
  }

  async function navigateUp(): Promise<void> {
    if (currentDirectoryPath.value === '/') {
      return;
    }
    await navigateToDirectory({ path: getParentPath({ path: currentDirectoryPath.value }) });
  }

  async function jumpToBreadcrumb({ index }: { index: number }): Promise<void> {
    const segment = pathSegments.value[index];
    if (!segment || segment.path === currentDirectoryPath.value) {
      return;
    }
    await navigateToDirectory({ path: segment.path });
  }

  async function refresh(): Promise<void> {
    const result = await loadDirectory({ path: currentDirectoryPath.value, errorMode: 'report' });
    switch (result) {
    case 'navigated':
      syncColumnPanesToPath();
      break;
    case 'not-directory':
    case 'failed':
      break;
    default: {
      const _exhaustiveCheck: never = result;
      throw new Error(`Unhandled navigation result: ${_exhaustiveCheck}`);
    }
    }
  }

  async function refreshColumnPanes({ paths }: { paths: ReadonlySet<string> }): Promise<void> {
    const current = currentDirectoryPath.value;
    columnPanes.value = columnPanes.value.map(pane => paths.has(pane.path) && pane.path === current
      ? { ...pane, entries: entries.value, readOnly: currentDirectoryReadOnly.value }
      : pane);
    await Promise.all(columnPanes.value.flatMap((pane, paneIndex) => paths.has(pane.path) && pane.path !== current
      ? [loadColumnPane({ paneIndex, path: pane.path })]
      : []));
  }

  async function selectColumnEntry({
    paneIndex,
    entryName,
  }: {
    paneIndex: number,
    entryName: string,
  }): Promise<void> {
    const pane = columnPanes.value[paneIndex];
    if (!pane) {
      return;
    }
    const entry = pane.entries.find(candidate => candidate.name === entryName);
    if (!entry) {
      return;
    }

    switch (entry.kind) {
    case 'directory':
      await navigateToDirectory({ path: entry.path });
      break;
    case 'file': {
      const panes = columnPanes.value.slice(0, paneIndex + 1);
      panes[paneIndex] = { ...pane, selectedEntryName: entryName };
      columnPaneRequests.length = panes.length;
      columnPanes.value = panes;
      break;
    }
    default: {
      const _exhaustiveCheck: never = entry.kind;
      throw new Error(`Unhandled entry kind: ${_exhaustiveCheck}`);
    }
    }
  }

  void loadDirectory({ path: currentDirectoryPath.value, errorMode: 'report' }).then((result) => {
    syncColumnPanesAfterNavigation({ result });
  });

  return {
    currentDirectoryPath,
    currentDirectoryName,
    currentDirectoryReadOnly,
    pathSegments,
    entries,
    sortedFilteredEntries,
    isLoading,
    loadError,
    columnPanes,
    navigateToDirectory,
    tryNavigateToDirectory,
    navigateUp,
    jumpToBreadcrumb,
    refresh,
    refreshColumnPanes,
    selectColumnEntry,
    loadColumnPane,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {
        loadDirectory,
        normalizeExplorerPath,
        getParentPath,
        resolveDirectoryLoadError,
      },
    }) || {}),
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
