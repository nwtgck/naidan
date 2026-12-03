import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { mount } from '@vue/test-utils';
import { ChatSidebarTestHost as Sidebar } from './ChatSidebar.test-support';
import SidebarHeader from './SidebarHeader.vue';
import { createRouter, createWebHistory } from 'vue-router';
import { ref } from 'vue';

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

// Mocking useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction and useSettings
vi.mock('./LauncherButton.vue', () => ({ default: { template: '<div />' } }));
vi.mock('../composables/useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction.test-support', () => ({
  useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction: () => ({
    currentChat: ref(null),
    currentChatGroup: ref(null),
    streaming: ref(false),
    chatGroups: ref([]),
    chats: ref([]),
    sidebarItems: ref([]),
    handleNewChat: vi.fn(),
    openChat: vi.fn(),
    openChatGroup: vi.fn(),
    setChatGroupCollapsed: vi.fn(),
    persistSidebarStructure: vi.fn(),
    isProcessing: vi.fn().mockReturnValue(false),
  }),
}));

vi.mock('../composables/useLayout', () => ({
  useLayout: () => ({
    isSidebarOpen: ref(true),
    activeFocusArea: ref('chat'),
    setActiveFocusArea: vi.fn(),
    toggleSidebar: vi.fn(),
  }),
}));

vi.mock('../composables/useConfirm', () => ({
  useConfirm: () => ({
    showConfirm: vi.fn(),
  }),
}));

vi.mock('../composables/useSettings', () => ({
  useSettings: () => ({
    settings: ref({
      endpoint: { type: 'openai', url: '' },
      defaultModelId: 'test-model',
    }),
    availableModelIds: ref([]),
    isFetchingModelIds: ref(false),
    save: vi.fn(),
  }),
}));

// Global constant mock
(global as any).__APP_VERSION__ = '0.1.0-dev';

describe('Sidebar GitHub and Version', () => {
  const router = createRouter({
    history: createWebHistory(),
    routes: [{ path: '/', component: { template: '<div></div>' } }],
  });

  it('should display the app version next to the title', () => {
    const wrapper = mount(SidebarHeader, {
      props: { expanded: true },
      global: {
        plugins: [router],
        stubs: {
          Logo: true,
          ThemeToggle: true,
          PlusIcon: true,
          FolderPlusIcon: true,
          SettingsIcon: true,
          ChevronDownIcon: true,
          BotIcon: true,
          draggable: true,
        },
      },
    });
    expect(wrapper.text()).toContain('v0.1.0-dev');
  });

  it('should NOT contain GitHub repository link per local-first design', async () => {
    const wrapper = mount(Sidebar, {
      global: {
        plugins: [router],
        stubs: {
          Logo: true,
          ThemeToggle: true,
          PlusIcon: true,
          FolderPlusIcon: true,
          SettingsIcon: true,
          ChevronDownIcon: true,
          BotIcon: true,
          draggable: true,
        },
      },
    });

    const githubLink = wrapper.find('a[href*="github.com"]');
    expect(githubLink.exists()).toBe(false);
  });
});
