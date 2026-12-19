import type { StorageSnapshot, ProviderMigrationChunkDto } from './migration-chunk';
import { writeStoredBootstrapStorageType } from './bootstrap-storage-type';
import { migrateLegacyFeatureFlags, readLegacyFeaturePreferences } from './legacy-feature-flags-migration';
import type { ModelGraphRegistration } from '@/01-models/model-graph-registry';
import { readModelGraphRegistry, writeModelGraphRegistry, sameModelGraphRegistry, type ModelGraphRegistryAccess, type ModelGraphRegistrySnapshot } from './model-graph-registry';
export { areModelBindingSnapshotsEqual } from './model-binding';
import { cloneOptionalEndpoint } from '@/01-models/endpoint';
import { captureImageGenerationDraft } from '@/00-format/mapper/image-generation';
import { captureImageGenerationRecord } from '@/00-format/mapper/image-generation-history';
import type { ImageGenerationOperationId, ImageGenerationSessionId } from '@/01-models/ids';
import type { ImageGenerationResultExportSnapshot } from './image-generation-results-export';
import type { ImageGenerationExportSnapshot } from './image-generation-export';
import type { ImageGenerationAsset, ImageGenerationSessionDraft, ImageGenerationRun } from '@/01-models/image-generation';
import type { ImageGenerationStoreAccess } from './image-generation';
import type { ImageGenerationBinaryFile } from './image-generation-binaries';
import type { BackupRestoreData, BackupSource, BuildBackupAppendSnapshot } from './backup-types';
import { prepareModelLaunchChat, detachRemovedModelLaunchOwners, detachModelLaunchOwner, detachModelLaunchChatGroupOwners, readModelLaunch, observeModelLaunch, forgetModelLaunches, type ModelLaunchChatRequest } from './model-launch';
import { ChatContentBindingChangedError, createChatContentWrite, readChatContentWrite, withChatContentWrite, chatContentFingerprint, snapshotChatContent, type ChatContentWrite, type ChatContentModelBinding } from './chat-content-binding';
import { resolveChatModelBinding } from '@/01-models/chat-model-binding';
export { ChatContentBindingChangedError } from './chat-content-binding';
export type { ChatContentWrite, ChatContentModelBinding } from './chat-content-binding';
import { captureModelBinding, promoteModelBinding, sameModelBindingFields, type ModelBindingSnapshot, type ModelBindingPromotionResult } from './model-binding';
export type { ModelBindingSnapshot, ModelBindingPromotionResult } from './model-binding';
import { prepareLocalModelChat, type LocalModelChatRequest } from './local-model-chat';
import { localModelPromotionChanges, localModelReferenceIds, observeLocalModelReferences, observedLocalModelReferenceOwners, promoteLocalModelId, promoteLocalTitleModel, promoteScopedLocalTitleModel, rememberSavedLocalModelReference, savedLocalModelReferences, sameLocalModelBinding, type LocalModelReferenceOwner, type LocalModelPromotion } from './local-model-references';
export { sameLocalModelBinding } from './local-model-references';
export type { LocalModelPromotion } from './local-model-references';
export type { LocalModelChatRequest } from './local-model-chat';
import { iterateAttachmentParts } from './message-attachments';
import type { Chat, Settings, ChatGroup, SidebarItem, ChatSummary, ChatMeta, ChatContent, Hierarchy, BinaryObject, Volume, VolumeType, Mount, StorageType } from '@/01-models/types';
import { DEFAULT_SETTINGS, DEFAULT_SETTINGS_ENDPOINT } from '@/01-models/types';
// eslint-disable-next-line local-rules/enforce-dependency-directions -- TODO(dependency-direction): Move storage notification text translation to the application layer.
import { ensureStrings } from '@/strings';
import type { IStorageProvider } from './interface';
import { LocalStorageProvider } from './local-storage';
import { MemoryStorageProvider } from './memory-storage';
import { checkOPFSSupport } from '@/utils/opfs-detection';
// eslint-disable-next-line local-rules/enforce-dependency-directions -- TODO(dependency-direction): Replace the application event dependency with a storage service event API.
import { useGlobalEvents } from '@/composables/useGlobalEvents';
import { SYNC_LOCK_KEY, LOCK_METADATA, LOCK_CHAT_CONTENT_PREFIX } from '@/constants';
import { chatToDto } from '@/00-format/mapper/mappers';
import type { BinaryObjectId, ChatGroupId, ChatId, VolumeId } from '@/01-models/ids';
import { StorageSynchronizer, type ChangeListener, type StorageChangeEvent } from './synchronizer';
import { idToRaw, toChatId, toBinaryObjectId } from '@/01-models/ids';
import type { ImageGenerationId } from '@/01-models/ids';
import type { ImageGenerationRecord } from '@/01-models/image-generation-history';
import type { NaidanRpcRegistration } from '@/01-models/naidan-rpc';
import { readNaidanRpcRegistry, writeNaidanRpcRegistry, sameNaidanRpcRegistry } from './naidan-rpc-registry';
import type { NaidanRpcRegistryAccess, NaidanRpcRegistrySnapshot } from './naidan-rpc-registry';
import type { LazyVolumeState, ManagedVolumeReference } from '@/01-models/volume-access';
import type { VolumeAccess } from './volume-access';
import type { LazyVolumeManager, ManagedVolumeConnection } from './lazy-volumes';
import { readLazyVolumeState, subscribeLazyVolumeState } from './lazy-volume-state';
import { BinaryObjectReads, type BinaryObjectRead, type BinaryObjectReadInvalidation } from './binary-object-reads';
import { nanoid } from 'nanoid';
export type { BinaryObjectRead } from './binary-object-reads';

/** New IDs owned by a proposed chat-content write. */
export type ChatContentAttachmentFile = { binaryObjectId: BinaryObjectId, blob: Blob, name: string };

async function createStorageProvider({ type }: { type: 'local' | 'opfs' | 'memory' }): Promise<IStorageProvider> {
  switch (type) {
  case 'opfs': {
    const { OPFSStorageProvider } = await import('./opfs-storage');
    return OPFSStorageProvider.create();
  }
  case 'local': return new LocalStorageProvider();
  case 'memory': return new MemoryStorageProvider();
  default: {
    const exhaustive: never = type;
    throw new Error(`Unhandled storage type: ${exhaustive}`);
  }
  }
}

// Match Wesh VFS lexical mount normalization without introducing a storage -> feature dependency.
function normalizeMountPathForComparison({ mountPath }: { mountPath: string }): string {
  const normalizedSegments: string[] = [];
  for (const segment of mountPath.split('/')) {
    if (segment.length === 0 || segment === '.') {
      continue;
    }
    if (segment === '..') {
      normalizedSegments.pop();
      continue;
    }
    normalizedSegments.push(segment);
  }
  return normalizedSegments.length === 0 ? '/' : `/${normalizedSegments.join('/')}`;
}

function mountPathsAreEquivalent({ left, right }: { left: string, right: string }): boolean {
  return normalizeMountPathForComparison({ mountPath: left }) === normalizeMountPathForComparison({ mountPath: right });
}


/**
 * StorageService
 *
 * Orchestrates atomic storage operations across multiple tabs using Web Locks.
 *
 * FUTURE DIRECTION:
 * We are moving away from positional save methods (e.g. saveChat with index)
 * towards a decoupled "Load-and-Update" pattern.
 * Use `updateHierarchy` for structural changes.
 */
export class StorageService {
  private readonly lazyVolumeManagers = new WeakMap<IStorageProvider, LazyVolumeManager>();
  private readonly loadingLazyVolumeManagers = new WeakMap<IStorageProvider, Promise<LazyVolumeManager>>();
  private lazyVolumeResetDepth = 0;
  private lazyVolumeGeneration = 0;

  /** Drain outside metadata locks: filesystem callbacks may themselves finish
   * index publication. Provider replacement owns the later physical mutation. */
  private async beginLazyVolumeReset({ pending }: { pending: 'discard' | 'reject' }): Promise<() => void> {
    this.lazyVolumeResetDepth++;
    this.lazyVolumeGeneration++;
    try {
      const provider = this.provider;
      if (provider !== null) {
        const manager = this.lazyVolumeManagers.get(provider) ?? await this.loadingLazyVolumeManagers.get(provider);
        if (manager !== undefined) {
          switch (pending) {
          case 'reject':
            if (manager.hasUnpublished()) {
              throw new Error('Finish saving attached folders before switching storage');
            }
            break;
          case 'discard': break;
          default: {
            const exhaustive: never = pending;
            throw new Error(String(exhaustive));
          }
          }
          await manager.dispose();
          this.lazyVolumeManagers.delete(provider);
          this.loadingLazyVolumeManagers.delete(provider);
        }
      }
      return () => {
        this.lazyVolumeResetDepth--;
      };
    } catch (error) {
      this.lazyVolumeResetDepth--;
      throw error;
    }
  }

  private async getLazyVolumeManager(): Promise<LazyVolumeManager> {
    if (this.lazyVolumeResetDepth > 0) {
      throw new DOMException('Storage is being reset', 'InvalidStateError');
    }
    const provider = this.getProvider();
    const generation = this.lazyVolumeGeneration;
    const current = this.lazyVolumeManagers.get(provider);
    if (current !== undefined) {
      return current;
    }
    let pending = this.loadingLazyVolumeManagers.get(provider);
    if (pending === undefined) {
      pending = import('./lazy-volumes').then(({ createLazyVolumeManager }) => {
        const manager = createLazyVolumeManager({ provider });
        this.lazyVolumeManagers.set(provider, manager);
        return manager;
      });
      this.loadingLazyVolumeManagers.set(provider, pending);
    }
    try {
      const manager = await pending;
      if (this.lazyVolumeResetDepth > 0 || this.provider !== provider || this.lazyVolumeGeneration !== generation) {
        throw new DOMException('Storage changed while preparing folder access', 'InvalidStateError');
      }
      return manager;
    } finally {
      this.loadingLazyVolumeManagers.delete(provider);
    }
  }

  private localModelPromotionListeners = new Set<({ promotion }: { promotion: LocalModelPromotion }) => void>();

  subscribeLocalModelPromotions({ listener }: { listener({ promotion }: { promotion: LocalModelPromotion }): void }): () => void {
    this.localModelPromotionListeners.add(listener);
    return () => {
      this.localModelPromotionListeners.delete(listener);
    };
  }

  private provider: IStorageProvider | null = null;
  private currentType: 'local' | 'opfs' | 'memory' | null = null;
  private synchronizer: StorageSynchronizer;
  private providerGeneration = 0;
  private chatModelBindingRevisions = new Map<ChatId, number>();
  private chatGroupModelBindingRevisions = new Map<ChatGroupId, number>();
  private readonly contentWrites = new WeakSet<ChatContentWrite>();
  private readonly rpcRegistryListeners = new Set<() => void>();
  private readonly currentSettingsStorageListeners = new Set<ChangeListener>();
  private readonly binaryObjectReads = new BinaryObjectReads();
  private readonly receivedBinaryObjectDeletions = new Set<string>();

  constructor() {
    this.synchronizer = new StorageSynchronizer();
    this.synchronizer.subscribe({
      listener: ({ event }) => {
        switch (event.type) {
        case 'migration':
          this.providerGeneration++;
          if (event.volumeFilesRemoved === true) {
            void this.beginLazyVolumeReset({ pending: 'discard' }).then(release => release()).catch(error => {
              const { addErrorEvent } = useGlobalEvents();
              addErrorEvent({ source: 'StorageService:volume-reset', message: 'Could not close folder access after a storage change.', details: error });
            });
          }
          if (this.provider !== null) {
            forgetModelLaunches({ provider: this.provider });
          }
          break;
        case 'binary_objects':
          this.receiveBinaryObjectDeletion({ deletion: event.deletion });
          break;
        case 'chat_meta_and_chat_group': case 'chat_content': case 'chat_content_generation':
        case 'settings': case 'model_graph_registry': case 'naidan_rpc_registry':
          break;
        default: {
          const exhaustive: never = event;
          throw new Error(String(exhaustive));
        }
        }
      },
    });
  }

  /**
   * Returns the current storage provider.
   */
  private getProvider(): IStorageProvider {
    if (!this.provider) {
      throw new Error('StorageService not initialized. Call init() first.');
    }
    return this.provider;
  }

  private assertChatContentWriteCurrent({ id, write }: { id: ChatId, write: ChatContentWrite }): void {
    if (!this.contentWrites.has(write)) {
      throw new ChatContentBindingChangedError();
    }
    readChatContentWrite({ write, id });
  }

