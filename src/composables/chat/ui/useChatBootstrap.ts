import { llamaCppBrowserService } from '@/features/llama-cpp-browser';
import { createChatDerivedState } from '@/composables/chat/chat-derived-state';
import { installChatBootstrap } from '@/composables/chat/chat-bootstrap';
import { useChatModels } from '@/composables/chat/useChatModels';
import { loadData, replaceSidebarItems } from '@/composables/chat/global/chat-core-singletons';
import { chatRuntimeStore, currentChatRef, rootItems } from '@/composables/chat/global/chat-core-singletons';
import { useChatNavigation } from '@/composables/chat/ui/useChatNavigation';
import type { Settings, SidebarItem } from '@/01-models/types';
import { watch } from 'vue';
import { transformersJsService } from '@/features/transformers-js';
import { useSettings } from '@/composables/useSettings';
import type { ChatId } from '@/01-models/ids';

export type ChatBootstrapAdapter = {
  loadChats(): Promise<void>,

  openChat({
    chatId,
  }: {
    chatId: ChatId,
  }): Promise<unknown>,

  TEST_ONLY: Record<never, never>,
};

export async function loadChatsForAppStartup({ initialSidebar }: { initialSidebar: SidebarItem[] | undefined }): Promise<void> {
  /**
   * WHY: Startup may hydrate the Sidebar while onboarding is still visible,
   * but runtime listeners must remain inactive until the real app has
   * mounted. Keep data hydration separate from runtime activation.
   */
  if (initialSidebar === undefined) {
    await loadData();
  } else {
    replaceSidebarItems({ items: initialSidebar });
  }
}

export function useChatBootstrap(): ChatBootstrapAdapter {
  const { settings } = useSettings();
  const chatModels = useChatModels();
  const chatNavigation = useChatNavigation();
  const chatDerivedState = createChatDerivedState({
    currentChatRef,
    rootItems,
    getSettings: () => settings.value as Settings,
  });

  installChatBootstrap({
    registerBeforeUnload: () => {
      if (typeof window === 'undefined') {
        return undefined;
      }

      const onBeforeUnload = () => {
        for (const item of chatRuntimeStore.activeGenerations.values()) {
          item.controller.abort();
        }
      };

      window.addEventListener('beforeunload', onBeforeUnload);
      return () => {
        window.removeEventListener('beforeunload', onBeforeUnload);
      };
    },
    subscribeModelList: () => {
      return watch(
        () => chatDerivedState.resolvedSettings.value?.endpoint.type,
        (type, _previousType, onCleanup) => {
          switch (type) {
          case undefined:
          case 'naidan_rpc':
          case 'openai':
          case 'ollama':
          case 'browser_provided_lm':
          case 'unsupported_experimental_endpoint':
            return;
          case 'llama_cpp_browser':
          case 'transformers_js':
            break;
          default: {
            const _ex: never = type;
            throw new Error(`Unhandled endpoint type: ${_ex}`);
          }
          }

          const modelService = (() => {
            switch (type) {
            case 'llama_cpp_browser': return llamaCppBrowserService;
            case 'transformers_js': return transformersJsService;
            default: {
              const exhaustive: never = type;
              throw new Error(`Unhandled endpoint: ${exhaustive}`);
            }
            }
          })();
          const unsubscribe = modelService.subscribeModelList({
            listener: async () => {
              if (currentChatRef.value === null) {
                return;
              }
              try {
                await chatModels.fetchModelIdsForChat({ chatId: currentChatRef.value.id });
              } catch (error) {
                console.error('Failed to refresh chat models after a local model change:', error);
              }
            },
          });
          onCleanup(() => {
            unsubscribe();
          });
        },
        { immediate: true },
      );
    },
  });

  async function loadChats() {
    await loadChatsForAppStartup({ initialSidebar: undefined });
  }

  async function openChat({
    chatId,
  }: {
    chatId: ChatId,
  }) {
    return await chatNavigation.openChat({
      chatId,
      leafId: undefined,
    });
  }

  return {
    loadChats,
    openChat,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {},
    }) || {}),
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
