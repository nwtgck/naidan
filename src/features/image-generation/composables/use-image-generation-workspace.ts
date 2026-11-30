import { useImageComposition } from '@/features/image-generation/composition/use-image-composition';
import { resolveImageCompositionDraft } from '@/features/image-generation/composition/draft';
import { validateImageGenerationInputs } from '@/features/image-generation/composition/input';
import { runImageGenerationOperation, type ImageOperationProgress } from '@/features/image-generation/session/operation-runner';
import { withImageOperationExecution } from '@/features/image-generation/session/operation-lock';
import { protectImageOperationSaves } from '@/features/image-generation/session/operation-saves';
import { imagePendingOperations } from '@/features/image-generation/session/pending-operations';
import { listImageGenerationOperations } from '@/storage/service/image-generation/operations';
import type { ImageGenerationOperation } from '@/01-models/image-generation';
import { compareImageGenerationSessions } from '@/01-models/image-generation';
import { isRemoteImageRuntime } from '@/01-models/image-generation-remote';
import { imagePendingSessionUses } from '@/features/image-generation/session/pending-session-uses';
import { useImageSessionPresentation } from './use-image-session-presentation';
import { createImageTranslationMemory } from '@/features/image-generation/translation/memory';
import { type Ref, computed, onMounted, onScopeDispose, ref, shallowRef, watch } from 'vue';
import { storageService } from '@/storage/service';
import * as persistence from '@/storage/service/image-generation';
import { listImageGenerationRunAssets, setImageGenerationAssetState } from '@/storage/service/image-generation-curation';
import type { ImageGenerationStoreAccess } from '@/storage/service/image-generation';
import { generateId } from '@/01-models/id';
import { idToRaw } from '@/01-models/ids';
import type { BinaryObjectId, ChatId, ImageGenerationAssetId, ImageGenerationRunId, ImageGenerationDraftRevisionId, ImageGenerationSessionId, ImageGenerationTagId } from '@/01-models/ids';
import type { ImageGenerationAsset, ImageGenerationAssetPage, ImageGenerationCatalog, ImageGenerationSessionDraft, ImageGenerationRun, ImageGenerationRunSummary, ImageGenerationSession, ImageGenerationSource, ImageGenerationTagReference, ImageGenerationTranslationOverride } from '@/01-models/image-generation';
import { imageGenerationTagNameSchema, imageGenerationTagReferenceKey } from '@/01-models/image-generation';
import { promiseAllKeyed } from '@/utils/promise';
import { ensureStrings } from '@/strings';
import type { ImageGenerationView } from '@/features/image-generation/use-image-generation-types';
import type { ImageGenerationDraft } from '@/features/image-generation/generation-draft';
import { imagePendingRuns } from '@/features/image-generation/session/pending-runs';
import { createImageRunPersistence } from '@/features/image-generation/session/run-persistence';
import { createImageGenerationQueryClient } from '@/features/image-generation/session/query-worker/client';

export type ImageGenerationTile = ImageGenerationAssetPage['items'][number];
export type ImageGenerationCurationAction = { type: 'archive' | 'restore' | 'delete' } | { type: 'tag', tag: ImageGenerationTagReference, assignment: 'add' | 'remove' };
type DraftCheckpoint = { value: ImageGenerationDraft, count: number, revision: number | undefined, dirty: boolean };
export type ImageCompositionProgress = Omit<ImageOperationProgress, 'operation' | 'phase'> & { phase: 'preparing' | ImageOperationProgress['phase'] };

/** The page owns generation; selection owns only the visible session. In-flight
 * publication always uses the store and session captured by its run sink. */