  private observeChatMetaRead({ provider, id, meta }: { provider: IStorageProvider, id: ChatId, meta: ChatMeta | null }): void {
    if (meta !== null) {
      this.observeLocalReferences({ provider, owner: { kind: 'chat', id }, modelIds: localModelReferenceIds({ modelId: meta.modelId, titleGeneration: meta.titleGeneration }) });
      observeModelLaunch({ provider, meta });
      return;
    }
    const phase = readModelLaunch({ provider, chatId: id })?.phase;
    switch (phase) {
    case 'active': detachModelLaunchOwner({ provider, chatId: id });
      break;
    case 'reserved': case 'detached': case undefined: break;
    default: {
      const exhaustive: never = phase;
      throw new Error(String(exhaustive));
    }
    }
  }

  private observeLocalReferences({ provider, owner, modelIds }: {
    provider: IStorageProvider, owner: LocalModelReferenceOwner, modelIds: readonly string[],
  }): void {
    observeLocalModelReferences({ provider, owner, modelIds });
    const references = savedLocalModelReferences({ modelIds });
    if (!references.length) {
      return;
    }
    // A selection or a late read can arrive after a fast background copy.
    // Reuse its proven result after the current operation releases its lock.
    const isStorageCurrent = this.captureSettingsStorage();
    queueMicrotask(() => {
      for (const reference of references) {
        if (!reference.isCurrent() || !isStorageCurrent()) {
          continue;
        }
        void this.promoteLocalModelReferences({ mappings: [reference], isCurrent: () => reference.isCurrent() && isStorageCurrent(), retain: reference.retain, isModelCurrent: () => reference.isCurrent(), isIdentityCurrent: () => reference.isIdentityCurrent(), withCurrentFiles: ({ operation }) => reference.withCurrentFiles({ operation }) })
          .catch(error => this.handleStorageError({ error, source: 'promoteLocalModelReferences' }));
      }
    });
  }

  /** A narrow File-to-OPFS identity change; it never rewrites chat content. */
  async promoteLocalModelReferences({ mappings, isCurrent, retain, isModelCurrent, isIdentityCurrent, withCurrentFiles }: {
    mappings: readonly { sourceModelId: string, modelId: string }[], isCurrent(): boolean, retain(): { release(): void }, isModelCurrent({ modelId }: { modelId: string }): boolean, isIdentityCurrent({ modelId }: { modelId: string }): boolean, withCurrentFiles({ modelIds, operation }: { modelIds: readonly string[], operation(): Promise<void> }): Promise<void>,
  }): Promise<void> {
    if (!isCurrent()) {
      return;
    }
    const provider = this.getProvider();
    const isStorageCurrent = this.captureSettingsStorage();
    const current = () => isCurrent() && isStorageCurrent();
    const replacements = new Map(mappings.filter(mapping => isModelCurrent({ modelId: mapping.modelId })).map(mapping => [mapping.sourceModelId, mapping.modelId]));
    for (const mapping of mappings) {
      rememberSavedLocalModelReference({ reference: { ...mapping, isCurrent: () => isCurrent() && isModelCurrent({ modelId: mapping.modelId }), isIdentityCurrent: () => isIdentityCurrent({ modelId: mapping.modelId }), retain, withCurrentFiles: ({ operation }) => withCurrentFiles({ modelIds: [mapping.modelId], operation }) } });
    }
    let settingsWritten = false;
    const changedOwners: string[] = [];
    const promotions: LocalModelPromotion[] = [];
    const pin = retain();
    try {
      await withCurrentFiles({
        modelIds: mappings.map(mapping => mapping.modelId),
        operation: () => this.synchronizer.withLock({
          lockKey: LOCK_METADATA,
          fn: () => this.synchronizer.withLock({
            lockKey: SYNC_LOCK_KEY,
            fn: async () => {
              if (!current()) {
                return;
              }
              let settings = await provider.loadSettings();
              if (!current()) {
                return;
              }
              const owners = observedLocalModelReferenceOwners({ provider, sourceModelIds: mappings.map(mapping => mapping.sourceModelId) });
              for (const owner of owners) {
                if (!current()) {
                  return;
                }
                switch (owner.kind) {
                case 'global': {
                  if (settings === null) {
                    continue;
                  }
                  const defaultModelId = promoteLocalModelId({ endpoint: settings.endpoint, modelId: settings.defaultModelId, mappings: replacements });
                  const titleGeneration = promoteLocalTitleModel({ endpoint: settings.endpoint, titleGeneration: settings.titleGeneration, mappings: replacements });
                  if (defaultModelId !== settings.defaultModelId || titleGeneration !== settings.titleGeneration) {
                    if (!current()) {
                      return;
                    }
                    settings = { ...settings, defaultModelId, titleGeneration };
                    // A provider can commit and then lose its acknowledgement. Other
                    // pages must re-read even when this attempt rejects.
                    settingsWritten = true;
                    await provider.saveSettings({ settings });
                  }
                  const changes = localModelPromotionChanges({ fields: { modelId: defaultModelId, titleGeneration }, endpoint: settings.endpoint, mappings: replacements });
                  if (changes.length) {
                    promotions.push({ owner, changes, isCurrent: current });
                  }
                  break;
                }
                case 'chat_group': {
                  const chatGroup = await provider.loadChatGroupConfiguration({ id: owner.id });
                  if (!chatGroup || !current()) {
                    continue;
                  }
                  const endpoint = resolveChatModelBinding({ chat: {}, chatGroup, settings }).chatGroup.endpoint;
                  const modelId = promoteLocalModelId({ endpoint, modelId: chatGroup.modelId, mappings: replacements });
                  const titleGeneration = promoteScopedLocalTitleModel({ endpoint, titleGeneration: chatGroup.titleGeneration, mappings: replacements });
                  if (modelId !== chatGroup.modelId || titleGeneration !== chatGroup.titleGeneration) {
                    changedOwners.push(idToRaw({ id: owner.id }));
                    // Sidebar items belong to the separate hierarchy, never this DTO.
                    await provider.saveChatGroup({ chatGroup: { ...chatGroup, modelId, titleGeneration, items: [] } });
                  }
                  const changes = localModelPromotionChanges({ fields: { modelId, titleGeneration }, endpoint, mappings: replacements });
                  if (changes.length) {
                    promotions.push({ owner, changes, isCurrent: current });
                  }
                  break;
                }
                case 'chat': {
                  const meta = await provider.loadChatMeta({ id: owner.id });
                  if (!meta || !current()) {
                    continue;
                  }
                  const chatGroup = meta.groupId == null ? undefined : await provider.loadChatGroupConfiguration({ id: meta.groupId });
                  if (!current()) {
                    return;
                  }
                  const endpoint = resolveChatModelBinding({ chat: meta, chatGroup, settings }).chat.endpoint;
                  const modelId = promoteLocalModelId({ endpoint, modelId: meta.modelId, mappings: replacements });
                  const titleGeneration = promoteScopedLocalTitleModel({ endpoint, titleGeneration: meta.titleGeneration, mappings: replacements });
                  if (modelId !== meta.modelId || titleGeneration !== meta.titleGeneration) {
                    changedOwners.push(idToRaw({ id: owner.id }));
                    await provider.saveChatMeta({ meta: { ...meta, modelId, titleGeneration } });
                  }
                  const changes = localModelPromotionChanges({ fields: { modelId, titleGeneration }, endpoint, mappings: replacements });
                  if (changes.length) {
                    promotions.push({ owner, changes, isCurrent: current });
                  }
                  break;
                }
                default: {
                  const exhaustive: never = owner;
                  throw new Error(String(exhaustive));
                }
                }
              }
            },
          }),
        }),
      });
    } finally {
      try {
        for (const promotion of promotions) {
          for (const listener of this.localModelPromotionListeners) {
            try {
              listener({ promotion });
            } catch (error) {
              console.error('Could not reflect a saved local model', error);
            }
          }
        }
      } finally {
        pin.release();
        if (settingsWritten) {
          this.notify({ event: { type: 'settings', timestamp: Date.now() } });
        }
        for (const id of changedOwners) {
          this.notify({ event: { type: 'chat_meta_and_chat_group', id, timestamp: Date.now() } });
        }
      }
    }
  }

  async init({ type }: { type: 'local' | 'opfs' | 'memory' }) {
    const releaseVolumes = await this.beginLazyVolumeReset({ pending: 'discard' });
    try {
      await this.synchronizer.withLock({
        fn: async () => {
          this.providerGeneration++;
          if (this.provider !== null) {
            forgetModelLaunches({ provider: this.provider });
          }
          if (this.provider) {
            this.emitRpcRegistryChange();
          }
          const isOPFSSupported = await checkOPFSSupport();
          const targetType = type === 'opfs' && !isOPFSSupported ? 'local' : type;
          const provider = await createStorageProvider({ type: targetType });
          await provider.init();
          await migrateLegacyFeatureFlags({ type: targetType, provider });
          this.currentType = targetType;
          this.provider = provider;
          this.binaryObjectReads.replaceProvider();
        },
        lockKey: SYNC_LOCK_KEY,
        ...this.getLockOptions({ source: 'init' }),
      });
    } finally {
      releaseVolumes();
    }
  }

  getCurrentType(): 'local' | 'opfs' | 'memory' {
    if (!this.currentType) {
      throw new Error('StorageService not initialized. Call init() first.');
    }
    return this.currentType;
  }

  get canPersistBinary(): boolean {
    return this.getProvider().canPersistBinary;
  }

  // --- Synchronization ---

  subscribeToChanges({ listener, includeLocalSettingsStorageChanges }: { listener: ChangeListener, includeLocalSettingsStorageChanges?: true }) {
    const unsubscribe = this.synchronizer.subscribe({ listener });
    if (includeLocalSettingsStorageChanges) {
      this.currentSettingsStorageListeners.add(listener);
    }
    return () => {
      unsubscribe();
      this.currentSettingsStorageListeners.delete(listener);
    };
  }

  /** Refresh mounted Settings after the current tab replaces or clears its storage. */
  async notifyCurrentSettingsAfterStorageChange(): Promise<void> {
    const event: StorageChangeEvent = { type: 'migration', timestamp: Date.now() };
    await Promise.allSettled(Array.from(this.currentSettingsStorageListeners, async listener => listener({ event })));
  }

  notify({ event }: { event: StorageChangeEvent }): void {
    if (event.type === 'naidan_rpc_registry' || event.type === 'migration') {
      this.emitRpcRegistryChange();
    }
    this.synchronizer.notify({ event });
  }

  /** Observe both this page's changes and synchronization hints from other
   * pages. A hint requires reading storage; it never contains authority. */
  subscribeNaidanRpcRegistryChanges({ listener }: { listener(): void }): () => void {
    this.rpcRegistryListeners.add(listener);
    const unsubscribe = this.synchronizer.subscribe({
      listener: ({ event }) => {
        if (event.type === 'naidan_rpc_registry' || event.type === 'migration') {
          try {
            listener();
          } catch { /* Synchronization hints are observation only. */ }
        }
      },
    });
    return () => {
      this.rpcRegistryListeners.delete(listener);
      unsubscribe();
    };
  }

  private emitRpcRegistryChange(): void {
    for (const listener of this.rpcRegistryListeners) {
      try {
        listener();
      } catch { /* Observers cannot change a storage commit's outcome. */ }
    }
  }

  // --- Hierarchy Management (Atomic) ---

  async loadHierarchy(): Promise<Hierarchy> {
    return await this.getProvider().loadHierarchy() ?? { items: [] };
  }

