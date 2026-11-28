import { prepareChatWeshWorker } from '@/features/wesh/chat-worker-mounts';
import type { ChatWeshContext } from '@/features/wesh/chat-worker-environment';
import { createWeshTerminalSessions } from './useWeshTerminalSessions';

export function useChatWeshTerminalSessions() {
  const store = createWeshTerminalSessions();
  return {
    sessions: store.sessions,
    activeSessionId: store.activeSessionId,
    runCommand: store.runCommand,
    completeInput: store.completeInput,
    cancelRunningCommand: store.cancelRunningCommand,
    closeSession: store.closeSession,
    closeAllSessions: store.closeAllSessions,
    createChatWorkerSession: ({ context }: { context: ChatWeshContext }) =>
      store.createSession({ prepareWorker: ({ signal }) => prepareChatWeshWorker({ context, signal }) }),
    reopenSessionIfNeeded: ({ context }: { context: ChatWeshContext }) =>
      store.ensureSession({ prepareWorker: ({ signal }) => prepareChatWeshWorker({ context, signal }) }),
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {},
    }) || {}),
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
