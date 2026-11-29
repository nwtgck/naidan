import { afterEach, describe, it, expect, vi, beforeEach } from 'vitest';
import { enableAutoUnmount, mount, flushPromises } from '@vue/test-utils';
import { reactive, ref } from 'vue';
import ChatWeshTerminalModal from './ChatWeshTerminalModal.vue';
import { toChatGroupId, toChatId, toVolumeId } from '@/01-models/ids';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { DEFAULT_SETTINGS, type Mount } from '@/01-models/types';
import { chatTmpDirectories, clearChatTmpDirectories } from '@/composables/chat/global/chat-tmp-directory-store';

enableAutoUnmount(afterEach);

const mocks = vi.hoisted(() => ({
  startExecution: vi.fn(() => ({ completion: Promise.resolve({ status: 'exited', exitCode: 0, shellState: { cwd: '/home/user', env: {} } }), cancel: vi.fn() })),
  dispose: vi.fn().mockResolvedValue(undefined),
  createClient: vi.fn(),
  resolveVolumeAccess: vi.fn(async ({ volumeId }: { volumeId: import('@/01-models/ids').VolumeId }) => ({
    kind: 'native',
    volume: { id: volumeId, name: 'Files', type: 'opfs', createdAt: 0 },
    handle: {} as FileSystemDirectoryHandle,
  })),
  getDirectory: vi.fn(),
  showConfirm: vi.fn(),
  ensureChatTmpDirectory: vi.fn(),
  settingsValue: {
    storageType: 'opfs' as 'opfs' | 'local' | 'memory',
    mounts: [] as Mount[],
  },
}));

vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({
    settings: ref(mocks.settingsValue),
  }),
}));

vi.mock('@/storage/service', () => ({
  storageService: {
    resolveVolumeAccess: mocks.resolveVolumeAccess,
  },
}));

vi.mock('@/features/tools/wesh/volume-extension-cache', () => ({
  abortOngoingScans: vi.fn(),
  getVolumeExtensions: () => [],
  isVolumeScanned: () => true,
  startVolumeAccessExtensionScan: vi.fn(),
}));

vi.mock('@/features/wesh/worker/client', () => ({
  createFileProtocolCompatibleWeshWorkerClient: mocks.createClient,
}));

vi.mock('@/composables/useConfirm', () => ({
  useConfirm: () => ({
    showConfirm: mocks.showConfirm,
  }),
}));

vi.mock('@/composables/chat/ui/useChatTmpDirectory', () => ({
  useChatTmpDirectory: () => ({
    ensureChatTmpDirectory: mocks.ensureChatTmpDirectory,
  }),
}));

vi.mock('lucide-vue-next', () => ({
  XIcon: { template: '<span>X</span>' },
  TerminalIcon: { template: '<span>Terminal</span>' },
  PlusIcon: { template: '<span>Plus</span>' },
}));

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