  /**
   * Performs an atomic update on the sidebar hierarchy.
   * Prevents lost updates when multiple tabs are reordering or adding chats.
   */
  async updateHierarchy({ updater, contentWrite }: { updater: ({ current }: { current: Hierarchy }) => Hierarchy | Promise<Hierarchy>, contentWrite?: { id: ChatId, write: ChatContentWrite } }): Promise<void> {
    const provider = this.getProvider();
    const isCurrent = this.captureSettingsStorage();
    const assertCurrent = () => {
      if (!isCurrent()) {
        throw new ChatContentBindingChangedError();
      }
      if (contentWrite !== undefined) {
        this.assertChatContentWriteCurrent(contentWrite);
      }
    };
    try {
      await this.synchronizer.withLock({
        fn: async () => {
          assertCurrent();
          const stored = await provider.loadHierarchy();
          assertCurrent();
          const current = stored ?? { items: [] };
          const before = structuredClone(current);
          const updated = await updater({ current: current });
          assertCurrent();
          await this.synchronizer.withLock({
            lockKey: SYNC_LOCK_KEY,
            fn: async () => {
              assertCurrent();
              await detachRemovedModelLaunchOwners({ provider, after: updated });
              assertCurrent();
              await provider.saveHierarchy({ hierarchy: updated });
            },
          });
          const locationFor = ({ hierarchy, chatId }: { hierarchy: Hierarchy, chatId: ChatId }): string | undefined => {
            const item = hierarchy.items.find(item => {
              switch (item.type) {
              case 'chat': return item.id === chatId;
              case 'chat_group': return item.chat_ids.includes(chatId);
              default: {
                const exhaustive: never = item;
                throw new Error(String(exhaustive));
              }
              }
            });
            if (item === undefined) {
              return undefined;
            }
            switch (item.type) {
            case 'chat': return 'chat';
            case 'chat_group': return `chat_group:${idToRaw({ id: item.id })}`;
            default: {
              const exhaustive: never = item;
              throw new Error(String(exhaustive));
            }
            }
          };
          const affectedIds = new Set([...before.items, ...updated.items].flatMap(item => {
            switch (item.type) {
            case 'chat': return [item.id];
            case 'chat_group': return item.chat_ids;
            default: {
              const exhaustive: never = item;
              throw new Error(String(exhaustive));
            }
            }
          }));
          for (const chatId of affectedIds) {
            if (locationFor({ hierarchy: before, chatId }) !== locationFor({ hierarchy: updated, chatId })) {
              this.chatModelBindingRevisions.set(chatId, (this.chatModelBindingRevisions.get(chatId) ?? 0) + 1);
            }
          }
        },
        lockKey: LOCK_METADATA,
        ...this.getLockOptions({ source: 'updateHierarchy' }),
      });
      this.notify({ event: { type: 'chat_meta_and_chat_group', timestamp: Date.now() } });
    } catch (error) {
      if (!(error instanceof ChatContentBindingChangedError)) {
        await this.handleStorageError({ error, source: 'updateHierarchy' });
      }
      throw error;
    }
  }

  /** An in-memory capability for an async operation, not a persisted identifier. */
  captureModelLaunchStorage(): () => boolean {
    return this.captureSettingsStorage();
  }

  /** Replacing or restoring a provider invalidates queued editor writes even
   * when its storage type and underlying provider instance stay the same. */
  captureSettingsStorage(): () => boolean {
    const provider = this.getProvider(), generation = this.providerGeneration;
    return () => provider === this.getProvider() && generation === this.providerGeneration;
  }

  async updateSettingsForStorage({ isCurrent, updater }: {
    isCurrent(): boolean,
    updater({ current }: { current: Settings | null }): Settings | Promise<Settings>,
  }): Promise<'saved' | 'changed'> {
    try {
      const outcome = await this.synchronizer.withLock({
        fn: async () => {
          if (!isCurrent()) {
            return 'changed' as const;
          }
          const provider = this.getProvider();
          const current = await provider.loadSettingsOrThrowOnError();
          if (!isCurrent()) {
            return 'changed' as const;
          }
          const updated = await updater({ current });
          if (!isCurrent()) {
            return 'changed' as const;
          }
          await provider.saveSettings({ settings: updated });
          this.observeLocalReferences({ provider, owner: { kind: 'global' }, modelIds: localModelReferenceIds({ modelId: updated.defaultModelId, titleGeneration: updated.titleGeneration }) });
          return 'saved' as const;
        },
        lockKey: SYNC_LOCK_KEY,
        ...this.getLockOptions({ source: 'updateSettingsForStorage' }),
      });
      switch (outcome) {
      case 'saved': this.notify({ event: { type: 'settings', timestamp: Date.now() } });
        return outcome;
      case 'changed': return outcome;
      default: {
        const exhaustive: never = outcome;
        throw new Error(String(exhaustive));
      }
      }
    } catch (error) {
      await this.handleStorageError({ error, source: 'updateSettingsForStorage' });
      throw error;
    }
  }

  /** Synchronous guards read the latest receipt observed by a durable read. */
  getModelLaunch({ chatId }: { chatId: ChatId }) {
    return this.provider === null ? undefined : readModelLaunch({ provider: this.provider, chatId });
  }

  /** A launch never holds a storage lock across metadata or payload requests. */
  async prepareModelLaunchChat({ request, signal }: { request: ModelLaunchChatRequest, signal: AbortSignal }): Promise<Chat> {
    const provider = this.getProvider();
    const isCurrent = this.captureModelLaunchStorage();
    if (this.currentType !== 'memory' && (typeof navigator === 'undefined' || !navigator.locks?.request)) {
      throw new Error('Model launch requires storage locking');
    }
    try {
      const chat = await this.synchronizer.withLock({
        lockKey: LOCK_METADATA,
        fn: () => this.synchronizer.withLock({
          lockKey: SYNC_LOCK_KEY,
          fn: () => this.synchronizer.withLock({
            lockKey: `${LOCK_CHAT_CONTENT_PREFIX}${idToRaw({ id: request.chatId })}`,
            fn: async () => {
              signal.throwIfAborted();
              if (!isCurrent()) {
                throw new Error('Model launch storage changed');
              }
              // Finish a started durable write sequence even if navigation changes.
              return prepareModelLaunchChat({
                provider,
                request,
                beforeWrite: () => {
                  signal.throwIfAborted();
                  if (!isCurrent()) {
                    throw new Error('Model launch storage changed');
                  }
                },
              });
            },
          }),
        }),
      });
      this.notify({ event: { type: 'chat_meta_and_chat_group', timestamp: Date.now() } });
      return chat;
    } catch (error) {
      if (!signal.aborted) {
        await this.handleStorageError({ error, source: 'prepareModelLaunchChat' });
      }
      throw error;
    }
  }

  // --- Persistence Methods ---

  async prepareLocalModelChat({ request, signal, isCurrent }: { request: LocalModelChatRequest, signal: AbortSignal, isCurrent?: () => boolean }): Promise<Chat> {
    const provider = this.getProvider();
    const isStorageCurrent = this.captureSettingsStorage();
    if (this.currentType !== 'memory' && (typeof navigator === 'undefined' || !navigator.locks?.request)) {
      throw new Error('Local model launch requires storage locking');
    }
    const chat = await this.synchronizer.withLock({
      lockKey: LOCK_METADATA,
      fn: () => this.synchronizer.withLock({
        lockKey: SYNC_LOCK_KEY,
        fn: () => this.synchronizer.withLock({
          lockKey: `${LOCK_CHAT_CONTENT_PREFIX}${idToRaw({ id: request.chatId })}`,
          fn: async () => {
            signal.throwIfAborted();
            if (!isStorageCurrent() || (isCurrent !== undefined && !isCurrent())) {
              throw new Error('The local model launch source changed');
            }
            const chat = await prepareLocalModelChat({
              provider,
              request,
              beforeWrite: () => {
                signal.throwIfAborted();
                if (!isStorageCurrent() || (isCurrent !== undefined && !isCurrent())) {
                  throw new Error('The local model launch source changed');
                }
              },
            });
            this.observeLocalReferences({ provider, owner: { kind: 'chat', id: chat.id }, modelIds: localModelReferenceIds({ modelId: chat.modelId, titleGeneration: chat.titleGeneration }) });
            if (chat.groupId != null) {
              const chatGroup = await provider.loadChatGroup({ id: chat.groupId });
              if (chatGroup) {
                this.observeLocalReferences({ provider, owner: { kind: 'chat_group', id: chatGroup.id }, modelIds: localModelReferenceIds({ modelId: chatGroup.modelId, titleGeneration: chatGroup.titleGeneration }) });
              }
            }
            return chat;
          },
        }),
      }),
    });
    this.notify({ event: { type: 'chat_meta_and_chat_group', timestamp: Date.now() } });
    return chat;
  }

  async captureModelBinding({ chatId, sourceModelId, isSourceCurrent }: { chatId: ChatId, sourceModelId: string, isSourceCurrent?: () => boolean }): Promise<ModelBindingSnapshot | undefined> {
    const provider = this.getProvider();
    const isStorageCurrent = this.captureSettingsStorage();
    const isCurrent = () => isStorageCurrent() && (isSourceCurrent === undefined || isSourceCurrent());
    return this.synchronizer.withLock({
      lockKey: LOCK_METADATA,
      fn: () => this.synchronizer.withLock({
        lockKey: SYNC_LOCK_KEY,
        fn: () => captureModelBinding({
          provider,
          chatId,
          sourceModelId,
          isCurrent,
          chatRevision: this.chatModelBindingRevisions.get(chatId) ?? 0,
          chatGroupRevision: ({ id }) => this.chatGroupModelBindingRevisions.get(id) ?? 0,
        }),
      }),
    });
  }

  async promoteModelBinding({ expected, modelId, knownMessageIds, knownMessageFingerprints, expectedContent, globalOutcome }: {
    expected: ModelBindingSnapshot, modelId: string, knownMessageIds: readonly import('@/01-models/ids').MessageId[], expectedContent: ChatContentWrite,
    knownMessageFingerprints?: ReadonlyMap<import('@/01-models/ids').MessageId, string>,
    globalOutcome: 'applied' | 'changed' | 'not-targeted',
  }): Promise<ModelBindingPromotionResult> {
    if (!this.contentWrites.has(expectedContent)) {
      throw new ChatContentBindingChangedError();
    }
    if (this.currentType !== 'memory' && (typeof navigator === 'undefined' || !navigator.locks?.request)) {
      switch (expected.chatGroupTarget) {
      case 'candidate': return { chat: 'changed', chatGroup: 'changed', content: 'changed' };
      case 'not-targeted': return { chat: 'changed', chatGroup: 'not-targeted', content: 'changed' };
      default: {
        const exhaustive: never = expected.chatGroupTarget;
        throw new Error(String(exhaustive));
      }
      }
    }
    const provider = this.getProvider();
    const attempted = { metadata: false, content: false };
    try {
      return await this.synchronizer.withLock({
        lockKey: LOCK_METADATA,
        fn: () => this.synchronizer.withLock({
          lockKey: SYNC_LOCK_KEY,
          fn: () => this.synchronizer.withLock({
            lockKey: `${LOCK_CHAT_CONTENT_PREFIX}${idToRaw({ id: expected.chatId })}`,
            fn: () => promoteModelBinding({
              provider,
              expected,
              modelId,
              knownMessageIds,
              knownMessageFingerprints,
              expectedContent,
              globalOutcome,
              chatRevision: this.chatModelBindingRevisions.get(expected.chatId) ?? 0,
              chatGroupRevision: ({ id }) => this.chatGroupModelBindingRevisions.get(id) ?? 0,
              onWriteAttempt: ({ scope }) => {
                switch (scope) {
                case 'metadata': attempted.metadata = true;
                  break;
                case 'content': attempted.content = true;
                  break;
                default: {
                  const exhaustive: never = scope;
                  throw new Error(String(exhaustive));
                }
                }
              },
            }),
          }),
        }),
      });
    } finally {
      // These are invalidation hints, including a write whose acknowledgement
      // failed. Later scope failures must not hide an already committed scope.
      if (attempted.metadata) {
        this.notify({ event: { type: 'chat_meta_and_chat_group', id: idToRaw({ id: expected.chatId }), timestamp: Date.now() } });
      }
      if (attempted.content) {
        this.notify({ event: { type: 'chat_content', id: idToRaw({ id: expected.chatId }), timestamp: Date.now() } });
      }
    }
  }