export function useImageGenerationWorkspace({ generation, requestedSessionId }: {
  generation: ImageGenerationView, requestedSessionId: Readonly<Ref<ImageGenerationSessionId | undefined>> | undefined,
}) {
  const translationMemory = createImageTranslationMemory({ maxEntries: 64, maxCharacters: 262144 });
  const initialized = ref(false);
  const persistenceMode = ref<'store' | 'temporary'>('store');
  const storageUnavailable = ref(false);
  const sessions = shallowRef<ImageGenerationSession[]>([]);
  const catalog = shallowRef<ImageGenerationCatalog>();
  const store = shallowRef<ImageGenerationStoreAccess>();
  const selectedSessionId = ref<ImageGenerationSessionId>();
  const editingSessionId = ref<ImageGenerationSessionId>();
  const presentationKey = computed(() => JSON.stringify([store.value?.storeId, selectedSessionId.value]));
  const compositionRunning = ref(false), singleSubmitting = ref(false);
  const sessionPresentation = useImageSessionPresentation({ generation, selectedKey: presentationKey, operationActive: compositionRunning });
  const runs = shallowRef<ImageGenerationRunSummary[]>([]);
  const operations = shallowRef<ImageGenerationOperation[]>([]);
  const generationOperationProgress = shallowRef<ImageOperationProgress>();
  const compositionTarget = shallowRef<{ storeId: ImageGenerationStoreAccess['storeId'], sessionId: ImageGenerationSessionId, total: number, totalImages: number, status: ImageOperationProgress['status'] }>();
  const compositionProgress = computed<ImageCompositionProgress | undefined>(() => {
    const target = compositionTarget.value;
    if (!target || target.storeId !== store.value?.storeId || target.sessionId !== selectedSessionId.value) {
      return undefined;
    }
    const state = generationOperationProgress.value;
    const status = (() => {
      switch (target.status) {
      case 'active': return state?.status ?? 'active';
      case 'completed': case 'cancelled': case 'failed': return target.status;
      default: {
        const exhaustive: never = target.status;
        throw new Error(String(exhaustive));
      }
      }
    })();
    return state ? {
      ...state,
      savedImages: Math.max(state.savedImages, state.operation.runIds.reduce((total, runId) => total + (savedImageCounts.value.get(runId) ?? 0), 0)),
      status,
    } : {
      phase: 'preparing',
      status: target.status,
      index: 0,
      total: target.total,
      totalImages: target.totalImages,
      completedImages: 0,
      savedImages: 0,
      request: undefined,
    };
  });
  let compositionAbort: AbortController | undefined;
  const runsWithAssets = shallowRef<ImageGenerationRunId[]>([]);
  const savedImageCounts = shallowRef(new Map<ImageGenerationRunId, number>());
  const tiles = shallowRef<ImageGenerationTile[]>([]);
  const nextCursor = shallowRef<ImageGenerationAssetPage['nextCursor']>();
  const total = ref(0), count = ref(1);
  // A filter or session switch must not hide the first-result notice.
  const hasGeneratedImages = ref(false);
  const loading = ref(false), switching = ref(false), starting = ref(false), mutation = ref(false);
  const failure = ref(''), warnings = ref<string[]>([]);
  const text = ref(''), onlyFavorite = ref(false), filterTagId = ref<ImageGenerationTagId>();
  const visibility = ref<'active' | 'archived' | 'all'>('active');
  const pendingDeletions = shallowRef<{ assetId: ImageGenerationAssetId, sessionId: ImageGenerationSessionId, revision: number }[]>([]);
  const deletedAssetIds = shallowRef<ImageGenerationAssetId[]>([]);
  const operationProgress = ref<{ completed: number, total: number }>();
  const mode = ref<'runs' | 'gallery' | 'compare'>('runs');
  const selection = shallowRef<ImageGenerationTile[]>([]);
  const details = shallowRef<{ asset: ImageGenerationAsset, run: ImageGenerationRun }>();
  const inspectedTile = shallowRef<ImageGenerationTile>();
  const inspectLoading = ref(false), inspectFailure = ref('');
  const draftStatus = ref<'saved' | 'dirty' | 'saving' | 'failed'>('saved');
  const draftFailure = ref('');
  // IDs are primitive runtime values; deep Ref unwrapping expands the private brand
  // and makes declaration emit fail (TS4058/TS4023). Keep the public alias intact.
  const draftRevision = shallowRef<ImageGenerationDraftRevisionId>(generateId<ImageGenerationDraftRevisionId>());
  const storageRevision = ref(0), runRevision = ref(0);
  let disposed = false, epoch = 0, queryEpoch = 0, detailEpoch = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let draftWriting: Promise<void> | undefined;
  const attempts = new Map<ImageGenerationSessionId, { checkpoint: ImageGenerationSessionDraft, source: DraftCheckpoint }>();
  const drafts = new Map<ImageGenerationSessionId, DraftCheckpoint>();
  const sources = new Map<ImageGenerationSessionId, { source: ImageGenerationSource, binaryObjectId: BinaryObjectId | undefined }[]>();
  let queries = createImageGenerationQueryClient();
  let searchTimer: ReturnType<typeof setTimeout> | undefined;
  let owner: ReturnType<typeof imagePendingRuns.create> | undefined;
  let ownerStore: ImageGenerationStoreAccess | undefined;
  const available = computed(() => {
    void storageRevision.value;
    switch (persistenceMode.value) {
    case 'temporary': return false;
    case 'store': break;
    default: {
      const exhaustive: never = persistenceMode.value;
      throw new Error(String(exhaustive));
    }
    }
    try {
      return storageService.getCurrentType() === 'opfs';
    } catch {
      return false;
    }
  });
  const monitorIntent = shallowRef<'visual' | 'compact-progress'>();
  const monitorSaving = ref(false), monitorFailure = ref('');
  let monitorRevision = 0;
  const monitorPresentation = computed(() => monitorIntent.value ?? catalog.value?.preferences.generationMonitorPresentation ?? 'visual');
  // Serializes only this preference; never locks draft edits, navigation or cancel.
  async function setMonitorPresentation({ presentation }: { presentation: 'visual' | 'compact-progress' }): Promise<void> {
    monitorIntent.value = presentation;
    monitorRevision++;
    if (monitorSaving.value || disposed) {
      return;
    }
    const storeEpoch = epoch;
    monitorSaving.value = true;
    monitorFailure.value = '';
    try {
      while (!disposed && epoch === storeEpoch && monitorIntent.value !== undefined) {
        const version = monitorRevision, intent = monitorIntent.value;
        const target = store.value ?? await openStore({ creation: 'allow' });
        if (!target || disposed || epoch !== storeEpoch) {
          throw new Error('Image workspace preferences cannot be saved.');
        }
        const previous = await persistence.loadImageGenerationCatalog({ store: target });
        if (disposed || epoch !== storeEpoch) {
          return;
        }
        const next = { ...previous, revision: previous.revision + 1, preferences: { ...previous.preferences, generationMonitorPresentation: intent } };
        try {
          await persistence.saveImageGenerationCatalog({ store: target, catalog: next, expectedRevision: previous.revision });
          if (disposed || epoch !== storeEpoch) {
            return;
          }
          // Do not replace a newer catalog returned by another preference command.
          if (!catalog.value || catalog.value.revision <= next.revision) {
            catalog.value = next;
          }
          if (version === monitorRevision) {
            monitorIntent.value = undefined;
            break;
          }
        } catch (error) {
          if (version === monitorRevision) {
            throw error;
          }
        }
      }
    } catch (error) {
      if (!disposed && epoch === storeEpoch) {
        monitorFailure.value = errorText({ error });
      }
    } finally {
      monitorSaving.value = false;
      if (!disposed && epoch !== storeEpoch && monitorIntent.value !== undefined) {
        void setMonitorPresentation({ presentation: monitorIntent.value });
      }
    }
  }
  const sessionUseFailure = ref(''), sessionUseSaving = ref(false);
  async function retrySessionUse(): Promise<void> {
    const target = store.value;
    if (sessionUseSaving.value || disposed || !target) {
      return;
    }
    const token = epoch;
    sessionUseSaving.value = true;
    sessionUseFailure.value = '';
    try {
      for (const accepted of imagePendingSessionUses.list({ store: target })) {
        if (disposed || token !== epoch || store.value?.storeId !== accepted.store.storeId) {
          return;
        }
        try {
          const latest = await persistence.recordImageGenerationSessionUse(accepted);
          imagePendingSessionUses.complete(accepted);
          if (disposed || token !== epoch) {
            return;
          }
          sessions.value = sessions.value.map(session => session.id === latest.id && session.revision <= latest.revision ? latest : session)
            .sort((a, b) => compareImageGenerationSessions({ a, b }));
        } catch (error) {
          // One older failed update must not prevent a newly accepted session
          // from being moved. Preserve every failure's original retry identity.
          if (!disposed && token === epoch && !sessionUseFailure.value) {
            sessionUseFailure.value = errorText({ error });
          }
        }
      }
    } finally {
      sessionUseSaving.value = false;
    }
  }
  const assistantVisibility = computed(() => catalog.value?.preferences.assistantVisibility ?? 'closed');
  const assistantLayout = computed(() => catalog.value?.preferences.assistantLayout ?? 'floating');
  const experimentalNoticeVisible = computed(() => hasGeneratedImages.value && catalog.value !== undefined && catalog.value.preferences.experimentalNoticeDismissedAt === undefined);
  const currentSession = computed(() => sessions.value.find(session => session.id === selectedSessionId.value && session.state !== 'deleting' && session.state !== 'deleted'));
  const editorReady = computed(() => !switching.value && !starting.value && editingSessionId.value === selectedSessionId.value);
  // Restoring an idle editor is not a generation in another session. Keep the
  // deferred-run notice out of ordinary navigation (and its layout).
  const editorDeferred = computed(() => generation.busy.value && editingSessionId.value !== selectedSessionId.value);
  const runState = computed(() => {
    void runRevision.value;
    return owner?.snapshot();
  });
  const hasPendingSave = computed(() => {
    void runRevision.value;
    return imagePendingRuns.list().some(entry => entry.state.needsRetry) || imagePendingOperations.list().length > 0;
  });
  const unsubscribeOperations = imagePendingOperations.subscribe({
    listener() {
      if (disposed) {
        return;
      }
      runRevision.value++;
      void refresh({ append: false });
    },
  });
  let seenReceived = 0;
  const unsubscribeRuns = imagePendingRuns.subscribe({
    listener() {
      if (disposed) {
        return;
      }
      runRevision.value++;
      const operation = generationOperationProgress.value;
      if (!compositionRunning.value && operation) {
        const retained = imagePendingRuns.list().filter(entry => entry.state.run?.operationId === operation.operation.id);
        if (retained.length) {
          const unsaved = retained.reduce((total, entry) => total + entry.state.pending.filter(output => output.asset.result.confirmation !== 'unconfirmed').length, 0);
          const saved = operation.completedImages - unsaved;
          if (saved > operation.savedImages) {
            generationOperationProgress.value = { ...operation, savedImages: saved };
            void refresh({ append: false });
          }
        }
      }
      const received = owner?.snapshot().received ?? 0;
      if (received > 0) {
        hasGeneratedImages.value = true;
      }
      if (received !== seenReceived && store.value?.storeId === ownerStore?.storeId) {
        seenReceived = received;
        void refresh({ append: false });
      }
    },
  });
  const reusing = ref(false);
  const busy = computed(() => starting.value || switching.value || mutation.value || reusing.value);
  const userTags = computed(() => catalog.value?.tags.filter(tag => tag.state === 'active') ?? []);
  const composition = useImageComposition({
    store,
    sessionId: selectedSessionId,
    blocked: computed(() => busy.value || generation.busy.value || singleSubmitting.value || !editorReady.value || hasPendingSave.value),
    commonCount: count,
    captureDraft: () => generation.captureDraft?.(),
  });
  const compositionSupported = computed(() => available.value && !!generation.prepareRequests);
  function cancelComposition(): void {
    compositionAbort?.abort(new DOMException('Generation cancelled.', 'AbortError'));
    generation.cancel();
  }
  async function generateComposition(): Promise<void> {
    if (!compositionSupported.value || !composition.editable.value || generation.formDisabled.value || disposed) {
      return;
    }
    failure.value = '';
    const common = generation.captureDraft?.();
    if (!common || !generation.prepareRequests) {
      return;
    }
    let requests;
    try {
      const { inputs } = validateImageGenerationInputs({ inputs: composition.state.value.jobs.map(job => job.input), defaultCount: count.value });
      requests = inputs.map(input => ({ draft: resolveImageCompositionDraft({ common, input, slots: composition.state.value.slots }), count: input.count ?? count.value }));
    } catch (error) {
      failure.value = errorText({ error });
      return;
    }
    let session = currentSession.value;
    if (!session) {
      composition.carryToNewSession();
      session = await newSession({ preserveDraft: true });
      composition.cancelCarry();
    }
    const target = store.value;
    if (!session || !target || !editorReady.value) {
      return;
    }
    // Save the common editor before preparation temporarily restores job models.
    rememberDraft();
    const destination = session.id, token = epoch;
    const abort = new AbortController();
    compositionAbort = abort;
    starting.value = true;
    compositionRunning.value = true;
    generationOperationProgress.value = undefined;
    compositionTarget.value = { storeId: target.storeId, sessionId: destination, total: requests.length, totalImages: requests.reduce((total, request) => total + request.count, 0), status: 'active' };
    const inputs = common.request.imageInputs;
    const inputIds = new Set([inputs.initImage?.binaryObjectId, ...inputs.referenceImages.map(image => image.binaryObjectId)]);
    const lineage = (sources.get(destination) ?? []).filter(source => source.source.role === 'settings' || source.binaryObjectId && inputIds.has(source.binaryObjectId)).map(source => source.source);
    sessionPresentation.begin({ key: JSON.stringify([target.storeId, destination]) });
    try {
      if (!await flushDraft() || !await composition.flush()) {
        throw new Error(await ensureStrings.imageGeneration__saving_required());
      }
      if (disposed || epoch !== token || store.value?.storeId !== target.storeId) {
        throw new Error('The image storage changed before preparation.');
      }
      const plans = await generation.prepareRequests({ requests, signal: abort.signal });
      if (disposed || epoch !== token || store.value?.storeId !== target.storeId) {
        throw new Error('The image storage changed during preparation.');
      }
      await runImageGenerationOperation({
        store: target,
        sessionId: destination,
        plans,
        sources: lineage,
        signal: abort.signal,
        progress({ state }) {
          if (!disposed && token === epoch) {
            const previousSaved = generationOperationProgress.value?.savedImages ?? 0;
            generationOperationProgress.value = state;
            const phase = state.phase;
            switch (phase) {
            case 'accepting': break;
            case 'running': case 'finishing':
              if (state.savedImages > previousSaved || state.phase === 'finishing') {
                hasGeneratedImages.value ||= state.completedImages > 0;
                void refresh({ append: false });
              }
              break;
            default: {
              const exhaustive: never = phase;
              throw new Error(String(exhaustive));
            }
            }
          }
        },
      });
      compositionTarget.value = { ...compositionTarget.value!, status: 'completed' };
      await retrySessionUse();
    } catch (error) {
      if (!disposed && token === epoch) {
        compositionTarget.value = { ...compositionTarget.value!, status: abort.signal.aborted ? 'cancelled' : 'failed' };
        failure.value = errorText({ error });
      }
    } finally {
      sessionPresentation.finish();
      compositionAbort = undefined;
      starting.value = false;
      compositionRunning.value = false;
      if (!disposed && token === epoch) {
        await refresh({ append: false });
      }
    }
  }

  function errorText({ error }: { error: unknown }): string {
    return error instanceof Error ? error.message : String(error);
  }
  function touchDraft(): void {
    draftRevision.value = generateId<ImageGenerationDraftRevisionId>();
  }

  async function openStore({ creation }: { creation: 'allow' | 'forbid' }): Promise<ImageGenerationStoreAccess | undefined> {
    if (!available.value) {
      return undefined;
    }
    const operationEpoch = epoch;
    let value;
    try {
      value = await persistence.openImageGenerationStore({ storageType: 'opfs', creation });
    } catch (error) {
      if (!disposed && operationEpoch === epoch) {
        storageUnavailable.value = true;
      }
      throw error;
    }
    if (disposed || operationEpoch !== epoch) {
      return undefined;
    }
    storageUnavailable.value = false;
    if (!value) {
      return undefined;
    }
    catalog.value = value;
    store.value = { storageType: 'opfs', storeId: value.id };
    return store.value;
  }
  function useTemporary(): boolean {
    if (disposed || busy.value || generation.busy.value || draftWriting || !storageUnavailable.value) {
      return false;
    }
    // This is a workspace-local choice, not a global storage migration. Keep
    // editor inputs/count/seeds and retained saves bound to their original store.
    rememberDraft();
    clearTimeout(timer);
    clearTimeout(searchTimer);
    epoch++;
    queryEpoch++;
    detailEpoch++;
    sessionPresentation.clear();
    compositionTarget.value = undefined;
    generationOperationProgress.value = undefined;
    translationMemory.clear();
    sessionUseFailure.value = "";
    persistenceMode.value = 'temporary';
    storageUnavailable.value = false;
    store.value = undefined;
    catalog.value = undefined;
    sessions.value = [];
    selectedSessionId.value = undefined;
    editingSessionId.value = undefined;
    tiles.value = [];
    runs.value = [];
    operations.value = [];
    savedImageCounts.value = new Map();
    selection.value = [];
    closeDetails();
    loading.value = false;
    failure.value = '';
    initialized.value = true;
    void queries.dispose();
    queries = createImageGenerationQueryClient();
    return true;
  }
  async function refreshSessions(): Promise<void> {
    const target = store.value, token = epoch;
    if (!target) {
      return;
    }
    const result = await persistence.listImageGenerationSessions({ store: target });
    if (disposed || token !== epoch) {
      return;
    }
    sessions.value = result.items;
    warnings.value = result.warnings.map(warning => `${warning.path}: ${warning.message}`);
  }
  async function refresh({ append }: { append: boolean }): Promise<void> {
    clearTimeout(searchTimer);
    if (append && !nextCursor.value) {
      return;
    }
    const target = store.value, sessionId = selectedSessionId.value;
    if (!target || !sessionId) {
      tiles.value = [];
      runs.value = [];
      operations.value = [];
      runsWithAssets.value = [];
      savedImageCounts.value = new Map();
      loading.value = false;
      return;
    }
    const token = ++queryEpoch;
    loading.value = true;
    const tags: ImageGenerationTagReference[] = [];
    if (onlyFavorite.value) {
      tags.push({ type: 'system', key: 'favorite' });
    }
    if (filterTagId.value) {
      tags.push({ type: 'user', tagId: filterTagId.value });
    }
    try {
      const result = await queries.query({ store: target, sessionId, query: { visibility: visibility.value, text: text.value, tags, match: 'all', runId: undefined, cursor: append ? nextCursor.value : undefined, limit: 40 } });
      if (disposed || token !== queryEpoch || selectedSessionId.value !== sessionId) {
        return;
      }
      const seen = new Set(append ? tiles.value.map(tile => tile.id) : []);
      tiles.value = [...(append ? tiles.value : []), ...result.page.items.filter(tile => !seen.has(tile.id))];
      pendingDeletions.value = result.pendingDeletions;
      runsWithAssets.value = result.runsWithAssets;
      savedImageCounts.value = new Map(result.savedImageCounts.map(({ runId, count }) => [runId, count]));
      if (result.runsWithAssets.length) {
        hasGeneratedImages.value = true;
      }
      deletedAssetIds.value = [...new Set([...deletedAssetIds.value, ...result.deletedAssetIds])];
      const unavailableIds = new Set([...result.pendingDeletions.map(item => item.assetId), ...deletedAssetIds.value]);
      if (inspectedTile.value && unavailableIds.has(inspectedTile.value.id)) {
        closeDetails();
      }
      selection.value = selection.value.filter(item => !unavailableIds.has(item.id));
      const updated = new Map(tiles.value.map(tile => [tile.id, tile]));
      selection.value = selection.value.map(tile => updated.get(tile.id) ?? tile);
      total.value = result.page.total;
      nextCursor.value = result.page.nextCursor;
      runs.value = result.runs.items;
      warnings.value = [...result.page.warnings, ...result.runs.warnings].map(warning => `${warning.path}: ${warning.message}`);
      try {
        const grouped = await listImageGenerationOperations({ store: target, sessionId });
        if (!disposed && token === queryEpoch && selectedSessionId.value === sessionId) {
          operations.value = grouped.items;
          warnings.value = [...warnings.value, ...grouped.warnings.map(warning => `${warning.path}: ${warning.message}`)];
        }
      } catch (error) {
        if (!disposed && token === queryEpoch) {
          warnings.value = [...warnings.value, errorText({ error })];
        }
      }
    } catch (error) {
      if (!disposed && token === queryEpoch) {
        failure.value = errorText({ error });
      }
    } finally {
      if (token === queryEpoch) {
        loading.value = false;
      }
    }
  }
  function rememberDraft(): void {
    const sessionId = editingSessionId.value;
    if (!sessionId || !editorReady.value) {
      return;
    }
    const value = generation.captureDraft?.();
    if (!value) {
      return;
    }
    const previous = drafts.get(sessionId);
    drafts.set(sessionId, { value, count: count.value, revision: previous?.revision, dirty: true });
    draftStatus.value = 'dirty';
  }
  function saveDraft(): Promise<void> {
    clearTimeout(timer);
    if (draftWriting) {
      return draftWriting;
    }
    const target = store.value, token = epoch;
    if (!target) {
      return Promise.resolve();
    }
    const operation = (async () => {
      try {
        for (const sessionId of drafts.keys()) {
          // Drain edits made during an awaited write. Reuse the exact attempted
          // payload after a lost acknowledgement rather than inventing a new timestamp.
          while (token === epoch) {
            const source = drafts.get(sessionId);
            if (!source?.dirty) {
              break;
            }
            let attempt = attempts.get(sessionId);
            if (!attempt) {
              const { files: _files, modelFiles: _modelFiles, ...fields } = source.value;
              attempt = { source, checkpoint: { ...fields, sessionId, revision: source.revision === undefined ? 0 : source.revision + 1, updatedAt: Date.now(), count: source.count } };
              attempts.set(sessionId, attempt);
            }
            if (!disposed && sessionId === editingSessionId.value) {
              draftStatus.value = 'saving';
            }
            await storageService.publishImageGeneration({
              store: target,
              publication: { type: 'draft', draft: attempt.checkpoint, expectedRevision: attempt.source.revision },
              files: attempt.source.value.files,
            });
            if (token !== epoch) {
              return;
            }
            const latest = drafts.get(sessionId);
            if (latest) {
              latest.revision = attempt.checkpoint.revision;
              if (latest === attempt.source) {
                latest.dirty = false;
              }
            }
            attempts.delete(sessionId);
            if (!disposed && sessionId === editingSessionId.value) {
              draftStatus.value = latest?.dirty ? 'dirty' : 'saved';
              draftFailure.value = '';
            }
          }
        }
      } catch (error) {
        if (!disposed && token === epoch) {
          draftStatus.value = 'failed';
          draftFailure.value = errorText({ error });
        }
      }
    })();
    draftWriting = operation;
    void operation.finally(() => {
      if (draftWriting === operation) {
        draftWriting = undefined;
      }
    });
    return operation;
  }
  async function flushDraft(): Promise<boolean> {
    rememberDraft();
    await saveDraft();
    // A different session may have been added while a previous save was settling.
    if (draftStatus.value !== 'failed' && [...drafts.values()].some(value => value.dirty)) {
      await saveDraft();
    }
    return ![...drafts.values()].some(value => value.dirty);
  }
  async function restoreActiveDraft(): Promise<void> {
    const target = store.value, sessionId = selectedSessionId.value;
    if (!target || !sessionId || (generation.draftRestoreDisabled?.value ?? generation.formDisabled.value) || switching.value || editingSessionId.value === sessionId) {
      return;
    }
    switching.value = true;
    touchDraft();
    const token = epoch;
    try {
      let cached = drafts.get(sessionId);
      if (!cached) {
        const saved = await persistence.loadImageGenerationDraft({ store: target, sessionId });
        if (saved) {
          const { sessionId: _sessionId, revision, updatedAt: _updatedAt, count: imageCount, ...value } = saved;
          cached = { value: { ...value, files: [], modelFiles: [] }, count: imageCount, revision, dirty: false };
          drafts.set(sessionId, cached);
        }
      }
      if (disposed || token !== epoch || selectedSessionId.value !== sessionId) {
        return;
      }
      if (cached) {
        await generation.restoreDraft?.({ draft: cached.value });
        if (generation.historyActions.error.value) {
          throw new Error(generation.historyActions.error.value);
        }
        count.value = cached.count;
      } else {
        generation.resetDraft?.();
        count.value = 1;
      }
      if (disposed || token !== epoch) {
        return;
      }
      editingSessionId.value = sessionId;
      draftStatus.value = cached?.dirty ? 'dirty' : 'saved';
      draftFailure.value = '';
    } catch (error) {
      if (!disposed && token === epoch) {
        failure.value = errorText({ error });
      }
    } finally {
      switching.value = false;
    }
  }
  async function selectSession({ sessionId }: { sessionId: ImageGenerationSessionId }): Promise<void> {
    if (busy.value || disposed || sessionId === selectedSessionId.value) {
      return;
    }
    rememberDraft();
    void saveDraft();
    selectedSessionId.value = sessionId;
    touchDraft();
    selection.value = [];
    closeDetails();
    text.value = '';
    onlyFavorite.value = false;
    filterTagId.value = undefined;
    visibility.value = 'active';
    pendingDeletions.value = [];
    deletedAssetIds.value = [];
    nextCursor.value = undefined;
    tiles.value = [];
    runs.value = [];
    operations.value = [];
    runsWithAssets.value = [];
    savedImageCounts.value = new Map();
    total.value = 0;
    failure.value = '';
    if (!sessions.value.some(session => session.id === sessionId && session.state !== 'deleting' && session.state !== 'deleted')) {
      editingSessionId.value = undefined;
      failure.value = await ensureStrings.imageGeneration__session_unavailable();
      return;
    }
    // Gallery I/O must not delay restoring the next editor. Both operations
    // retain their own stale-result checks and may finish independently.
    await promiseAllKeyed({ draft: restoreActiveDraft(), gallery: refresh({ append: false }) });
  }
  async function newSession({ preserveDraft }: { preserveDraft: boolean }): Promise<ImageGenerationSession | undefined> {
    if (busy.value || disposed) {
      return undefined;
    }
    rememberDraft();
    void saveDraft();
    starting.value = true;
    failure.value = '';
    touchDraft();
    const token = epoch;
    const previous = generation.captureDraft?.();
    try {
      const target = store.value ?? await openStore({ creation: 'allow' });
      if (!target || disposed || token !== epoch) {
        return undefined;
      }
      const now = Date.now();
      const title = preserveDraft && generation.parameters.value.prompt.trim()
        ? Array.from(generation.parameters.value.prompt.trim().replace(/\s+/g, ' ')).slice(0, 80).join('')
        : await ensureStrings.imageGeneration__new_session();
      let session: ImageGenerationSession = { activityOrder: undefined, translation: undefined, assistantChatId: undefined, id: generateId<ImageGenerationSessionId>(), revision: 0, title, createdAt: now, updatedAt: now, state: 'active' };
      session = await persistence.saveImageGenerationSession({ store: target, session, expectedRevision: undefined });
      if (disposed || token !== epoch) {
        return undefined;
      }
      sessions.value = [session, ...sessions.value];
      selectedSessionId.value = session.id;
      if (previous) {
        const value = preserveDraft ? previous : {
          ...previous,
          seedMode: 'random' as const,
          request: { ...previous.request, parameters: { ...previous.request.parameters, prompt: '', negativePrompt: '' }, imageInputs: { initImage: undefined, strength: previous.request.imageInputs.strength, referenceImages: [] } },
          files: [],
        };
        drafts.set(session.id, { value, count: preserveDraft ? count.value : 1, revision: undefined, dirty: true });
      }
      if (preserveDraft) {
        editingSessionId.value = session.id;
      }
      selection.value = [];
      closeDetails();
      tiles.value = [];
      runs.value = [];
      operations.value = [];
      runsWithAssets.value = [];
      savedImageCounts.value = new Map();
      total.value = 0;
      nextCursor.value = undefined;
      text.value = '';
      onlyFavorite.value = false;
      filterTagId.value = undefined;
      visibility.value = 'active';
      pendingDeletions.value = [];
      deletedAssetIds.value = [];
      return session;
    } catch (error) {
      if (!disposed && token === epoch) {
        failure.value = errorText({ error });
      }
      return undefined;
    } finally {
      starting.value = false;
      if (!preserveDraft) {
        await restoreActiveDraft();
      }
    }
  }
  async function reload(): Promise<void> {
    if (busy.value) {
      return;
    }
    failure.value = '';
    try {
      const target = await openStore({ creation: 'forbid' });
      if (!target) {
        return;
      }
      await refreshSessions();
      await retrySessionUse();
      if (requestedSessionId?.value && requestedSessionId.value !== selectedSessionId.value) {
        await selectSession({ sessionId: requestedSessionId.value });
      } else if (!selectedSessionId.value) {
        const first = sessions.value.find(session => session.state === 'active');
        if (first) {
          await selectSession({ sessionId: first.id });
        }
      } else {
        await refresh({ append: false });
      }
    } catch (error) {
      if (!disposed) {
        failure.value = errorText({ error });
      }
    } finally {
      if (!disposed) {
        initialized.value = true;
      }
    }
  }
  async function renameSession({ sessionId, title }: { sessionId: ImageGenerationSessionId, title: string }): Promise<void> {
    const target = store.value, previous = sessions.value.find(session => session.id === sessionId);
    if (!target || !previous || mutation.value) {
      return;
    }
    mutation.value = true;
    failure.value = '';
    try {
      let next = { ...previous, title: title.trim(), revision: previous.revision + 1, updatedAt: Date.now() };
      next = await persistence.saveImageGenerationSession({ store: target, session: next, expectedRevision: previous.revision });
      if (store.value?.storeId === target.storeId) {
        sessions.value = sessions.value.map(session => session.id === next.id ? next : session).sort((a, b) => compareImageGenerationSessions({ a, b }));
      }
    } catch (error) {
      failure.value = errorText({ error });
    } finally {
      mutation.value = false;
    }
  }
  async function updatePreferences({ change }: { change:
    | { type: 'dismiss-notice' }
    | { type: 'assistant-layout', layout: 'floating' | 'docked' }
    | { type: 'assistant-visibility', visibility: 'open' | 'closed' }
    | { type: 'translation', translation: ImageGenerationTranslationOverride | undefined },
  }): Promise<boolean> {
    if (disposed || busy.value || !available.value) {
      return false;
    }
    const token = epoch;
    mutation.value = true;
    failure.value = '';
    try {
      const target = store.value ?? await openStore({ creation: 'allow' });
      if (!target || disposed || token !== epoch) {
        return false;
      }
      // Load the current catalog so changing display preferences does not undo
      // tags renamed by another tab. The revision check still guards the write.
      const previous = await persistence.loadImageGenerationCatalog({ store: target });
      const preferences = { ...previous.preferences };
      switch (change.type) {
      case 'dismiss-notice': preferences.experimentalNoticeDismissedAt ??= Date.now();
        break;
      case 'assistant-layout': preferences.assistantLayout = change.layout;
        break;
      case 'assistant-visibility': preferences.assistantVisibility = change.visibility;
        break;
      case 'translation': preferences.translation = change.translation;
        break;
      default: {
        const exhaustive: never = change;
        throw new Error(String(exhaustive));
      }
      }
      if (disposed || token !== epoch || store.value?.storeId !== target.storeId) {
        return false;
      }
      const next = { ...previous, revision: previous.revision + 1, preferences };
      await persistence.saveImageGenerationCatalog({ store: target, catalog: next, expectedRevision: previous.revision });
      if (disposed || token !== epoch || store.value?.storeId !== target.storeId) {
        return false;
      }
      catalog.value = next;
      return true;
    } catch (error) {
      if (!disposed && token === epoch) {
        failure.value = errorText({ error });
      }
      return false;
    } finally {
      mutation.value = false;
    }
  }
  async function updateSessionTranslation({ translation }: { translation: ImageGenerationTranslationOverride | undefined }): Promise<boolean> {
    if (disposed || busy.value) {
      return false;
    }
    const token = epoch;
    const selected = currentSession.value ?? await newSession({ preserveDraft: true });
    const target = store.value;
    if (!selected || !target || token !== epoch || disposed || mutation.value) {
      return false;
    }
    mutation.value = true;
    failure.value = '';
    try {
      // Read latest metadata before changing one field, then guard its revision.
      const previous = await persistence.loadImageGenerationSession({ store: target, sessionId: selected.id });
      if (!previous) {
        throw new Error(await ensureStrings.imageGeneration__session_unavailable());
      }
      if (disposed || token !== epoch || selectedSessionId.value !== selected.id) {
        return false;
      }
      let next = { ...previous, translation, revision: previous.revision + 1, updatedAt: Date.now() };
      next = await persistence.saveImageGenerationSession({ store: target, session: next, expectedRevision: previous.revision });
      if (disposed || token !== epoch) {
        return false;
      }
      sessions.value = sessions.value.map(item => item.id === next.id ? next : item).sort((a, b) => compareImageGenerationSessions({ a, b }));
      return true;
    } catch (error) {
      if (!disposed && token === epoch) {
        failure.value = errorText({ error });
      }
      return false;
    } finally {
      mutation.value = false;
    }
  }
  async function deleteSession({ sessionId }: { sessionId: ImageGenerationSessionId }): Promise<boolean> {
    const target = store.value, previous = sessions.value.find(session => session.id === sessionId), token = epoch;
    if (!target || !previous || busy.value || disposed) {
      return false;
    }
    if (runState.value?.run?.sessionId === sessionId && (generation.busy.value || hasPendingSave.value)) {
      failure.value = await ensureStrings.imageGeneration__finish_session_work_before_deleting();
      return false;
    }
    mutation.value = true;
    failure.value = '';
    try {
      // Let accepted writes finish before the tombstone. Deleting another
      // session must not cancel the current draft's pending autosave.
      if (editingSessionId.value !== sessionId) {
        await saveDraft();
      } else {
        clearTimeout(timer);
        await draftWriting;
      }
      await persistence.deleteImageGenerationSession({ store: target, sessionId, expectedRevision: previous.revision });
      imagePendingSessionUses.removeSession({ store: target, sessionId });
      if (disposed || token !== epoch) {
        return false;
      }
      drafts.delete(sessionId);
      attempts.delete(sessionId);
      sources.delete(sessionId);
      translationMemory.removeSession({ storeId: idToRaw({ id: target.storeId }), sessionId: idToRaw({ id: sessionId }) });
      sessions.value = sessions.value.filter(session => session.id !== sessionId);
      if (selectedSessionId.value === sessionId) {
        queryEpoch++;
        clearTimeout(searchTimer);
        selectedSessionId.value = undefined;
        editingSessionId.value = undefined;
        selection.value = [];
        closeDetails();
        tiles.value = [];
        runs.value = [];
        operations.value = [];
        runsWithAssets.value = [];
        savedImageCounts.value = new Map();
        nextCursor.value = undefined;
        total.value = 0;
        pendingDeletions.value = [];
        deletedAssetIds.value = [];
        draftStatus.value = 'saved';
        draftFailure.value = '';
        touchDraft();
        if (!generation.formDisabled.value) {
          generation.resetDraft?.();
        }
      }
      return true;
    } catch (error) {
      if (!disposed && token === epoch) {
        failure.value = errorText({ error });
        try {
          await refreshSessions();
        } catch { /* Keep the original deletion failure and permit retry. */ }
      }
      return false;
    } finally {
      mutation.value = false;
    }
  }
  async function connectChat({ chatId }: { chatId: ChatId | undefined }): Promise<boolean> {
    if (disposed || busy.value) {
      return false;
    }
    const token = epoch;
    const previous = currentSession.value ?? await newSession({ preserveDraft: true }), target = store.value;
    if (!target || !previous || mutation.value || token !== epoch || disposed) {
      return false;
    }
    mutation.value = true;
    failure.value = '';
    try {
      let session = { ...previous, assistantChatId: chatId, revision: previous.revision + 1, updatedAt: Date.now() };
      session = await persistence.saveImageGenerationSession({ store: target, session, expectedRevision: previous.revision });
      if (store.value?.storeId !== target.storeId || disposed) {
        return false;
      }
      sessions.value = sessions.value.map(item => item.id === session.id ? session : item).sort((a, b) => compareImageGenerationSessions({ a, b }));
      return true;
    } catch (error) {
      if (!disposed && token === epoch) {
        failure.value = errorText({ error });
      }
      return false;
    } finally {
      mutation.value = false;
    }
  }
  async function runAssets({ runId }: { runId: ImageGenerationRunId }): Promise<ImageGenerationTile[]> {
    const target = store.value, sessionId = selectedSessionId.value;
    if (!target || !sessionId || mutation.value) {
      return [];
    }
    try {
      return await listImageGenerationRunAssets({ store: target, sessionId, runId });
    } catch (error) {
      failure.value = errorText({ error });
      return [];
    }
  }
  /** A batch is deliberately not called atomic. Persist each result, report
   * failures, and leave unsuccessful selections available for another attempt. */
  async function curate({ items, action }: { items: ImageGenerationTile[], action: ImageGenerationCurationAction }): Promise<void> {
    const target = store.value, sessionId = selectedSessionId.value, token = epoch;
    if (!target || !sessionId || mutation.value || disposed) {
      return;
    }
    const unique = [...new Map(items.map(tile => [tile.id, tile])).values()];
    if (!unique.length || unique.some(tile => tile.sessionId !== sessionId)) {
      return;
    }
    mutation.value = true;
    failure.value = '';
    operationProgress.value = { completed: 0, total: unique.length };
    const errors: string[] = [], succeeded = new Set<ImageGenerationAssetId>();
    try {
      for (const tile of unique) {
        if (disposed || token !== epoch) {
          break;
        }
        try {
          if (!tile.annotations) {
            throw new Error('Reload this image before editing unreadable annotations.');
          }
          switch (action.type) {
          case 'delete':
            await storageService.deleteImageGenerationOutput({ store: target, sessionId, assetId: tile.id, expectedRevision: tile.annotations.revision });
            if (!disposed && token === epoch) {
              deletedAssetIds.value = [...deletedAssetIds.value, tile.id];
              if (inspectedTile.value?.id === tile.id) {
                closeDetails();
              }
            }
            break;
          case 'archive':
            await setImageGenerationAssetState({ store: target, sessionId, assetId: tile.id, state: 'archived', expectedRevision: tile.annotations.revision });
            break;
          case 'restore':
            await setImageGenerationAssetState({ store: target, sessionId, assetId: tile.id, state: 'active', expectedRevision: tile.annotations.revision });
            break;
          case 'tag': {
            const key = imageGenerationTagReferenceKey({ tag: action.tag });
            const other = tile.annotations.tags.map(item => item.tag).filter(tag => imageGenerationTagReferenceKey({ tag }) !== key);
            const tags = (() => {
              switch (action.assignment) {
              case 'add': return [...other, action.tag];
              case 'remove': return other;
              default: {
                const exhaustive: never = action.assignment;
                throw new Error(String(exhaustive));
              }
              }
            })();
            await persistence.setImageGenerationAssetTags({
              store: target,
              sessionId,
              assetId: tile.id,
              tags,
              assignedAt: Date.now(),
              expectedRevision: tile.annotations.revision,
            });
            break;
          }
          default: {
            const exhaustive: never = action;
            throw new Error(String(exhaustive));
          }
          }
          if (disposed || token !== epoch) {
            return;
          }
          switch (action.type) {
          case 'delete': break;
          case 'archive': case 'restore': case 'tag': {
            const annotations = await persistence.loadImageGenerationAssetAnnotations({ store: target, sessionId, assetId: tile.id });
            if (disposed || token !== epoch) {
              return;
            }
            selection.value = selection.value.map(item => item.id === tile.id ? { ...item, annotations } : item);
            if (inspectedTile.value?.id === tile.id) {
              inspectedTile.value = { ...inspectedTile.value, annotations };
            }
            break;
          }
          default: {
            const exhaustive: never = action;
            throw new Error(String(exhaustive));
          }
          }
          succeeded.add(tile.id);
        } catch (error) {
          errors.push(`${tile.seed}: ${errorText({ error })}`);
        }
        if (token === epoch) {
          operationProgress.value = { completed: succeeded.size, total: unique.length };
        }
      }
      if (token === epoch && !disposed) {
        switch (action.type) {
        case 'tag': break;
        case 'archive': case 'restore': case 'delete': selection.value = selection.value.filter(tile => !succeeded.has(tile.id));
          break;
        default: {
          const exhaustive: never = action;
          throw new Error(String(exhaustive));
        }
        }
        await refresh({ append: false });
        if (errors.length) {
          const summary = await ensureStrings.imageGeneration__batch_failed({ succeeded: succeeded.size, failed: errors.length });
          if (!disposed && token === epoch) {
            failure.value = summary + '\n' + errors.join('\n');
          }
        }
      }
    } finally {
      mutation.value = false;
      operationProgress.value = undefined;
    }
  }
  async function retryDeletions(): Promise<void> {
    const target = store.value, pending = [...pendingDeletions.value], token = epoch;
    if (!target || mutation.value || disposed) {
      return;
    }
    mutation.value = true;
    failure.value = '';
    try {
      for (const item of pending) {
        if (token !== epoch || disposed) {
          break;
        }
        await storageService.deleteImageGenerationOutput({ store: target, ...item, expectedRevision: item.revision });
        if (!disposed && token === epoch) {
          deletedAssetIds.value = [...deletedAssetIds.value, item.assetId];
        }
      }
    } catch (error) {
      if (token === epoch) {
        failure.value = errorText({ error });
      }
    } finally {
      mutation.value = false;
      if (token === epoch && !disposed) {
        await refresh({ append: false });
      }
    }
  }
  async function generate(): Promise<void> {
    if (singleSubmitting.value || compositionRunning.value) {
      return;
    }
    singleSubmitting.value = true;
    try {
      await performSingleGeneration();
    } finally {
      singleSubmitting.value = false;
    }
  }
  async function performSingleGeneration(): Promise<void> {
    compositionTarget.value = undefined;
    generationOperationProgress.value = undefined;
    if (!available.value) {
      if (disposed || busy.value || generation.formDisabled.value) {
        return;
      }
      // Persistence availability must not change the requested count or seeds.
      // Pixels remain in the bounded result/recovery owners, not a fake store.
      starting.value = true;
      sessionPresentation.begin({ key: presentationKey.value });
      try {
        await generation.generate({ submission: { count: count.value, accepted: async () => {}, output: async () => {}, finished: async () => {} } });
      } finally {
        sessionPresentation.finish();
        starting.value = false;
      }
      return;
    }
    if (busy.value || generation.formDisabled.value || hasPendingSave.value || disposed) {
      return;
    }
    let session = currentSession.value;
    if (!session) {
      session = await newSession({ preserveDraft: true });
    }
    const target = store.value;
    if (!session || !target || !editorReady.value) {
      return;
    }
    const destination = session.id;
    const capture = generation.captureDraft?.();
    const inputs = capture?.request.imageInputs;
    const inputIds = new Set([inputs?.initImage?.binaryObjectId, ...(inputs?.referenceImages.map(image => image.binaryObjectId) ?? [])]);
    const lineage = (sources.get(destination) ?? []).filter(source => source.source.role === 'settings' || source.binaryObjectId && inputIds.has(source.binaryObjectId)).map(source => source.source);
    ownerStore = target;
    try {
      owner = imagePendingRuns.create({
        store: target,
        sessionId: destination,
        count: count.value,
        sources: lineage,
        persistence: createImageRunPersistence({ store: target }),
      });
    } catch (error) {
      failure.value = errorText({ error });
      return;
    }
    const acceptedOwner = owner;
    sessionPresentation.begin({ key: JSON.stringify([target.storeId, destination]) });
    try {
      await withImageOperationExecution({
        store: target,
        operationId: acceptedOwner.operationId,
        execute: async () => {
          try {
            await generation.generate({
              submission: {
                ...acceptedOwner.submission,
                async accepted({ snapshot, seeds }) {
                  await acceptedOwner.submission.accepted({ snapshot, seeds });
                  if (!disposed && store.value?.storeId === target.storeId) {
                    await retrySessionUse();
                  }
                },
              },
            });
          } finally {
            try {
              await acceptedOwner.retire();
            } finally {
              await protectImageOperationSaves({ store: target, operationId: acceptedOwner.operationId });
            }
          }
        },
      });
    } catch (error) {
      if (!disposed) {
        failure.value = errorText({ error });
      }
    } finally {
      sessionPresentation.finish();
      // Also retire when an ownership check failed before execute began.
      if (!acceptedOwner.snapshot().run) {
        await acceptedOwner.retire();
      }
    }
    runRevision.value++;
    rememberDraft();
    void saveDraft();
    if (!disposed && store.value?.storeId === target.storeId) {
      await refresh({ append: false });
      await restoreActiveDraft();
    }
  }
  async function retrySave(): Promise<void> {
    const operation = compositionProgress.value ? generationOperationProgress.value?.operation : undefined;
    if (operation) {
      if (generation.busy.value || compositionRunning.value || disposed) {
        return;
      }
      const token = epoch;
      try {
        const target = store.value;
        if (!available.value || !target) {
          throw new Error('Reopen the original Image Generation store before retrying this save.');
        }
        for (const entry of imagePendingRuns.list()) {
          if (entry.store.storeId === target.storeId && entry.store.storageType === target.storageType && entry.state.run?.operationId === operation.id && entry.state.needsRetry) {
            await imagePendingRuns.retry({ id: entry.id });
          }
        }
        if (imagePendingOperations.list().some(entry => entry.store.storeId === target.storeId && entry.store.storageType === target.storageType && entry.operation.id === operation.id)) {
          await imagePendingOperations.retry({ id: operation.id });
        }
        if (disposed || token !== epoch || selectedSessionId.value !== operation.sessionId) {
          return;
        }
        failure.value = '';
        await refresh({ append: false });
        const state = compositionProgress.value;
        if (state && state.completedImages === state.totalImages && state.savedImages === state.totalImages && !hasPendingSave.value) {
          compositionTarget.value = { ...compositionTarget.value!, status: 'completed' };
        }
      } catch (error) {
        if (!disposed && token === epoch && selectedSessionId.value === operation.sessionId) {
          failure.value = errorText({ error });
        }
      }
      return;
    }
    if (!owner || generation.busy.value || owner.snapshot().saving) {
      return;
    }
    try {
      if (!available.value || store.value?.storeId !== ownerStore?.storeId) {
        throw new Error('Reopen the original Image Generation store before retrying this save.');
      }
      await imagePendingRuns.retry({ id: owner.id });
      failure.value = '';
      await refresh({ append: false });
    } catch (error) {
      failure.value = errorText({ error });
    }
  }
  async function editTag({ tagId, name }: { tagId: ImageGenerationTagId | undefined, name: string }): Promise<void> {
    const target = store.value, previous = catalog.value;
    if (!target || !previous || mutation.value) {
      return;
    }
    mutation.value = true;
    failure.value = '';
    try {
      if (tagId && !previous.tags.some(tag => tag.id === tagId)) {
        throw new Error('The tag no longer exists. Refresh before renaming.');
      }
      const label = imageGenerationTagNameSchema.parse(name), now = Date.now();
      const next = {
        ...previous,
        revision: previous.revision + 1,
        tags: tagId
          ? previous.tags.map(tag => tag.id === tagId ? { ...tag, name: label, updatedAt: now } : tag)
          : [...previous.tags, { id: generateId<ImageGenerationTagId>(), name: label, state: 'active' as const, createdAt: now, updatedAt: now }],
      };
      await persistence.saveImageGenerationCatalog({ store: target, catalog: next, expectedRevision: previous.revision });
      if (store.value?.storeId === target.storeId) {
        catalog.value = next;
      }
    } catch (error) {
      failure.value = errorText({ error });
    } finally {
      mutation.value = false;
    }
  }
  async function getImage({ binaryObjectId, readFile }: { binaryObjectId: BinaryObjectId, readFile?: () => Promise<Blob | undefined> }): Promise<Blob | undefined> {
    const target = store.value;
    if (!target || !available.value) {
      return undefined;
    }
    const value = readFile === undefined ? await storageService.getFile({ binaryObjectId }) : await readFile();
    return store.value?.storeId === target.storeId && available.value ? value ?? undefined : undefined;
  }
  function hasTag({ tile, tag }: { tile: ImageGenerationTile, tag: ImageGenerationTagReference }): boolean {
    const key = imageGenerationTagReferenceKey({ tag });
    return tile.annotations?.tags.some(assignment => imageGenerationTagReferenceKey({ tag: assignment.tag }) === key) ?? false;
  }
  async function toggleTag({ tile, tag }: { tile: ImageGenerationTile, tag: ImageGenerationTagReference }): Promise<void> {
    const target = store.value;
    if (!target || mutation.value || !tile.annotations) {
      return;
    }
    mutation.value = true;
    failure.value = '';
    try {
      const key = imageGenerationTagReferenceKey({ tag });
      const tags = tile.annotations?.tags.map(assignment => assignment.tag) ?? [];
      const next = hasTag({ tile, tag }) ? tags.filter(value => imageGenerationTagReferenceKey({ tag: value }) !== key) : [...tags, tag];
      await persistence.setImageGenerationAssetTags({ store: target, sessionId: tile.sessionId, assetId: tile.id, tags: next, assignedAt: Date.now(), expectedRevision: tile.annotations?.revision ?? 0 });
      const updated = await persistence.loadImageGenerationAssetAnnotations({ store: target, sessionId: tile.sessionId, assetId: tile.id });
      if (store.value?.storeId !== target.storeId) {
        return;
      }
      if (inspectedTile.value?.id === tile.id) {
        inspectedTile.value = { ...inspectedTile.value, annotations: updated };
      }
      selection.value = selection.value.map(value => value.id === tile.id ? { ...value, annotations: updated } : value);
      tiles.value = tiles.value.map(value => value.id === tile.id ? { ...value, annotations: updated } : value);
      if (onlyFavorite.value || filterTagId.value) {
        await refresh({ append: false });
      }
    } catch (error) {
      failure.value = errorText({ error });
    } finally {
      mutation.value = false;
    }
  }
  function toggleSelection({ tile }: { tile: ImageGenerationTile }): void {
    const found = selection.value.some(value => value.id === tile.id);
    if (found) {
      selection.value = selection.value.filter(value => value.id !== tile.id);
    } else {
      selection.value = [...selection.value, tile];
    }
  }
  async function inspect({ tile }: { tile: ImageGenerationTile }): Promise<void> {
    const target = store.value;
    if (!target || tile.sessionId !== selectedSessionId.value) {
      return;
    }
    const token = ++detailEpoch;
    // Open the viewer immediately. Never show the previous image's parameters
    // while the newly selected image's record is still being loaded.
    inspectedTile.value = tile;
    details.value = undefined;
    inspectLoading.value = true;
    inspectFailure.value = '';
    try {
      const value = await promiseAllKeyed({
        asset: persistence.loadImageGenerationAsset({ store: target, sessionId: tile.sessionId, assetId: tile.id }),
        run: persistence.loadImageGenerationRun({ store: target, sessionId: tile.sessionId, runId: tile.runId }),
        annotations: persistence.loadImageGenerationAssetAnnotations({ store: target, sessionId: tile.sessionId, assetId: tile.id }),
      });
      if (token !== detailEpoch || disposed) {
        return;
      }
      if (!value.asset || !value.run || !value.annotations || value.annotations.state === 'deleting' || value.annotations.state === 'deleted') {
        throw new Error('The saved image is unavailable or has been deleted.');
      }
      details.value = { asset: value.asset, run: value.run };
      inspectedTile.value = { ...tile, annotations: value.annotations };
    } catch (error) {
      if (token === detailEpoch) {
        inspectFailure.value = errorText({ error });
      }
    } finally {
      if (token === detailEpoch) {
        inspectLoading.value = false;
      }
    }
  }
  async function reuse({ kind }: { kind: 'settings' | 'prompt' | 'initial' | 'reference' }): Promise<'applied' | 'unavailable'> {
    const selected = details.value, sessionId = selectedSessionId.value, token = epoch;
    if (!selected || !sessionId || !editorReady.value || generation.formDisabled.value || busy.value || disposed) {
      return 'unavailable';
    }
    // Reusing settings can await file/model lookup. Keep the destination bound
    // until it settles; browsing during inference remains a separate operation.
    reusing.value = true;
    failure.value = '';
    generation.historyActions.error.value = '';
    try {
      switch (kind) {
      case 'prompt': generation.parameters.value = { ...generation.parameters.value, prompt: selected.run.request.parameters.prompt };
        break;
      case 'settings': {
        const current = generation.captureDraft?.();
        if (!current || !generation.restoreDraft) {
          return 'unavailable';
        }
        // A remote provider confirms its model-resolved values per output;
        // the immutable accepted run still holds the caller's projection.
        const parameters = { ...selected.run.request.parameters, ...selected.asset.result.resolvedParameters };
        await generation.restoreDraft({
          draft: {
            ...current,
            // Reuse the recorded numeric request as a fixed choice, not the
            // previous editor's automatic intent.
            vaeTileSizePreference: parameters.vaeTileSize ?? (isRemoteImageRuntime({ runtime: selected.run.request.runtime }) ? 'auto' : 32),
            stepsPreference: parameters.steps,
            guidancePreference: parameters.guidance,
            request: { ...selected.run.request, parameters: { ...parameters, seed: selected.asset.seed } },
            seedMode: 'fixed',
            files: [],
            modelSelection: undefined,
            remoteModelEditor: undefined,
            inferenceLocation: undefined,
            layout: selected.run.request.models.some(model => model.slot === 'model') ? 'checkpoint' : 'components',
            loraStates: selected.run.request.loras.map(lora => ({ enabled: lora.strength !== 0, strength: lora.strength })),
          },
        });
        break;
      }
      case 'initial': case 'reference': await generation.useHistoryImage({ binaryObjectId: selected.asset.result.binaryObjectId, role: kind });
        break;
      default: {
        const exhaustive: never = kind;
        throw new Error(String(exhaustive));
      }
      }
      if (disposed || token !== epoch || selectedSessionId.value !== sessionId || generation.historyActions.error.value) {
        return 'unavailable';
      }
      const role = (() => {
        switch (kind) {
        case 'initial': return 'initial-image' as const;
        case 'reference': return 'reference-image' as const;
        case 'settings': case 'prompt': return 'settings' as const;
        default: {
          const exhaustive: never = kind;
          throw new Error(String(exhaustive));
        }
        }
      })();
      const previous = sources.get(sessionId) ?? [];
      sources.set(sessionId, [...previous.filter(entry => entry.source.role !== role || role === 'reference-image'), {
        source: { role, sessionId: selected.asset.sessionId, assetId: selected.asset.id },
        binaryObjectId: selected.asset.result.binaryObjectId,
      }]);
      rememberDraft();
      void saveDraft();
      return 'applied';
    } finally {
      reusing.value = false;
    }
  }
  function closeDetails(): void {
    detailEpoch++;
    details.value = undefined;
    inspectedTile.value = undefined;
    inspectLoading.value = false;
    inspectFailure.value = '';
  }
  function setPromptDraft({ field, value }: { field: 'prompt' | 'negativePrompt', value: string }): boolean {
    if (!editorReady.value || generation.draftDisabled.value || busy.value) {
      return false;
    }
    const parameters = generation.parameters.value;
    switch (field) {
    case 'prompt': generation.parameters.value = { ...parameters, prompt: value };
      break;
    case 'negativePrompt': generation.parameters.value = { ...parameters, negativePrompt: value };
      break;
    default: {
      const exhaustive: never = field;
      throw new Error(String(exhaustive));
    }
    }
    return true;
  }
  const editor: ImageGenerationView = {
    ...generation,
    generate: () => {
      const mode = composition.state.value.mode;
      switch (mode) {
      case 'multiple': return generateComposition();
      case 'single': return generate();
      default: {
        const exhaustive: never = mode;
        throw new Error(String(exhaustive));
      }
      }
    },
    formDisabled: computed(() => generation.formDisabled.value || singleSubmitting.value || busy.value || available.value && !editorReady.value || hasPendingSave.value),
    draftDisabled: computed(() => generation.draftDisabled.value || busy.value || available.value && !editorReady.value),
  };
  watch([text, onlyFavorite, filterTagId, visibility], () => {
    // Coalesce typing; invalidate a pending response immediately so it cannot
    // flash stale matches while the replacement query is being debounced.
    queryEpoch++;
    clearTimeout(searchTimer);
    nextCursor.value = undefined;
    tiles.value = [];
    loading.value = !!store.value && !!selectedSessionId.value;
    searchTimer = setTimeout(() => {
      void refresh({ append: false });
    }, 180);
  }, { flush: 'sync' });
  watch(() => [generation.inferenceLocation?.kind.value, generation.inferenceLocation?.registrationId.value, generation.inferenceLocation?.peerPublicKey.value, generation.inferenceLocation?.editor.value, generation.inferenceLocation?.selection.value, generation.parameters.value, generation.profile.value, generation.files.value, generation.loras.value, generation.imageInputs.value,
    generation.library.selectedCandidateKey.value, generation.library.components.value.map(value => value.selectedCandidateKey), generation.weightResidency.value,
    generation.gpuBudgetMiB.value, generation.preview.value, generation.seedMode.value, generation.layout.value, generation.debug.value,
    generation.retainModel.value, generation.keepPreviews.value, generation.maxPreviews.value, generation.maxResults.value, count.value], () => {
    if (compositionRunning.value) {
      return;
    }
    touchDraft();
    if (!editorReady.value || (generation.draftRestoreDisabled?.value ?? generation.draftDisabled.value)) {
      return;
    }
    rememberDraft();
    clearTimeout(timer);
    timer = setTimeout(() => {
      void saveDraft();
    }, 500);
  }, { deep: true, flush: 'sync' });
  watch(() => generation.draftRestoreDisabled?.value ?? generation.formDisabled.value, value => {
    if (!value && !compositionRunning.value) {
      void restoreActiveDraft();
    }
  });
  const unsubscribe = storageService.subscribeToChanges({
    listener: ({ event }) => {
      switch (event.type) {
      case 'migration': break;
      case 'chat_meta_and_chat_group': case 'chat_content': case 'chat_content_generation': case 'settings': case 'model_graph_registry': case 'naidan_rpc_registry': case 'binary_objects': return;
      default: {
        const exhaustive: never = event;
        throw new Error(String(exhaustive));
      }
      }
      compositionAbort?.abort(new Error('The storage changed.'));
      initialized.value = false;
      epoch++;
      queryEpoch++;
      detailEpoch++;
      storageRevision.value++;
      touchDraft();
      void queries.dispose();
      queries = createImageGenerationQueryClient();
      clearTimeout(searchTimer);
      store.value = undefined;
      catalog.value = undefined;
      sessions.value = [];
      selectedSessionId.value = undefined;
      editingSessionId.value = undefined;
      pendingDeletions.value = [];
      deletedAssetIds.value = [];
      operationProgress.value = undefined;
      visibility.value = 'active';
      hasGeneratedImages.value = false;
      monitorIntent.value = undefined;
      monitorRevision++;
      monitorFailure.value = '';
      sessionPresentation.clear();
      compositionTarget.value = undefined;
      generationOperationProgress.value = undefined;
      translationMemory.clear();
      sessionUseFailure.value = "";
      drafts.clear();
      attempts.clear();
      sources.clear();
      tiles.value = [];
      runs.value = [];
      operations.value = [];
      runsWithAssets.value = [];
      savedImageCounts.value = new Map();
      selection.value = [];
      closeDetails();
      clearTimeout(timer);
      void reload();
    },
  });
  onMounted(() => {
    void reload();
  });
  onScopeDispose(() => {
    compositionAbort?.abort(new DOMException('Workspace closed.', 'AbortError'));
    translationMemory.clear();
    rememberDraft();
    void saveDraft();
    disposed = true;
    queryEpoch++;
    detailEpoch++;
    clearTimeout(timer);
    clearTimeout(searchTimer);
    void queries.dispose();
    unsubscribe();
    unsubscribeRuns();
    unsubscribeOperations();
  });
  return {
    composition,
    compositionSupported,
    compositionRunning,
    generationOperationProgress,
    compositionProgress,
    generateComposition,
    cancelComposition,
    operations,
    sessionUseFailure,
    sessionUseSaving,
    retrySessionUse,
    monitorPresentation,
    monitorSaving,
    monitorFailure,
    setMonitorPresentation,
    sessionPresentation,
    translationMemory,
    initialized,
    persistenceMode,
    storageUnavailable,
    useTemporary,
    assistantVisibility,
    deleteSession,
    updateSessionTranslation,
    assistantLayout,
    experimentalNoticeVisible,
    updatePreferences,
    available,
    catalog,
    store,
    sessions,
    currentSession,
    selectedSessionId,
    editorReady,
    editorDeferred,
    count,
    loading,
    switching,
    starting,
    mutation,
    busy,
    failure,
    warnings,
    text,
    visibility,
    pendingDeletions,
    deletedAssetIds,
    operationProgress,
    curate,
    retryDeletions,
    runAssets,
    connectChat,
    onlyFavorite,
    filterTagId,
    userTags,
    mode,
    runs,
    runsWithAssets,
    savedImageCounts,
    tiles,
    nextCursor,
    total,
    selection,
    details,
    draftStatus,
    draftFailure,
    draftRevision,
    inspectedTile,
    inspectLoading,
    inspectFailure,
    runState,
    hasPendingSave,
    editor,
    reload,
    refresh,
    selectSession,
    newSession,
    renameSession,
    generate,
    retrySave,
    editTag,
    getImage,
    hasTag,
    toggleTag,
    toggleSelection,
    inspect,
    closeDetails,
    setPromptDraft,
    reuse,
    saveDraft,
    flushDraft,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {
        // Export internal state and logic used only for testing here. Do not reference these in production logic.
        // ESLint-required for useXxx return objects.
      },
    }) || {}),
  };
}

export type ImageGenerationWorkspaceView = ReturnType<typeof useImageGenerationWorkspace>;
export const TEST_ONLY = {
};