describe('ChatWeshTerminalModal', () => {
  const tmpHandle = { name: 'tmp' } as unknown as FileSystemDirectoryHandle;

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.settingsValue.storageType = 'opfs';
    mocks.settingsValue.mounts = [
      { type: 'volume', volumeId: toVolumeId({ raw: 'global-vol' }), mountPath: '/home/user/global', readOnly: true },
    ];
    mocks.showConfirm.mockResolvedValue(true);
    mocks.ensureChatTmpDirectory.mockResolvedValue({ handle: tmpHandle, mountPath: '/tmp' });
    mocks.createClient.mockResolvedValue({
      startExecution: mocks.startExecution,
      dispose: mocks.dispose,
    });
    mocks.getDirectory.mockRejectedValue(new Error('The chat terminal must use the shared worker environment.'));
    vi.stubGlobal('navigator', {
      storage: {
        getDirectory: mocks.getDirectory,
      },
    });
  });

  it('creates a session with /tmp, global, and chat mounts', async () => {
    const chatMounts = [
      { type: 'volume' as const, volumeId: toVolumeId({ raw: 'chat-vol' }), mountPath: '/home/user/chat', readOnly: false },
    ];

    mount(ChatWeshTerminalModal, {
      props: {
        isOpen: true,
        chatMounts,
        chatGroupMounts: undefined,
        chatId: toChatId({ raw: 'chat-1' }),
        chatGroupId: toChatGroupId({ raw: 'chat-group-1' }),
        naidanSysfsAccessScope: 'main_chats',
      },
    });
    await flushPromises();

    await vi.waitFor(() => {
      expect(mocks.ensureChatTmpDirectory).toHaveBeenCalledWith({ chatId: toChatId({ raw: 'chat-1' }) });
      expect(mocks.createClient).toHaveBeenCalledWith(expect.objectContaining({
        mounts: expect.arrayContaining([
          expect.objectContaining({ path: '/tmp', handle: tmpHandle, readOnly: false }),
          expect.objectContaining({
            type: 'naidan_sysfs',
            path: '/sys/fs/naidan',
            visibility: 'main_chats',
            currentChatId: 'chat-1',
            currentChatGroupId: 'chat-group-1',
          }),
          expect.objectContaining({ path: '/home/user/global', readOnly: true }),
          expect.objectContaining({ path: '/home/user/chat', readOnly: false }),
        ]),
        rootHandle: 'readonly',
        user: 'user',
        initialEnv: {},
        initialCwd: '/home/user',
      }));
    });
    expect(mocks.getDirectory).not.toHaveBeenCalled();
  });

  it('uses the same worker environment as Shell in Browser for this chat', async () => {
    const { createShellExecuteTool } = await import('@/features/tools/wesh/create-shell-execute-tool');
    const context = {
      chatId: toChatId({ raw: 'chat-1' }),
      chatGroupId: toChatGroupId({ raw: 'group-1' }),
      chatGroupMounts: [{ type: 'volume', volumeId: toVolumeId({ raw: 'group-vol' }), mountPath: '/home/user/global', readOnly: true }],
      chatMounts: [{ type: 'volume', volumeId: toVolumeId({ raw: 'chat-vol' }), mountPath: '/home/user/global/.', readOnly: false }],
      naidanSysfsAccessScope: 'current_chat_with_chat_group',
    } satisfies Omit<InstanceType<typeof ChatWeshTerminalModal>['$props'], 'isOpen'>;
    mount(ChatWeshTerminalModal, { props: { isOpen: true, ...context } });
    await flushPromises();
    expect(mocks.createClient).toHaveBeenCalledOnce();

    const settings = { ...DEFAULT_SETTINGS, endpoint: { type: 'llama_cpp_browser' as const }, ...mocks.settingsValue };
    const tool = await createShellExecuteTool({ ...context, settings, tmpHandle });
    await using _tool = {
      async [Symbol.asyncDispose]() {
        await tool?.dispose?.();
      },
    };

    expect(tool).toBeDefined();
    expect(mocks.createClient).toHaveBeenCalledTimes(2);
    const [terminalOptions] = mocks.createClient.mock.calls[0]!;
    const [toolOptions] = mocks.createClient.mock.calls[1]!;
    expect(terminalOptions).toMatchObject(toolOptions);
    expect(terminalOptions.mounts.filter((entry: { path: string }) => entry.path.startsWith('/home/user/global'))).toEqual([
      expect.objectContaining({ path: '/home/user/global/.', readOnly: false }),
    ]);
  });

  it('opens a fresh worker when a storage change invalidates the shared chat tmp', async () => {
    const chatId = toChatId({ raw: 'chat-1' });
    chatTmpDirectories.set(chatId, { handle: tmpHandle, mountPath: '/tmp' });
    mount(ChatWeshTerminalModal, {
      props: {
        isOpen: true,
        chatId,
        chatGroupId: undefined,
        chatMounts: undefined,
        chatGroupMounts: undefined,
        naidanSysfsAccessScope: 'main_chats',
      },
    });
    await flushPromises();
    expect(mocks.createClient).toHaveBeenCalledOnce();

    const nextHandle = { name: 'next-tmp' } as unknown as FileSystemDirectoryHandle;
    mocks.ensureChatTmpDirectory.mockResolvedValue({ handle: nextHandle, mountPath: '/tmp' });
    clearChatTmpDirectories();
    await flushPromises();
    expect(mocks.dispose).toHaveBeenCalledOnce();
    expect(mocks.createClient).toHaveBeenCalledTimes(2);
    expect(mocks.createClient).toHaveBeenLastCalledWith(expect.objectContaining({
      mounts: expect.arrayContaining([expect.objectContaining({ path: '/tmp', handle: nextHandle })]),
    }));
  });

  it('replaces the open worker when a mount loses write access or is detached', async () => {
    const mountEntry: Mount = { type: 'volume', volumeId: toVolumeId({ raw: 'workspace-vol' }), mountPath: '/workspace', readOnly: false };
    const wrapper = mount(ChatWeshTerminalModal, {
      props: {
        isOpen: true,
        chatId: toChatId({ raw: 'chat-1' }),
        chatGroupId: undefined,
        chatGroupMounts: undefined,
        chatMounts: [mountEntry],
        naidanSysfsAccessScope: 'none',
      },
    });
    await flushPromises();
    await wrapper.setProps({ chatMounts: [{ ...mountEntry, readOnly: true }] });
    await flushPromises();
    expect(mocks.dispose).toHaveBeenCalledTimes(1);
    expect(mocks.createClient).toHaveBeenLastCalledWith(expect.objectContaining({
      mounts: expect.arrayContaining([expect.objectContaining({ path: '/workspace', readOnly: true })]),
    }));

    await wrapper.setProps({ chatMounts: [] });
    await flushPromises();
    expect(mocks.dispose).toHaveBeenCalledTimes(2);
    expect(mocks.createClient.mock.lastCall?.[0].mounts).not.toContainEqual(expect.objectContaining({ path: '/workspace' }));

    reactive(mocks.settingsValue).mounts = [{ ...mountEntry, mountPath: '/global', readOnly: true }];
    await flushPromises();
    expect(mocks.dispose).toHaveBeenCalledTimes(3);
    expect(mocks.createClient).toHaveBeenLastCalledWith(expect.objectContaining({
      mounts: expect.arrayContaining([expect.objectContaining({ path: '/global', readOnly: true })]),
    }));
  });

  it('disposes a worker from the previous chat if it finishes starting after a switch', async () => {
    const dispose = vi.fn().mockResolvedValue(undefined);
    const lateClient = Promise.withResolvers<{ dispose: typeof dispose }>();
    mocks.createClient.mockImplementationOnce(() => lateClient.promise);
    const wrapper = mount(ChatWeshTerminalModal, {
      props: {
        isOpen: true,
        chatId: toChatId({ raw: 'chat-1' }),
        chatGroupId: undefined,
        chatGroupMounts: undefined,
        chatMounts: [],
        naidanSysfsAccessScope: 'current_chat_only',
      },
    });
    await flushPromises();
    expect(mocks.createClient).toHaveBeenCalledOnce();
    await wrapper.setProps({ chatId: toChatId({ raw: 'chat-2' }) });
    await flushPromises();
    lateClient.resolve({ dispose });
    await flushPromises();

    expect(dispose).toHaveBeenCalledOnce();
    expect(mocks.dispose).not.toHaveBeenCalled();
    expect(mocks.ensureChatTmpDirectory).toHaveBeenLastCalledWith({ chatId: 'chat-2' });
    expect(mocks.createClient).toHaveBeenLastCalledWith(expect.objectContaining({
      mounts: expect.arrayContaining([expect.objectContaining({ type: 'naidan_sysfs', currentChatId: 'chat-2' })]),
    }));
  });

  it('does not call ensureChatTmpDirectory when chatId is undefined', async () => {
    mount(ChatWeshTerminalModal, {
      props: { isOpen: true, chatMounts: [], chatGroupMounts: undefined, chatId: undefined, chatGroupId: undefined, naidanSysfsAccessScope: 'none' },
    });
    await flushPromises();

    expect(mocks.ensureChatTmpDirectory).not.toHaveBeenCalled();
  });

  it('keeps local-storage sessions read-only without /tmp', async () => {
    mocks.settingsValue.storageType = 'local';

    const wrapper = mount(ChatWeshTerminalModal, {
      props: {
        isOpen: true,
        chatMounts: [],
        chatGroupMounts: undefined,
        chatId: toChatId({ raw: 'chat-1' }),
        chatGroupId: toChatGroupId({ raw: 'chat-group-1' }),
        naidanSysfsAccessScope: 'current_chat_only',
      },
    });
    await flushPromises();
    await wrapper.get('[data-testid="new-session-button"]').trigger('click');
    await flushPromises();

    expect(mocks.ensureChatTmpDirectory).not.toHaveBeenCalled();
    expect(mocks.createClient).toHaveBeenCalledWith(expect.objectContaining({
      rootHandle: 'readonly',
      mounts: expect.arrayContaining([
        expect.objectContaining({
          type: 'naidan_sysfs',
          path: '/sys/fs/naidan',
          storageType: 'local',
          visibility: 'current_chat_only',
        }),
        expect.objectContaining({ path: '/home/user/global', readOnly: true }),
      ]),
    }));
    expect(mocks.createClient.mock.calls[0]?.[0].mounts.some((mount: { path: string }) => mount.path === '/tmp')).toBe(false);
  });

  it('shows session tab and new session button when open with no chat mounts', async () => {
    const wrapper = mount(ChatWeshTerminalModal, {
      props: { isOpen: true, chatMounts: [], chatGroupMounts: undefined, chatId: undefined, chatGroupId: undefined, naidanSysfsAccessScope: 'none' },
    });
    await flushPromises();

    // The terminal should display at least one session tab
    expect(wrapper.text()).toMatch(/Session \d+/);
    expect(wrapper.find('[data-testid="new-session-button"]').exists()).toBe(true);
  });

  it('asks for confirmation before closing a session', async () => {
    const wrapper = mount(ChatWeshTerminalModal, {
      props: { isOpen: true, chatMounts: [], chatGroupMounts: undefined, chatId: undefined, chatGroupId: undefined, naidanSysfsAccessScope: 'none' },
    });
    await flushPromises();

    await wrapper.get('button[aria-label="Close session"]').trigger('click');
    await flushPromises();

    expect(mocks.showConfirm).toHaveBeenCalled();
    expect(mocks.dispose).toHaveBeenCalledTimes(1);
  });
});