  // Returning undefined is a conditional no-op, checked under the metadata lock.
  // In particular, delayed background work must never recreate a deleted chat.
  async updateChatMeta({ id, updater, write }: { id: ChatId, updater: ({ current }: { current: ChatMeta | null }) => ChatMeta | undefined | Promise<ChatMeta | undefined>, write?: ChatContentWrite }): Promise<void> {
    const provider = this.getProvider();
    const isCurrent = this.captureSettingsStorage();
    const assertCurrent = () => {
      if (!isCurrent()) {
        throw new ChatContentBindingChangedError();
      }
      if (write !== undefined) {
        this.assertChatContentWriteCurrent({ write, id });
      }
    };
    try {
      let written = false;
      await this.synchronizer.withLock({
        fn: async () => {
          assertCurrent();
          const current = await provider.loadChatMeta({ id });
          assertCurrent();
          this.observeChatMetaRead({ provider, id, meta: current });
          const previousBinding = current === null ? undefined : { endpoint: cloneOptionalEndpoint({ endpoint: current.endpoint }), modelId: current.modelId };
          const updated = await updater({ current: current });
          assertCurrent();
          if (updated === undefined) {
            return;
          }
          await this.synchronizer.withLock({
            lockKey: SYNC_LOCK_KEY,
            fn: async () => {
              assertCurrent();
              await provider.saveChatMeta({ meta: updated });
              this.observeLocalReferences({ provider, owner: { kind: 'chat', id }, modelIds: localModelReferenceIds({ modelId: updated.modelId, titleGeneration: updated.titleGeneration }) });
              if (previousBinding === undefined || !sameModelBindingFields({ left: previousBinding, right: updated })) {
                this.chatModelBindingRevisions.set(id, (this.chatModelBindingRevisions.get(id) ?? 0) + 1);
              }
              observeModelLaunch({ provider, meta: updated });
              written = true;
            },
          });
        },
        lockKey: LOCK_METADATA,
        ...this.getLockOptions({ source: 'updateChatMeta' }),
      });
      if (written) {
        this.notify({ event: { type: 'chat_meta_and_chat_group', id: idToRaw({ id }), timestamp: Date.now() } });
      }
    } catch (error) {
      if (!(error instanceof ChatContentBindingChangedError)) {
        await this.handleStorageError({ error, source: 'updateChatMeta' });
      }
      throw error;
    }
  }

  async loadChatMeta({ id }: { id: ChatId }): Promise<ChatMeta | null> {
    const provider = this.getProvider();
    const meta = await provider.loadChatMeta({ id });
    this.observeChatMetaRead({ provider, id, meta });
    return meta;
  }

  async loadChatContent({ id }: { id: ChatId }): Promise<ChatContent | null> {
    return this.getProvider().loadChatContent({ id });
  }

  async loadChatContentWithoutAttachments({ id }: { id: ChatId }): Promise<ChatContent | null> {
    return this.getProvider().loadChatContentWithoutAttachments({ id });
  }

  /** Capture before mutating a tree. Undefined content is an explicit create-only write. */
  createChatContentWrite({ id, content, binding }: { id: ChatId, content: ChatContent | undefined, binding: ChatContentModelBinding | undefined }): ChatContentWrite {
    const write = createChatContentWrite({ id, content, binding, isCurrent: this.captureSettingsStorage() });
    this.contentWrites.add(write);
    return write;
  }

  async updateChatContent({ id, updater, write, newAttachmentFiles }: { id: ChatId, updater: ({ current }: { current: ChatContent | null }) => ChatContent | Promise<ChatContent>, write: ChatContentWrite, newAttachmentFiles?: readonly ChatContentAttachmentFile[] }): Promise<ChatContent> {
    const provider = this.getProvider();
    if (!this.contentWrites.has(write)) {
      throw new ChatContentBindingChangedError();
    }
    try {
      const persisted = await withChatContentWrite({
        write,
        id,
        operation: async () => {
          const state = readChatContentWrite({ write, id });
          // Application callbacks, attachment work, and proposal construction stay
          // outside storage locks. Freeze the proposal before waiting for a lock.
          const before = await provider.loadChatContent({ id });
          if ((before === null ? undefined : chatContentFingerprint({ content: before })) !== state.baseline) {
            throw new ChatContentBindingChangedError();
          }
          const proposed = snapshotChatContent({ content: await updater({ current: before }) });
          const fingerprint = chatContentFingerprint({ content: proposed });
          await this.synchronizer.withLock({
            lockKey: LOCK_METADATA,
            fn: () =>
              this.synchronizer.withLock({
                lockKey: SYNC_LOCK_KEY,
                fn: () =>
                  this.synchronizer.withLock({
                    lockKey: `${LOCK_CHAT_CONTENT_PREFIX}${idToRaw({ id })}`,
                    fn: async () => {
                      readChatContentWrite({ write, id });
                      const current = await provider.loadChatContent({ id });
                      if ((current === null ? undefined : chatContentFingerprint({ content: current })) !== state.baseline) {
                        throw new ChatContentBindingChangedError();
                      }
                      if (state.binding !== undefined) {
                        const meta = await provider.loadChatMeta({ id });
                        const settings = await provider.loadSettings();
                        if (meta === null) {
                          throw new ChatContentBindingChangedError();
                        }
                        const chatGroup = meta.groupId == null ? undefined : await provider.loadChatGroup({ id: meta.groupId });
                        const resolved = resolveChatModelBinding({ chat: meta, chatGroup, settings });
                        const actual: ChatContentModelBinding = { groupId: meta.groupId == null ? undefined : idToRaw({ id: meta.groupId }), endpoint: resolved.chat.endpoint, modelId: resolved.chat.modelId, endpointSource: resolved.sources.endpoint, modelSource: resolved.sources.modelId };
                        if (actual.groupId !== state.binding.groupId || !sameLocalModelBinding({ left: actual, right: state.binding }) || actual.endpointSource !== state.binding.endpointSource || actual.modelSource !== state.binding.modelSource) {
                          throw new ChatContentBindingChangedError();
                        }
                      }
                      readChatContentWrite({ write, id });
                      const attemptedFiles: BinaryObjectId[] = [];
                      try {
                        for (const { binaryObjectId, blob, name } of newAttachmentFiles ?? []) {
                          if (await provider.getBinaryObject({ binaryObjectId }) != null) {
                            throw new Error('A new chat attachment would overwrite an existing binary object');
                          }
                          readChatContentWrite({ write, id });
                          attemptedFiles.push(binaryObjectId);
                          await provider.saveFile({ binaryObjectId, blob, name, mimeType: blob.type || undefined });
                        }
                        readChatContentWrite({ write, id });
                        await provider.saveChatContent({ id, content: proposed });
                      } catch (error) {
                        // A rejected file write can already have created its body. The
                        // metadata lock still excludes other writers during cleanup.
                        for (const binaryObjectId of attemptedFiles) {
                          try {
                            await provider.deleteBinaryObject({ binaryObjectId });
                          } catch (cleanupError) {
                            console.error('Failed to remove an uncommitted chat attachment:', cleanupError);
                          }
                        }
                        throw error;
                      }
                      state.baseline = fingerprint;
                    },
                  }),
              }),
          });
          return proposed;
        },
      });
      this.notify({ event: { type: 'chat_content', id: idToRaw({ id }), timestamp: Date.now() } });
      return persisted;
    } catch (error) {
      if (!(error instanceof ChatContentBindingChangedError)) {
        await this.handleStorageError({ error, source: 'updateChatContent' });
      }
      throw error;
    }
  }

  async loadChat({ id }: { id: ChatId }): Promise<Chat | null> {
    const provider = this.getProvider();
    const chat = await provider.loadChat({ id });
    if (chat !== null) {
      this.observeChatMetaRead({ provider, id, meta: chat });
    } else {
      const phase = readModelLaunch({ provider, chatId: id })?.phase;
      switch (phase) {
      case 'active': detachModelLaunchOwner({ provider, chatId: id });
        break;
      case 'reserved': case 'detached': case undefined: break;
      default: {
        const exhaustive: never = phase;
        throw new Error(String(exhaustive));
      }
      }
    }
    return chat;
  }

  /** Observe a complete promotion, never its metadata/content write boundary. */
  async loadChatForModelBinding({ id }: { id: ChatId }): Promise<{ status: 'loaded', chat: Chat | null, isCurrent(): boolean } | { status: 'changed' }> {
    const provider = this.getProvider();
    const isCurrent = this.captureSettingsStorage();
    return this.synchronizer.withLock({
      lockKey: LOCK_METADATA,
      fn: () => this.synchronizer.withLock({
        lockKey: SYNC_LOCK_KEY,
        fn: () => this.synchronizer.withLock({
          lockKey: `${LOCK_CHAT_CONTENT_PREFIX}${idToRaw({ id })}`,
          fn: async () => {
            if (!isCurrent()) {
              return { status: 'changed' as const };
            }
            const chat = await provider.loadChat({ id });
            if (!isCurrent()) {
              return { status: 'changed' as const };
            }
            if (chat !== null) {
              this.observeChatMetaRead({ provider, id, meta: chat });
            }
            return { status: 'loaded' as const, chat, isCurrent };
          },
        }),
      }),
    });
  }

  async deleteChat({ id }: { id: ChatId }): Promise<void> {
    try {
      await this.synchronizer.withLock({
        fn: async () => {
          detachModelLaunchOwner({ provider: this.getProvider(), chatId: id });
          await this.getProvider().deleteChat({ id });
          this.chatModelBindingRevisions.set(id, (this.chatModelBindingRevisions.get(id) ?? 0) + 1);
        },
        lockKey: LOCK_METADATA,
        ...this.getLockOptions({ source: 'deleteChat' }),
      });
      this.notify({ event: { type: 'chat_meta_and_chat_group', id: idToRaw({ id }), timestamp: Date.now() } });
    } catch (e) {
      await this.handleStorageError({ error: e, source: 'deleteChat' });
      throw e;
    }
  }

  async updateChatGroup({ id, updater }: { id: ChatGroupId, updater: ({ current }: { current: ChatGroup | null }) => ChatGroup | undefined | Promise<ChatGroup | undefined> }): Promise<void> {
    const provider = this.getProvider();
    const isCurrent = this.captureSettingsStorage();
    try {
      await this.synchronizer.withLock({
        fn: async () => {
          if (!isCurrent()) {
            throw new ChatContentBindingChangedError();
          }
          const current = await provider.loadChatGroup({ id });
          const previousBinding = current === null ? undefined : { endpoint: cloneOptionalEndpoint({ endpoint: current.endpoint }), modelId: current.modelId };
          const updated = await updater({ current: current });
          if (!isCurrent()) {
            throw new ChatContentBindingChangedError();
          }
          if (updated === undefined) {
            return;
          }
          await provider.saveChatGroup({ chatGroup: updated });
          this.observeLocalReferences({ provider, owner: { kind: 'chat_group', id }, modelIds: localModelReferenceIds({ modelId: updated.modelId, titleGeneration: updated.titleGeneration }) });
          if (previousBinding === undefined || !sameModelBindingFields({ left: previousBinding, right: updated })) {
            detachModelLaunchChatGroupOwners({ provider, chatGroupId: id });
            this.chatGroupModelBindingRevisions.set(id, (this.chatGroupModelBindingRevisions.get(id) ?? 0) + 1);
          }
        },
        lockKey: LOCK_METADATA,
        ...this.getLockOptions({ source: 'updateChatGroup' }),
      });
      this.notify({ event: { type: 'chat_meta_and_chat_group', id: idToRaw({ id }), timestamp: Date.now() } });
    } catch (e) {
      await this.handleStorageError({ error: e, source: 'updateChatGroup' });
      throw e;
    }
  }

  async loadChatGroup({ id }: { id: ChatGroupId }): Promise<ChatGroup | null> {
    const provider = this.getProvider();
    const chatGroup = await provider.loadChatGroup({ id });
    if (chatGroup) {
      this.observeLocalReferences({ provider, owner: { kind: 'chat_group', id }, modelIds: localModelReferenceIds({ modelId: chatGroup.modelId, titleGeneration: chatGroup.titleGeneration }) });
    }
    return chatGroup;
  }

  async deleteChatGroup({ id }: { id: ChatGroupId }): Promise<void> {
    try {
      await this.synchronizer.withLock({
        fn: async () => {
          detachModelLaunchChatGroupOwners({ provider: this.getProvider(), chatGroupId: id });
          await this.getProvider().deleteChatGroup({ id });
          this.chatGroupModelBindingRevisions.set(id, (this.chatGroupModelBindingRevisions.get(id) ?? 0) + 1);
        },
        lockKey: LOCK_METADATA,
        ...this.getLockOptions({ source: 'deleteChatGroup' }),
      });
      this.notify({ event: { type: 'chat_meta_and_chat_group', id: idToRaw({ id }), timestamp: Date.now() } });
    } catch (e) {
      await this.handleStorageError({ error: e, source: 'deleteChatGroup' });
      throw e;
    }
  }

  async listChats(): Promise<ChatSummary[]> {
    return this.getProvider().listChats();
  }

  async listChatGroups(): Promise<ChatGroup[]> {
    const provider = this.getProvider();
    const chatGroups = await provider.listChatGroups();
    for (const chatGroup of chatGroups) {
      this.observeLocalReferences({ provider, owner: { kind: 'chat_group', id: chatGroup.id }, modelIds: localModelReferenceIds({ modelId: chatGroup.modelId, titleGeneration: chatGroup.titleGeneration }) });
    }
    return chatGroups;
  }

  async getSidebarStructure(): Promise<SidebarItem[]> {
    const provider = this.getProvider();
    const items = await provider.getSidebarStructure();
    for (const item of items) {
      switch (item.type) {
      case 'chat_group': this.observeLocalReferences({ provider, owner: { kind: 'chat_group', id: item.chatGroup.id }, modelIds: localModelReferenceIds({ modelId: item.chatGroup.modelId, titleGeneration: item.chatGroup.titleGeneration }) });
        break;
      case 'chat': break;
      default: {
        const exhaustive: never = item;
        throw new Error(String(exhaustive));
      }
      }
    }
    return items;
  }

  /** Serialize automatic creation separately from the metadata locks acquired
   * by normal chat creation. The callback publishes the saved chat and hierarchy
   * before another tab can decide whether its history is still empty. */
  async createChatIfHistoryEmpty({ create, isCurrent }: { create(): Promise<Chat | undefined>, isCurrent(): boolean }): Promise<Chat | undefined> {
    const provider = this.getProvider();
    const isStorageCurrent = this.captureSettingsStorage();
    return this.synchronizer.withLock({
      lockKey: `${SYNC_LOCK_KEY}:automatic-chat`,
      fn: async () => {
        if (!isStorageCurrent() || !isCurrent()) {
          return undefined;
        }
        const sidebar = await provider.getSidebarStructure();
        if (!isStorageCurrent() || !isCurrent() || sidebar.length !== 0) {
          return undefined;
        }
        return create();
      },
      ...this.getLockOptions({ source: 'createChatIfHistoryEmpty' }),
    });
  }

  // --- Settings & Bulk ---

  private rpcRegistryPersistence(): NaidanRpcRegistryAccess['persistence'] {
    const type = this.getCurrentType();
    switch (type) {
    case 'local': case 'opfs': return 'durable';
    case 'memory': return 'session';
    default: {
      const exhaustive: never = type;
      throw new Error(String(exhaustive));
    }
    }
  }

  async loadNaidanRpcRegistry(): Promise<NaidanRpcRegistrySnapshot> {
    return this.synchronizer.withLock({
      lockKey: SYNC_LOCK_KEY,
      fn: async () => readNaidanRpcRegistry({
        provider: this.getProvider(),
        providerGeneration: this.providerGeneration,
        persistence: this.rpcRegistryPersistence(),
      }),
    });
  }

  async updateNaidanRpcRegistry({ access, updater }: {
    access: NaidanRpcRegistryAccess,
    updater({ registrations }: { registrations: readonly NaidanRpcRegistration[] }): Promise<readonly NaidanRpcRegistration[]>,
  }): Promise<NaidanRpcRegistryAccess> {
    const persistence = this.rpcRegistryPersistence();
    switch (persistence) {
    case 'durable':
      if (typeof navigator === 'undefined' || !navigator.locks?.request) {
        throw new Error('Saving RPC registrations requires Web Locks');
      }
      break;
    case 'session': break;
    default: {
      const exhaustive: never = persistence;
      throw new Error(String(exhaustive));
    }
    }
    const updated = await this.synchronizer.withLock({
      lockKey: SYNC_LOCK_KEY,
      fn: async () => {
        const provider = this.getProvider();
        const current = await readNaidanRpcRegistry({
          provider,
          providerGeneration: this.providerGeneration,
          persistence: this.rpcRegistryPersistence(),
        });
        if (!sameNaidanRpcRegistry({ left: access, right: current.access })) {
          throw new Error('The RPC storage registry changed. Reload before saving.');
        }
        const registrations = await updater({ registrations: current.registrations });
        return writeNaidanRpcRegistry({ provider, current, registrations });
      },
    });
    this.notify({ event: { type: 'naidan_rpc_registry', timestamp: Date.now() } });
    return updated;
  }

  async loadModelGraphRegistry(): Promise<ModelGraphRegistrySnapshot> {
    return this.synchronizer.withLock({
      lockKey: SYNC_LOCK_KEY,
      fn: () => readModelGraphRegistry({ provider: this.getProvider(), providerGeneration: this.providerGeneration, persistence: this.rpcRegistryPersistence() }),
    });
  }

  async updateModelGraphRegistry({ access, registrations }: {
    access: ModelGraphRegistryAccess, registrations: readonly ModelGraphRegistration[],
  }): Promise<ModelGraphRegistrySnapshot> {
    if (this.rpcRegistryPersistence() === 'durable' && (typeof navigator === 'undefined' || !navigator.locks?.request)) {
      throw new Error('Saving model graph definitions requires Web Locks');
    }
    const updated = await this.synchronizer.withLock({
      lockKey: SYNC_LOCK_KEY,
      fn: async () => {
        const provider = this.getProvider();
        const current = await readModelGraphRegistry({ provider, providerGeneration: this.providerGeneration, persistence: this.rpcRegistryPersistence() });
        if (!sameModelGraphRegistry({ left: access, right: current.access })) {
          throw new Error('Model graph definitions changed. Reload before saving.');
        }
        await writeModelGraphRegistry({ provider, current, registrations });
        return readModelGraphRegistry({ provider, providerGeneration: this.providerGeneration, persistence: this.rpcRegistryPersistence() });
      },
    });
    this.notify({ event: { type: 'model_graph_registry', timestamp: Date.now() } });
    return updated;
  }

  /**
   * Performs an atomic update on the global settings.
   */
  async updateSettings({ updater }: { updater: ({ current }: { current: Settings | null }) => Settings | Promise<Settings> }): Promise<void> {
    try {
      await this.synchronizer.withLock({
        fn: async () => {
          const provider = this.getProvider();
          const current = await provider.loadSettingsOrThrowOnError();
          this.observeGlobalSettings({ provider, settings: current });
          const updated = await updater({ current: current });
          await provider.saveSettings({ settings: updated });
          this.observeGlobalSettings({ provider, settings: updated });
        },
        lockKey: SYNC_LOCK_KEY,
        ...this.getLockOptions({ source: 'updateSettings' }),
      });
      this.notify({ event: { type: 'settings', timestamp: Date.now() } });
    } catch (e) {
      await this.handleStorageError({ error: e, source: 'updateSettings' });
      throw e;
    }
  }

  /** Model inventory may render before storage initialization. Registration
   * metadata is absent then; actual provider failures must remain observable. */
  async loadHostModelDirectories(): Promise<NonNullable<NonNullable<Settings['experimental']>['hostModelDirectories']>> {
    if (!this.provider) {
      return [];
    }
    return (await this.provider.loadSettings())?.experimental?.hostModelDirectories ?? [];
  }

  async loadSettings(): Promise<Settings | null> {
    const provider = this.getProvider();
    const settings = await provider.loadSettings();
    this.observeGlobalSettings({ provider, settings });
    const experimental = settings?.experimental;
    if (experimental?.volume === undefined || experimental.weshTool === undefined) {
      const storageType = this.getCurrentType();
      const legacy = readLegacyFeaturePreferences({ type: storageType });
      if (legacy !== undefined) {
        // A failed startup migration must not activate features the user disabled.
        return {
          ...(settings ?? { ...DEFAULT_SETTINGS, endpoint: DEFAULT_SETTINGS_ENDPOINT, storageType }),
          experimental: {
            ...experimental,
            volume: experimental?.volume ?? legacy.volume,
            weshTool: experimental?.weshTool ?? legacy.weshTool,
          },
        };
      }
    }
    return settings;
  }

  private observeGlobalSettings({ provider, settings }: { provider: IStorageProvider, settings: Settings | null }): void {
    if (settings) {
      this.observeLocalReferences({ provider, owner: { kind: 'global' }, modelIds: localModelReferenceIds({ modelId: settings.defaultModelId, titleGeneration: settings.titleGeneration }) });
    }
  }

  async clearAll(): Promise<void> {
    let releaseVolumes: (() => void) | undefined;
    let volumeFilesRemoved: true | undefined;
    try {
      releaseVolumes = await this.beginLazyVolumeReset({ pending: 'discard' });
      await this.synchronizer.withLock({
        fn: async () => {
          this.providerGeneration++;
          if (this.provider !== null) {
            forgetModelLaunches({ provider: this.provider });
          }
          this.notify({ event: { type: 'naidan_rpc_registry', timestamp: Date.now() } });
          await this.getProvider().clearAll();
          const storageType = this.getCurrentType();
          switch (storageType) {
          case 'opfs': volumeFilesRemoved = true;
            break;
          case 'local': case 'memory': break;
          default: {
            const exhaustive: never = storageType;
            throw new Error(String(exhaustive));
          }
          }
        },
        lockKey: SYNC_LOCK_KEY,
        ...this.getLockOptions({ source: 'clearAll' }),
      });
      this.notify({ event: { type: 'migration', timestamp: Date.now(), ...(volumeFilesRemoved === undefined ? {} : { volumeFilesRemoved }) } });
    } catch (e) {
      await this.handleStorageError({ error: e, source: 'clearAll' });
      throw e;
    } finally {
      releaseVolumes?.();
    }
    await this.notifyCurrentSettingsAfterStorageChange();
  }

  // --- File Storage Methods ---

  async saveFile({ blob, binaryObjectId, name }: {
    blob: Blob,
    binaryObjectId: BinaryObjectId,
    name: string,
  }): Promise<void> {
    try {
      await this.synchronizer.withLock({
        fn: async () => {
          await this.getProvider().saveFile({
            blob,
            binaryObjectId,
            name,
            mimeType: blob.type || undefined,
          });
        },
        lockKey: LOCK_METADATA,
        ...this.getLockOptions({ source: 'saveFile' }),
      });
    } catch (e) {
      await this.handleStorageError({ error: e, source: 'saveFile' });
      throw e;
    }
  }

  async getFile({ binaryObjectId }: { binaryObjectId: BinaryObjectId }): Promise<Blob | null> {
    return this.getProvider().getFile({ binaryObjectId });
  }

  /** Keep observing the stored file for as long as a view owns its result. */
  beginBinaryObjectRead({ binaryObjectId, onInvalidate }: {
    binaryObjectId: BinaryObjectId, onInvalidate({ reason }: { reason: BinaryObjectReadInvalidation }): void,
  }): BinaryObjectRead {
    const provider = this.getProvider();
    return this.binaryObjectReads.begin({ binaryObjectId, readFile: () => provider.getFile({ binaryObjectId }), onInvalidate });
  }

  private receiveBinaryObjectDeletion({ deletion }: {
    deletion: Extract<StorageChangeEvent, { type: 'binary_objects' }>['deletion'],
  }): void {
    if (deletion === undefined || this.receivedBinaryObjectDeletions.has(deletion.notificationId)) {
      return;
    }
    const received = this.receivedBinaryObjectDeletions;
    received.add(deletion.notificationId);
    if (received.size > 256) {
      const oldest = received.values().next();
      if (!oldest.done) {
        received.delete(oldest.value);
      }
    }
    this.invalidateOpfsBinaryObjectReads({ ids: new Set(deletion.binaryObjectIds.map(raw => toBinaryObjectId({ raw }))) });
  }

  private invalidateOpfsBinaryObjectReads({ ids }: { ids: ReadonlySet<BinaryObjectId> }): void {
    switch (this.currentType) {
    case 'opfs': this.binaryObjectReads.delete({ ids });
      break;
    case 'local': case 'memory': case null: break;
    default: throw new Error(String(this.currentType satisfies never));
    }
  }

  private publishBinaryObjectDeletion({ ids, storageType, provider }: {
    ids: ReadonlySet<BinaryObjectId>, storageType: StorageType, provider: IStorageProvider,
  }): void {
    if (!ids.size) {
      return;
    }
    switch (storageType) {
    case 'opfs': {
      this.invalidateOpfsBinaryObjectReads({ ids });
      try {
        this.notify({
          event: {
            type: 'binary_objects',
            timestamp: Date.now(),
            deletion: { notificationId: nanoid(), binaryObjectIds: [...ids].map(id => idToRaw({ id })) },
          },
        });
      } catch (error) {
        console.error('Failed to notify other pages of a binary object deletion:', error);
      }
      break;
    }
    case 'memory':
      if (this.provider === provider) {
        this.binaryObjectReads.delete({ ids });
      }
      break;
    case 'local': break;
    default: throw new Error(String(storageType satisfies never));
    }
  }

  private async removeBinaryObject({ binaryObjectId, provider, storageType, absent }: {
    binaryObjectId: BinaryObjectId, provider: IStorageProvider, storageType: StorageType, absent: Set<BinaryObjectId>,
  }): Promise<void> {
    switch (storageType) {
    case 'opfs':
      await provider.deleteBinaryObject({
        binaryObjectId,
        onBodyAbsent() {
          absent.add(binaryObjectId);
        },
      });
      absent.add(binaryObjectId);
      break;
    case 'memory':
      await provider.deleteBinaryObject({ binaryObjectId });
      absent.add(binaryObjectId);
      break;
    case 'local':
      await provider.deleteBinaryObject({ binaryObjectId });
      break;
    default: throw new Error(String(storageType satisfies never));
    }
  }

  async getBinaryObject({ binaryObjectId }: { binaryObjectId: BinaryObjectId }): Promise<BinaryObject | null> {
    return this.getProvider().getBinaryObject({ binaryObjectId });
  }

  async hasAttachments(): Promise<boolean> {
    return this.getProvider().hasAttachments();
  }

  listBinaryObjects(): AsyncIterable<BinaryObject> {
    return this.getProvider().listBinaryObjects();
  }

  async deleteBinaryObject({ binaryObjectId }: { binaryObjectId: BinaryObjectId }): Promise<void> {
    try {
      const provider = this.getProvider();
      const storageType = this.getCurrentType();
      await this.synchronizer.withLock({
        fn: async () => {
          const absent = new Set<BinaryObjectId>();
          try {
            await this.removeBinaryObject({ binaryObjectId, provider, storageType, absent });
          } finally {
            this.publishBinaryObjectDeletion({ ids: absent, storageType, provider });
          }
        },
        lockKey: LOCK_METADATA,
        ...this.getLockOptions({ source: 'deleteBinaryObject' }),
      });
    } catch (e) {
      await this.handleStorageError({ error: e, source: 'deleteBinaryObject' });
      throw e;
    }
  }

  // --- Volume Management ---

  async saveImageGeneration({ record, files }: {
    record: ImageGenerationRecord,
    files: { binaryObjectId: BinaryObjectId, blob: Blob, name: string }[],
  }): Promise<void> {
    const writer = this.createImageGenerationHistoryWriter();
    return writer.save({ record, files });
  }

  /** Pin the binary provider and history directory before starting computation.
   * The returned writer owns persistence, not a component or current settings.
   * A removed/replaced directory is an error; retries must never recreate it. */
  createImageGenerationHistoryWriter() {
    const storageType = this.getCurrentType();
    switch (storageType) {
    case 'opfs': break;
    case 'local': case 'memory': throw new Error('Image generation history requires OPFS storage');
    default: {
      const exhaustive: never = storageType;
      throw new Error(String(exhaustive));
    }
    }
    const provider = this.getProvider();
    const historyModule = import('./image-generation-history');
    const target = historyModule.then(service => service.captureImageGenerationHistoryTarget({ storageType }));
    // Preparing a writer need not await storage before the caller can retain
    // pixels. A failed open remains a rejected target, never a silent new store.
    void target.catch(() => {});
    return {
      ready: async (): Promise<void> => {
        await target;
      },
      save: async ({ record, files }: {
      record: ImageGenerationRecord,
      files: { binaryObjectId: BinaryObjectId, blob: Blob, name: string }[],
    }): Promise<void> => {
        // Capture the provider before awaiting. A storage switch must not split
        // one generation's bytes between OPFS and another storage provider.
        const snapshot = captureImageGenerationRecord({ record });
        const images = files.map(file => ({ ...file }));
        const { saveImageGenerationRecord } = await historyModule;
        const expectedDirectory = await target;
        await this.synchronizer.withLock({
          lockKey: LOCK_METADATA,
          ...this.getLockOptions({ source: 'saveImageGeneration' }),
          fn: () => saveImageGenerationRecord({
            storageType,
            expectedDirectory,
            record: snapshot,
            writeImages: async () => {
              const referenced = new Set([
                snapshot.result.binaryObjectId,
                ...snapshot.previews.map(image => image.binaryObjectId),
                ...(snapshot.request.imageInputs.initImage ? [snapshot.request.imageInputs.initImage.binaryObjectId] : []),
                ...snapshot.request.imageInputs.referenceImages.map(image => image.binaryObjectId),
              ].map(binaryObjectId => idToRaw({ id: binaryObjectId })));
              const supplied = new Set<string>();
              for (const image of images) {
                const rawId = idToRaw({ id: image.binaryObjectId });
                if (supplied.has(rawId) || !referenced.has(rawId)) {
                  throw new Error('Image history files must match unique record references');
                }
                supplied.add(rawId);
              }
              for (const { binaryObjectId, blob, name } of images) {
                const metadata = await provider.getBinaryObject({ binaryObjectId });
                const existing = await provider.getFile({ binaryObjectId });
                if (metadata && !existing) {
                  throw new Error('Image history binary object is missing or unreadable');
                }
                if (existing) {
                  if (existing.size !== blob.size || metadata && existing.type !== blob.type) {
                    throw new Error('Image history binary objects are immutable');
                  }
                  for (let offset = 0; offset < blob.size; offset += 65536) {
                    const left = new Uint8Array(await existing.slice(offset, offset + 65536).arrayBuffer());
                    const right = new Uint8Array(await blob.slice(offset, offset + 65536).arrayBuffer());
                    if (left.some((byte, index) => byte !== right[index])) {
                      throw new Error('Image history binary objects are immutable');
                    }
                  }
                }
                if (!existing || !metadata) {
                  await provider.saveFile({ binaryObjectId, blob, name, mimeType: blob.type || undefined });
                }
              }
              for (const rawId of referenced) {
                if (!await provider.getFile({ binaryObjectId: toBinaryObjectId({ raw: rawId }) })) {
                  throw new Error('Image history references a missing binary object');
                }
              }
            },
          }),
        });
      },
    };
  }

  /** Pin binary publication and metadata to one store. Never call saveFile from
   * the inner Workspace callback: that would recursively acquire LOCK_METADATA. */
  async publishImageGeneration({ store, publication, files }: {
    store: ImageGenerationStoreAccess,
    publication:
      | { type: 'run', run: ImageGenerationRun }
      | { type: 'asset', asset: ImageGenerationAsset }
      | { type: 'draft', draft: ImageGenerationSessionDraft, expectedRevision: number | undefined },
    files: ImageGenerationBinaryFile[],
  }): Promise<void> {
    if (this.getCurrentType() !== 'opfs' || store.storageType !== 'opfs') {
      throw new Error('Image Generation requires the original OPFS storage provider.');
    }
    const provider = this.getProvider();
    const accepted = ((): typeof publication => {
      switch (publication.type) {
      case 'run': case 'asset': return structuredClone(publication);
      case 'draft': return {
        type: 'draft',
        draft: captureImageGenerationDraft({ draft: publication.draft }),
        expectedRevision: publication.expectedRevision,
      };
      default: {
        const exhaustive: never = publication;
        throw new Error(String(exhaustive));
      }
      }
    })();
    const images = files.map(file => ({ ...file }));
    const service = await import('./image-generation');
    const { publishImageGenerationBinaries } = await import('./image-generation-binaries');
    const referenced = (() => {
      switch (accepted.type) {
      case 'asset': return [accepted.asset.result.binaryObjectId, ...accepted.asset.previews.map(image => image.binaryObjectId)];
      case 'run': {
        const inputs = accepted.run.request.imageInputs;
        return [...(inputs.initImage ? [inputs.initImage.binaryObjectId] : []), ...inputs.referenceImages.map(image => image.binaryObjectId)];
      }
      case 'draft': {
        const inputs = accepted.draft.request.imageInputs;
        return [...(inputs.initImage ? [inputs.initImage.binaryObjectId] : []), ...inputs.referenceImages.map(image => image.binaryObjectId)];
      }
      default: {
        const exhaustive: never = accepted;
        throw new Error(String(exhaustive));
      }
      }
    })();
    const write = () => publishImageGenerationBinaries({ provider, referenced, files: images });
    await this.synchronizer.withLock({
      lockKey: LOCK_METADATA,
      ...this.getLockOptions({ source: 'publishImageGeneration' }),
      fn: async () => {
      // A queued callback must not publish through a provider that was replaced
      // before it acquired its lock. Once started, write uses only this provider.
        if (this.getProvider() !== provider) {
          throw new Error('Image Generation storage changed before publication.');
        }
        switch (accepted.type) {
        case 'run': return service.createImageGenerationRun({ store, run: accepted.run, writeInputs: write });
        case 'asset': return service.commitImageGenerationAsset({ store, asset: accepted.asset, writeImages: write });
        case 'draft': return service.saveImageGenerationDraft({ store, draft: accepted.draft, expectedRevision: accepted.expectedRevision, writeInputs: write });
        default: {
          const exhaustive: never = accepted;
          throw new Error(String(exhaustive));
        }
        }
      },
    });
  }

  async deleteImageGenerationOutput({ store, sessionId, assetId, expectedRevision }: {
    store: ImageGenerationStoreAccess, sessionId: ImageGenerationSessionId, assetId: import('@/01-models/ids').ImageGenerationAssetId, expectedRevision: number,
  }): Promise<void> {
    if (this.getCurrentType() !== 'opfs' || store.storageType !== 'opfs') {
      throw new Error('Image Generation deletion requires the original OPFS provider.');
    }
    const provider = this.getProvider();
    const { deleteImageGenerationAsset } = await import('./image-generation-curation');
    await this.synchronizer.withLock({
      lockKey: LOCK_METADATA,
      ...this.getLockOptions({ source: 'deleteImageGenerationOutput' }),
      fn: async () => {
        if (this.getProvider() !== provider) {
          throw new Error('The storage provider changed before deletion.');
        }
        const absent = new Set<BinaryObjectId>();
        try {
          await deleteImageGenerationAsset({
            store,
            sessionId,
            assetId,
            expectedRevision,
            removeBinary: ({ binaryObjectId }) => this.removeBinaryObject({ binaryObjectId, provider, storageType: 'opfs', absent }),
          });
        } finally {
          this.publishBinaryObjectDeletion({ ids: absent, storageType: 'opfs', provider });
        }
      },
    });
  }

  async captureImageGenerationExport({ store, sessionId, signal }: { store: ImageGenerationStoreAccess, sessionId: ImageGenerationSessionId, signal: AbortSignal }): Promise<ImageGenerationExportSnapshot> {
    signal.throwIfAborted();
    if (this.getCurrentType() !== 'opfs' || store.storageType !== 'opfs') {
      throw new Error('Image Generation export requires OPFS.');
    }
    const provider = this.getProvider();
    const { collectImageGenerationSessionMetadata } = await import('./image-generation-export');
    return this.synchronizer.withLock({
      lockKey: LOCK_METADATA,
      ...this.getLockOptions({ source: 'captureImageGenerationExport' }),
      fn: async () => {
        signal.throwIfAborted();
        if (this.getProvider() !== provider) {
          throw new Error('The storage provider changed before export.');
        }
        const { metadata, binaryObjectIds } = await collectImageGenerationSessionMetadata({ store, sessionId });
        signal.throwIfAborted();
        const binaries: ImageGenerationExportSnapshot['binaries'] = [];
        for (const id of binaryObjectIds) {
          signal.throwIfAborted();
          const blob = await provider.getFile({ binaryObjectId: id });
          signal.throwIfAborted();
          if (!blob) {
            throw new Error(`A referenced image is missing: ${idToRaw({ id })}`);
          }
          binaries.push({ id, blob });
        }
        return { metadata, binaries };
      },
    });
  }

  async captureImageGenerationResults({ store, sessionId, operationId }: { store: ImageGenerationStoreAccess, sessionId: ImageGenerationSessionId, operationId: ImageGenerationOperationId }): Promise<ImageGenerationResultExportSnapshot> {
    if (this.getCurrentType() !== 'opfs' || store.storageType !== 'opfs') {
      throw new Error('Image Generation export requires OPFS.');
    }
    const provider = this.getProvider();
    const { collectImageGenerationResultsMetadata } = await import('./image-generation-results-export');
    return this.synchronizer.withLock({
      lockKey: LOCK_METADATA,
      ...this.getLockOptions({ source: 'captureImageGenerationResults' }),
      fn: async () => {
        if (this.getProvider() !== provider) {
          throw new Error('The storage provider changed before export.');
        }
        const { manifest, files } = await collectImageGenerationResultsMetadata({ store, sessionId, operationId, exportedAt: Date.now() });
        const images: ImageGenerationResultExportSnapshot['images'] = [];
        for (const reference of files) {
          const blob = await provider.getFile({ binaryObjectId: reference.id });
          if (!blob) {
            throw new Error(`A result image is missing: ${idToRaw({ id: reference.id })}`);
          }
          const extension = blob.type === 'image/png' ? 'png' : blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/webp' ? 'webp' : 'bin';
          reference.output.filename = `${reference.base}.${extension}`;
          images.push({ path: reference.output.filename, blob });
        }
        return { manifest: new Blob([JSON.stringify(manifest, undefined, 2)], { type: 'application/json' }), images };
      },
    });
  }

  async loadImageGeneration({ id }: { id: ImageGenerationId }): Promise<ImageGenerationRecord | undefined> {
    const { loadImageGenerationRecord } = await import('./image-generation-history');
    return loadImageGenerationRecord({ storageType: this.getCurrentType(), id });
  }

  async deleteImageGeneration({ id }: { id: ImageGenerationId }): Promise<void> {
    const { deleteImageGenerationRecord } = await import('./image-generation-history');
    return deleteImageGenerationRecord({ storageType: this.getCurrentType(), id });
  }

  async *listVolumes(): AsyncIterable<Volume> {
    const provider = this.getProvider();
    const emitted = new Set<VolumeId>();
    for await (const volume of provider.listVolumes()) {
      emitted.add(volume.id);
      yield volume;
    }
    for (const volume of this.lazyVolumeManagers.get(provider)?.listUnpublished() ?? []) {
      if (!emitted.has(volume.id)) {
        yield volume;
      }
    }
  }

  async registerLazyVolume({ name, entries, signal }: {
    name: string, entries: readonly { file: File, relativePath: string }[], signal: AbortSignal | undefined,
  }): Promise<Volume> {
    const storageType = this.getCurrentType();
    switch (storageType) {
    case 'opfs': break;
    case 'local': case 'memory': throw new Error('Folder volumes require browser filesystem storage');
    default: {
      const exhaustive: never = storageType;
      throw new Error(String(exhaustive));
    }
    }
    const manager = await this.getLazyVolumeManager();
    return manager.register({ name, files: entries, signal });
  }

  async resolveVolumeAccess({ volumeId }: { volumeId: VolumeId }): Promise<VolumeAccess> {
    const provider = this.getProvider();
    const managed = await this.lazyVolumeManagers.get(provider)?.resolveAccess({ volumeId });
    if (managed !== undefined) {
      return managed;
    }
    return provider.probeVolumeAccess({ volumeId });
  }

  async createManagedVolumeAccess({ reference, readOnly }: { reference: ManagedVolumeReference, readOnly: boolean }): Promise<ManagedVolumeConnection> {
    const manager = await this.getLazyVolumeManager();
    const access = await manager.resolveAccess({ volumeId: reference.volumeId });
    if (access === undefined) {
      throw new DOMException('The managed volume no longer exists', 'NotFoundError');
    }
    switch (access.kind) {
    case 'managed': return manager.createAccess({ reference, readOnly });
    case 'native': case 'incomplete': case 'missing':
      throw new DOMException('The managed volume no longer exists', 'NotFoundError');
    default: {
      const exhaustive: never = access;
      throw new Error(String(exhaustive));
    }
    }
  }

  getLazyVolumeState({ volumeId }: { volumeId: VolumeId }): LazyVolumeState | undefined {
    return readLazyVolumeState({ volumeId });
  }

  subscribeLazyVolumeChanges({ listener }: { listener({ volumeId }: { volumeId: VolumeId }): void }): () => void {
    return subscribeLazyVolumeState({ listener });
  }

  pauseLazyVolumeCopy({ volumeId }: { volumeId: VolumeId }): void {
    this.lazyVolumeManagers.get(this.getProvider())?.pause({ volumeId });
  }

  async retryLazyVolumeCopy({ volumeId }: { volumeId: VolumeId }): Promise<void> {
    const manager = await this.getLazyVolumeManager();
    await manager.retry({ volumeId });
  }

  async createVolume({ name, type, sourceHandle }: {
    name: string,
    type: VolumeType,
    sourceHandle: FileSystemDirectoryHandle,
  }): Promise<Volume> {
    return this.getProvider().createVolume({ name, type, sourceHandle });
  }

  async createVolumeFromFiles({ name, entries, onProgress, signal }: {
    name: string,
    entries: Array<{ file: File, relativePath: string }>,
    onProgress?: ({ processed, total }: { processed: number, total: number }) => void,
    signal?: AbortSignal,
  }): Promise<Volume> {
    return this.getProvider().createVolumeFromFiles({ name, entries, onProgress, signal });
  }

  async getVolumeDirectoryHandle({ volumeId }: { volumeId: VolumeId }): Promise<FileSystemDirectoryHandle | null> {
    return this.getProvider().getVolumeDirectoryHandle({ volumeId });
  }

  async deleteVolume({ volumeId }: { volumeId: VolumeId }): Promise<void> {
    const provider = this.getProvider();
    const manager = this.lazyVolumeManagers.get(provider);
    if (manager?.has({ volumeId })) {
      await manager.remove({ volumeId });
      return;
    }
    return provider.deleteVolume({ volumeId });
  }

  async deleteVolumeIfEmptyAndUnreferenced({ volumeId }: { volumeId: VolumeId }): Promise<'deleted' | 'kept'> {
    if (this.lazyVolumeManagers.get(this.getProvider())?.has({ volumeId })) {
      return 'kept';
    }
    const isDirectoryEmpty = async ({ handle }: { handle: FileSystemDirectoryHandle }): Promise<boolean> => {
      for await (const _entry of handle.values()) {
        return false;
      }
      return true;
    };
    const isReferenced = async (): Promise<boolean> => (
      await this.getProvider().hasVolumeMountReference({ volumeId })
    );

    const handle = await this.getProvider().getVolumeDirectoryHandle({ volumeId });
    if (handle === null || !await isDirectoryEmpty({ handle })) {
      return 'kept';
    }
    if (await isReferenced()) {
      return 'kept';
    }

    return await this.synchronizer.withLock({
      // This runs from best-effort idle cleanup, so keep lock waiting/slow-path
      // notifications silent rather than surfacing background GC activity to the user.
      lockKey: LOCK_METADATA,
      fn: async () => await this.synchronizer.withLock({
        lockKey: SYNC_LOCK_KEY,
        fn: async () => {
          const latestHandle = await this.getProvider().getVolumeDirectoryHandle({ volumeId });
          if (latestHandle === null || !await isDirectoryEmpty({ handle: latestHandle })) {
            return 'kept';
          }
          if (await isReferenced()) {
            return 'kept';
          }

          await this.getProvider().deleteVolume({ volumeId });
          return 'deleted';
        },
      }),
    });
  }

  async renameVolume({ volumeId, name }: { volumeId: VolumeId, name: string }): Promise<void> {
    const provider = this.getProvider();
    const manager = this.lazyVolumeManagers.get(provider);
    if (manager?.has({ volumeId })) {
      await manager.rename({ volumeId, name });
      return;
    }
    return provider.renameVolume({ volumeId, name });
  }

  async mountVolume({ volumeId, mountPath, readOnly }: {
    volumeId: VolumeId,
    mountPath: string,
    readOnly: boolean,
  }): Promise<void> {
    await this.updateSettings({
      updater: ({ current: settings }) => {
        if (!settings) {
          throw new Error('Settings not initialized');
        }
        const exists = settings.mounts.some(m => m.type === 'volume' && m.volumeId === volumeId);
        if (exists) {
          return settings;
        }

        return {
          ...settings,
          mounts: [...settings.mounts, { type: 'volume', volumeId, mountPath, readOnly }],
        };
      },
    });
  }

  async unmountVolume({ volumeId }: { volumeId: VolumeId }): Promise<void> {
    await this.updateSettings({
      updater: ({ current: settings }) => {
        if (!settings) {
          return null as unknown as Settings;
        }
        return {
          ...settings,
          mounts: settings.mounts.filter(m => !(m.type === 'volume' && m.volumeId === volumeId)),
        };
      },
    });
  }

  async addMountToChat({ chatId, mount }: { chatId: ChatId, mount: Mount }): Promise<void> {
    await this.updateChatMeta({
      id: chatId,
      updater: ({ current }) => {
        if (!current) {
          throw new Error(`Chat not found: ${idToRaw({ id: chatId })}`);
        }
        const existing = current.mounts ?? [];
        return { ...current, mounts: [...existing, mount] };
      },
    });
  }

  async addMountToChatIfPathAvailable({ chatId, mount }: { chatId: ChatId, mount: Mount }): Promise<'added' | 'path_occupied'> {
    try {
      const result = await this.synchronizer.withLock({
        lockKey: LOCK_METADATA,
        ...this.getLockOptions({ source: 'addMountToChatIfPathAvailable' }),
        fn: async () => await this.synchronizer.withLock({
          lockKey: SYNC_LOCK_KEY,
          ...this.getLockOptions({ source: 'addMountToChatIfPathAvailable' }),
          fn: async (): Promise<'added' | 'path_occupied'> => {
            const provider = this.getProvider();
            const current = await provider.loadChatMeta({ id: chatId });
            if (!current) {
              throw new Error(`Chat not found: ${idToRaw({ id: chatId })}`);
            }

            const settings = await provider.loadSettings();
            if (settings?.mounts.some(existing => mountPathsAreEquivalent({ left: existing.mountPath, right: mount.mountPath }))) {
              return 'path_occupied';
            }

            const groupId = current.groupId ?? undefined;
            if (groupId !== undefined) {
              const group = await provider.loadChatGroup({ id: groupId });
              if (group?.mounts?.some(existing => mountPathsAreEquivalent({ left: existing.mountPath, right: mount.mountPath }))) {
                return 'path_occupied';
              }
            }

            const chatMounts = current.mounts ?? [];
            if (chatMounts.some(existing => mountPathsAreEquivalent({ left: existing.mountPath, right: mount.mountPath }))) {
              return 'path_occupied';
            }

            await provider.saveChatMeta({ meta: { ...current, mounts: [...chatMounts, mount] } });
            return 'added';
          },
        }),
      });
      switch (result) {
      case 'added':
        this.notify({ event: { type: 'chat_meta_and_chat_group', id: idToRaw({ id: chatId }), timestamp: Date.now() } });
        break;
      case 'path_occupied':
        break;
      default: {
        const _ex: never = result;
        throw new Error(`Unhandled chat mount result: ${String(_ex)}`);
      }
      }
      return result;
    } catch (e) {
      await this.handleStorageError({ error: e, source: 'addMountToChatIfPathAvailable' });
      throw e;
    }
  }

  async removeMountFromChat({ chatId, volumeId }: { chatId: ChatId, volumeId: VolumeId }): Promise<void> {
    await this.updateChatMeta({
      id: chatId,
      updater: ({ current }) => {
        if (!current) {
          throw new Error(`Chat not found: ${idToRaw({ id: chatId })}`);
        }
        return {
          ...current,
          mounts: (current.mounts ?? []).filter(m => !(m.type === 'volume' && m.volumeId === volumeId)),
        };
      },
    });
  }

  async updateChatMount({ chatId, volumeId, readOnly }: { chatId: ChatId, volumeId: VolumeId, readOnly: boolean }): Promise<void> {
    await this.updateChatMeta({
      id: chatId,
      updater: ({ current }) => {
        if (!current) {
          throw new Error(`Chat not found: ${idToRaw({ id: chatId })}`);
        }
        return {
          ...current,
          mounts: (current.mounts ?? []).map(m =>
            m.type === 'volume' && m.volumeId === volumeId ? { ...m, readOnly } : m,
          ),
        };
      },
    });
  }

  async addMountToChatGroup({ groupId, mount }: { groupId: ChatGroupId, mount: Mount }): Promise<void> {
    await this.updateChatGroup({
      id: groupId,
      updater: ({ current }) => {
        if (!current) {
          throw new Error(`Chat group not found: ${idToRaw({ id: groupId })}`);
        }
        const existing = current.mounts ?? [];
        return { ...current, mounts: [...existing, mount] };
      },
    });
  }

  async removeMountFromChatGroup({ groupId, volumeId }: { groupId: ChatGroupId, volumeId: VolumeId }): Promise<void> {
    await this.updateChatGroup({
      id: groupId,
      updater: ({ current }) => {
        if (!current) {
          throw new Error(`Chat group not found: ${idToRaw({ id: groupId })}`);
        }
        return {
          ...current,
          mounts: (current.mounts ?? []).filter(m => !(m.type === 'volume' && m.volumeId === volumeId)),
        };
      },
    });
  }

  async updateChatGroupMount({ groupId, volumeId, mountPath, readOnly }: { groupId: ChatGroupId, volumeId: VolumeId, mountPath: string, readOnly: boolean }): Promise<void> {
    await this.updateChatGroup({
      id: groupId,
      updater: ({ current }) => {
        if (!current) {
          throw new Error(`Chat group not found: ${idToRaw({ id: groupId })}`);
        }
        return {
          ...current,
          mounts: (current.mounts ?? []).map(m =>
            m.type === 'volume' && m.volumeId === volumeId ? { ...m, mountPath, readOnly } : m,
          ),
        };
      },
    });
  }

  async switchProvider({ type }: { type: 'local' | 'opfs' | 'memory' }) {
    let releaseVolumes: (() => void) | undefined;
    let switched = false;
    try {
      if (this.currentType !== type) {
        releaseVolumes = await this.beginLazyVolumeReset({ pending: 'reject' });
      }
      switched = await this.synchronizer.withLock({
        fn: async () => {
          const activeProvider = this.getProvider();
          if (this.currentType === type) {
            return false;
          }
          const isOPFSSupported = await checkOPFSSupport();
          const actualType = type === 'opfs' && !isOPFSSupported ? 'local' : type;
          if (this.currentType === actualType) {
            writeStoredBootstrapStorageType({ type: actualType });
            return false;
          }

          const oldProvider = activeProvider;
          const sourceSettings = await oldProvider.loadSettingsOrThrowOnError();
          const rpcRegistry = await oldProvider.readNaidanRpcRegistryForTransfer();
          const modelGraphRegistry = await oldProvider.readModelGraphRegistryForTransfer();
          const snapshot = await oldProvider.dump();

          const newProvider = await createStorageProvider({ type: actualType });

          await newProvider.init();

          // Wrap content stream to rescue memory blobs
          const migrationStream = async function* (): AsyncGenerator<ProviderMigrationChunkDto> {
            for await (const chunk of snapshot.contentStream) {
              const chunkType = chunk.type;
              switch (chunkType) {
              case 'chat':
                if (newProvider.canPersistBinary) {
                  const chat = await oldProvider.loadChat({ id: toChatId({ raw: chunk.data.id }) });
                  if (!chat) {
                    yield chunk;
                    continue;
                  }

                  const rescued: ProviderMigrationChunkDto[] = [];
                  for (const part of iterateAttachmentParts({ nodes: chat.root.items })) {
                    const att = part.attachment;
                    switch (att.status) {
                    case 'memory':
                      if (att.blob) {
                        rescued.push({
                          type: 'binary_object',
                          id: idToRaw({ id: att.binaryObjectId }),
                          name: att.originalName,
                          mimeType: att.mimeType,
                          size: att.size,
                          createdAt: att.uploadedAt,
                          blob: att.blob,
                        });
                        const { blob: _blob, ...persisted } = att;
                        part.attachment = { ...persisted, status: 'persisted' };
                      }
                      break;
                    case 'persisted':
                    case 'missing':
                      break;
                    default: {
                      const _ex: never = att;
                      throw new Error(`Unhandled attachment status: ${_ex}`);
                    }
                    }
                  }
                  for (const r of rescued) {
                    yield r;
                  }
                  yield { type: 'chat', data: chatToDto({ domain: chat }) };
                } else {
                  yield chunk;
                }
                break;
              case 'binary_object':
                yield chunk;
                break;
              default: {
                const _ex: never = chunkType;
                throw new Error(`Unhandled migration chunk type: ${_ex}`);
              }
              }
            }
          };

          await newProvider.restore({
            snapshot: {
              structure: {
                ...snapshot.structure,
                settings: { ...(sourceSettings ?? snapshot.structure.settings), storageType: actualType },
              },
              contentStream: migrationStream(),
            },
          });
          // Transfer local trust only during an explicit provider switch. It is
          // absent from general JSON backups, which cannot carry CryptoKey.
          await newProvider.writeNaidanRpcRegistryForTransfer({ registry: rpcRegistry });
          await newProvider.writeModelGraphRegistryForTransfer({ registry: modelGraphRegistry });

          await migrateLegacyFeatureFlags({ type: actualType, provider: newProvider });
          writeStoredBootstrapStorageType({ type: actualType });
          this.provider = newProvider;
          this.currentType = actualType;
          this.binaryObjectReads.replaceProvider();
          this.providerGeneration++;
          if (this.provider !== null) {
            forgetModelLaunches({ provider: this.provider });
          }
          return true;
        },
        lockKey: SYNC_LOCK_KEY,
        ...this.getLockOptions({ source: 'switchProvider', custom: { notifyLockWaitAfterMs: 5000 } }),
      });

      this.notify({ event: { type: 'migration', timestamp: Date.now() } });
    } catch (e) {
      await this.handleStorageError({ error: e, source: 'switchProvider' });
      throw e;
    } finally {
      releaseVolumes?.();
    }
    if (switched) {
      await this.notifyCurrentSettingsAfterStorageChange();
    }
  }

  // --- Bulk Operations (Migration / Backup) ---

  async withBackupSource({ consume }: { consume({ source }: { source: BackupSource }): Promise<void> }): Promise<void> {
    const { captureStorageBackup } = await import('./storage-backup');
    await this.synchronizer.withLock({
      lockKey: LOCK_METADATA,
      ...this.getLockOptions({ source: 'exportBackup' }),
      fn: () => this.synchronizer.withLock({
        lockKey: SYNC_LOCK_KEY,
        fn: async () => {
          const provider = this.getProvider();
          const manager = this.lazyVolumeManagers.get(provider) ?? await this.loadingLazyVolumeManagers.get(provider);
          if (manager?.hasUnpublished()) {
            throw new Error('Finish saving attached folders before exporting a backup');
          }
          const source = await captureStorageBackup({ provider, storageType: this.getCurrentType() });
          await consume({ source });
        },
      }),
    });
  }

  async verifyBackupRestore({ data }: { data: BackupRestoreData }): Promise<void> {
    const { prepareStorageBackupRestore } = await import('./storage-backup');
    const prepared = await prepareStorageBackupRestore({ data, storageType: this.getCurrentType() });
    await prepared.verifyTarget();
  }

  async verifyBackupAppend({ data }: { data: BackupRestoreData }): Promise<void> {
    const { prepareStorageBackupAppend } = await import('./storage-backup');
    const prepared = await prepareStorageBackupAppend({ data, storageType: this.getCurrentType(), provider: this.getProvider() });
    await prepared.verifyTarget();
  }

  async appendBackup({ data, buildSnapshot }: { data: BackupRestoreData, buildSnapshot: BuildBackupAppendSnapshot }): Promise<void> {
    const provider = this.getProvider();
    const generation = this.providerGeneration;
    const storageType = this.getCurrentType();
    const { prepareStorageBackupAppend } = await import('./storage-backup');
    const prepared = await prepareStorageBackupAppend({ data, storageType, provider });
    try {
      await this.synchronizer.withLock({
        lockKey: LOCK_METADATA,
        ...this.getLockOptions({ source: 'appendBackup' }),
        fn: () => this.synchronizer.withLock({
          lockKey: SYNC_LOCK_KEY,
          fn: async () => {
            if (this.getProvider() !== provider || this.providerGeneration !== generation) {
              throw new Error('Storage changed during backup verification');
            }
            const settings = await provider.loadSettingsOrThrowOnError();
            const hierarchy = await provider.loadHierarchy();
            const append = await buildSnapshot({
              settings,
              hierarchy: hierarchy ?? { items: [] },
              storageType,
              imageBinaryIds: prepared.imageBinaryIds,
            });
            await prepared.apply({ append });
            this.providerGeneration++;
            forgetModelLaunches({ provider });
          },
        }),
      });
    } catch (error) {
      await this.handleStorageError({ error, source: 'appendBackup' });
      throw error;
    }
    this.notify({ event: { type: 'naidan_rpc_registry', timestamp: Date.now() } });
    this.notify({ event: { type: 'model_graph_registry', timestamp: Date.now() } });
    this.notify({ event: { type: 'migration', timestamp: Date.now() } });
    await this.notifyCurrentSettingsAfterStorageChange();
  }

  async replaceBackup({ snapshot, data }: { snapshot: StorageSnapshot, data: BackupRestoreData }): Promise<void> {
    const provider = this.getProvider();
    const generation = this.providerGeneration;
    const { prepareStorageBackupRestore } = await import('./storage-backup');
    const prepared = await prepareStorageBackupRestore({ data, storageType: this.getCurrentType() });
    const releaseVolumes = await this.beginLazyVolumeReset({ pending: 'reject' });
    let volumeFilesRemoved: true | undefined;
    try {
      await this.synchronizer.withLock({
        lockKey: LOCK_METADATA,
        ...this.getLockOptions({ source: 'replaceBackup' }),
        fn: () => this.synchronizer.withLock({
          lockKey: SYNC_LOCK_KEY,
          fn: async () => {
            if (this.getProvider() !== provider || this.providerGeneration !== generation) {
              throw new Error('Storage changed during backup verification');
            }
            await prepared.verifyTarget();
            this.providerGeneration++;
            forgetModelLaunches({ provider });
            ({ volumeFilesRemoved } = await prepared.apply({ provider, snapshot }));
          },
        }),
      });
    } catch (error) {
      await this.handleStorageError({ error, source: 'replaceBackup' });
      throw error;
    } finally {
      releaseVolumes();
    }
    this.notify({ event: { type: 'naidan_rpc_registry', timestamp: Date.now() } });
    this.notify({ event: { type: 'model_graph_registry', timestamp: Date.now() } });
    this.notify({ event: { type: 'migration', timestamp: Date.now(), ...(volumeFilesRemoved === undefined ? {} : { volumeFilesRemoved }) } });
    await this.notifyCurrentSettingsAfterStorageChange();
  }

  /**
   * Dumps the entire storage content as a structured snapshot.
   * WARNING: This generator does not hold a global lock while yielding to allow
   * for memory-efficient streaming. For a consistent snapshot, the caller
   * should ensure no concurrent writes are happening.
   */
  async dumpWithoutLock(): Promise<StorageSnapshot> {
    return this.getProvider().dump();
  }

  /**
   * Restores storage content from a snapshot.
   * This operation is guarded by an exclusive lock as it is destructive.
   */
  async restore({ snapshot }: { snapshot: StorageSnapshot }): Promise<void> {
    try {
      await this.synchronizer.withLock({
        fn: async () => {
          this.providerGeneration++;
          if (this.provider !== null) {
            forgetModelLaunches({ provider: this.provider });
          }
          this.notify({ event: { type: 'naidan_rpc_registry', timestamp: Date.now() } });
          await this.getProvider().restore({ snapshot });
        },
        lockKey: SYNC_LOCK_KEY,
        ...this.getLockOptions({ source: 'restore', custom: { notifyLockWaitAfterMs: 5000 } }),
      });
      this.notify({ event: { type: 'migration', timestamp: Date.now() } });
    } catch (e) {
      await this.handleStorageError({ error: e, source: 'restore' });
      throw e;
    }
  }

  private getLockOptions({ source, custom = {} }: { source: string, custom?: { notifyLockWaitAfterMs?: number } }) {
    return {
      ...custom,
      onLockWait: () => {
        const { addInfoEvent } = useGlobalEvents();
        // TODO(strings-localize): Localize lock lifecycle snapshots without changing these void callback contracts.
        addInfoEvent({
          source: `StorageService:${source}`,
          message: 'Storage is busy. Waiting for other tabs to finish...',
        });
      },
      onTaskSlow: () => {
        const { addInfoEvent } = useGlobalEvents();
        // TODO(strings-localize): Localize lock lifecycle snapshots without changing these void callback contracts.
        addInfoEvent({
          source: `StorageService:${source}`,
          message: 'Storage operation is taking longer than expected...',
        });
      },
      onFinalize: () => {
        const { addInfoEvent } = useGlobalEvents();
        // TODO(strings-localize): Localize lock lifecycle snapshots without changing these void callback contracts.
        addInfoEvent({
          source: `StorageService:${source}`,
          message: 'Storage operation completed.',
        });
      },
    };
  }

  private async handleStorageError({ error, source }: { error: unknown, source: string }) {
    const { addErrorEvent } = useGlobalEvents();
    addErrorEvent({
      source: `StorageService:${source}`,
      message: await ensureStrings.StorageService__an_error_occurred_during_a_storage_operation(),
      details: error instanceof Error ? error : String(error),
    });
  }
}

export const storageService = new StorageService();
export type { ChatSummary };

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
