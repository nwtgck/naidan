import { ensureStrings } from '@/strings';
import { computed, reactive, ref } from 'vue';
import { createFileProtocolCompatibleWeshWorkerClient } from '@/features/wesh/worker/client';
import {
  completeCommandToken,
  completePathToken,
  getTerminalCompletionToken,
  splitPathToken,
  type WeshTerminalCompletionResult,
} from '@/features/wesh-terminal/utils/terminalCompletion';
import type { WeshWorkerShellState } from '@/features/wesh/worker/types';

export type WeshTerminalLineKind = 'system' | 'command' | 'stdout' | 'stderr' | 'error';

export interface WeshTerminalLine {
  id: number,
  kind: WeshTerminalLineKind,
  text: string,
}

export type WeshTerminalSessionState = 'initializing' | 'ready' | 'running' | 'error';

export interface WeshTerminalSession {
  id: string,
  title: string,
  lines: WeshTerminalLine[],
  state: WeshTerminalSessionState,
  errorMessage: string | undefined,
  shellState: WeshWorkerShellState | undefined,
  lastExitCode: number | undefined,
}

type WeshWorkerClient = Awaited<ReturnType<typeof createFileProtocolCompatibleWeshWorkerClient>>;

// Internal session type — extends the public interface with runtime-only fields.
// Used only inside this factory; the public API types everything as WeshTerminalSession.
interface InternalSession extends WeshTerminalSession {
  _client: WeshWorkerClient | undefined,
  _lifetime: AbortController,
}

type WeshWorkerOptions = Omit<Parameters<typeof createFileProtocolCompatibleWeshWorkerClient>[0], 'onRuntimeFailure'>;
type PrepareWorker = ({ signal }: { signal: AbortSignal }) => Promise<WeshWorkerOptions>;

function shouldClearTerminalOutput({ text }: { text: string }): boolean {
  return text === '\u001b[2J\u001b[H' || text === '\u001bc';
}

export function createWeshTerminalSessions() {
  const sessionsInternal = ref<InternalSession[]>([]);
  const activeSessionId = ref<string | undefined>(undefined);
  let nextSessionNumber = 1;
  let lineIdCounter = 0;

  // Cancel callbacks for currently-running commands, keyed by session id.
  const cancelFns = new Map<string, () => void>();

  function mkLine({ kind, text }: { kind: WeshTerminalLineKind, text: string }): WeshTerminalLine {
    return { id: lineIdCounter++, kind, text };
  }

  // Exposed as WeshTerminalSession[] — callers cannot see _client.
  const sessions = computed<WeshTerminalSession[]>(() => sessionsInternal.value);

  const activeSession = computed<WeshTerminalSession | undefined>(() =>
    sessionsInternal.value.find(s => s.id === activeSessionId.value),
  );

  async function refreshShellState({ session }: { session: InternalSession }) {
    const client = session._client;
    if (!client || typeof client.getShellState !== 'function') {
      return;
    }
    const shellState = await client.getShellState();
    if (!session._lifetime.signal.aborted) {
      session.shellState = shellState;
    }
  }

  async function createSession({ prepareWorker }: { prepareWorker: PrepareWorker }) {
    const sessionNumber = nextSessionNumber++;
    const id = `session-${sessionNumber}`;
    const lifetime = new AbortController();
    const { signal } = lifetime;
    const session = reactive<InternalSession>({
      id,
      title: '',
      lines: [],
      state: 'initializing',
      errorMessage: undefined,
      shellState: undefined,
      lastExitCode: undefined,
      _client: undefined,
      _lifetime: lifetime,
    });
    sessionsInternal.value = [...sessionsInternal.value, session];
    activeSessionId.value = id;

    try {
      session.title = await ensureStrings.weshTerminal__session({ sessionNumber });
      signal.throwIfAborted();
      const options = await prepareWorker({ signal });
      signal.throwIfAborted();

      const client = await createFileProtocolCompatibleWeshWorkerClient({
        rootHandle: options.rootHandle,
        mounts: options.mounts,
        user: options.user,
        initialEnv: options.initialEnv,
        initialCwd: options.initialCwd,
        onRuntimeFailure() {
          const current = sessionsInternal.value.find(s => s.id === id);
          if (current) {
            current.shellState = undefined;
            current.lastExitCode = undefined;
          }
        },
      });

      // Mutate through the reactive proxy so Vue tracks the state change.
      const reactiveSession = sessionsInternal.value.find(s => s.id === id);
      if (!reactiveSession) {
        await client.dispose();
        return;
      }
      reactiveSession._client = client;
      await refreshShellState({ session: reactiveSession });
      signal.throwIfAborted();
      reactiveSession.state = 'ready';
      reactiveSession.lines.push(mkLine({ kind: 'system', text: 'Ready.' }));
    } catch (err) {
      const reactiveSession = sessionsInternal.value.find(s => s.id === id);
      if (!reactiveSession) {
        return;
      }
      const msg = err instanceof Error ? err.message : String(err);
      reactiveSession.state = 'error';
      reactiveSession.errorMessage = msg;
      reactiveSession.lines.push(mkLine({ kind: 'error', text: msg }));
    }
  }

  async function ensureSession({ prepareWorker }: { prepareWorker: PrepareWorker }) {
    if (activeSessionId.value && sessionsInternal.value.some(s => s.id === activeSessionId.value)) {
      return;
    }
    if (sessionsInternal.value.length > 0) {
      activeSessionId.value = sessionsInternal.value[0]?.id;
      return;
    }
    await createSession({ prepareWorker });
  }

  async function completeInput({
    sessionId,
    line,
    cursor,
  }: {
    sessionId: string,
    line: string,
    cursor: number,
  }): Promise<WeshTerminalCompletionResult> {
    const session = sessionsInternal.value.find(s => s.id === sessionId);
    if (!session?._client) {
      return { replacement: undefined, candidates: [] };
    }

    const token = getTerminalCompletionToken({ line, cursor });
    switch (token.role) {
    case 'command': {
      const commands = await session._client.listCommands();
      return completeCommandToken({ token, commands });
    }
    case 'path': {
      const { directoryPath } = splitPathToken({ tokenText: token.text });
      const entries = await session._client.listDirectory({ request: { path: directoryPath } });
      return completePathToken({ token, entries });
    }
    default: {
      const _ex: never = token.role;
      return _ex;
    }
    }
  }

  async function runCommand({ script }: { script: string }) {
    const session = sessionsInternal.value.find(s => s.id === activeSessionId.value);
    if (!session || !session._client || session.state !== 'ready' || !script.trim()) {
      return;
    }
    const client = session._client;
    const { signal } = session._lifetime;

    let cancelRequested = false;
    const stdoutDec = new TextDecoder();
    const stderrDec = new TextDecoder();

    session.lines.push(mkLine({ kind: 'command', text: script }));
    session.state = 'running';

    try {
      const execution = client.startExecution({
        request: { script, includeShellState: true },
        onEvent: async ({ event }) => {
          if (signal.aborted) {
            return;
          }
          switch (event.type) {
          case 'started':
            break;
          case 'stdout': {
            const text = stdoutDec.decode(event.chunk, { stream: true });
            if (shouldClearTerminalOutput({ text })) {
              session.lines = [];
            } else if (text) {
              session.lines.push(mkLine({ kind: 'stdout', text }));
            }
            break;
          }
          case 'stderr': {
            const text = stderrDec.decode(event.chunk, { stream: true });
            if (text) {
              session.lines.push(mkLine({ kind: 'stderr', text }));
            }
            break;
          }
          case 'exit':
            break;
          case 'error':
            session.lines.push(mkLine({ kind: 'error', text: event.message }));
            break;
          default: {
            const _ex: never = event;
            throw new Error(`Unhandled wesh event: ${String(_ex)}`);
          }
          }
        },
      });

      cancelFns.set(session.id, () => {
        cancelRequested = true;
        execution.cancel();
      });
      const result = await execution.completion;
      if (signal.aborted) {
        return;
      }

      // Flush any bytes still buffered in the UTF-8 decoders.
      const tailOut = stdoutDec.decode();
      if (tailOut) {
        session.lines.push(mkLine({ kind: 'stdout', text: tailOut }));
      }
      const tailErr = stderrDec.decode();
      if (tailErr) {
        session.lines.push(mkLine({ kind: 'stderr', text: tailErr }));
      }

      if (cancelRequested) {
        session.lines.push(mkLine({ kind: 'system', text: '^C' }));
      }

      switch (result.status) {
      case 'exited':
        session.lastExitCode = result.exitCode;
        session.shellState = result.shellState;
        break;
      case 'terminated':
        session.lastExitCode = undefined;
        session.shellState = undefined;
        break;
      default: {
        const exhaustive: never = result;
        throw new Error(String(exhaustive));
      }
      }
    } catch (err) {
      if (!signal.aborted) {
        session.lines.push(mkLine({ kind: 'error', text: err instanceof Error ? err.message : String(err) }));
      }
    } finally {
      cancelFns.delete(session.id);
      if (!signal.aborted) {
        session.state = 'ready';
      }
    }
  }

  function cancelRunningCommand({ sessionId }: { sessionId: string }) {
    cancelFns.get(sessionId)?.();
  }

  async function closeSession({ sessionId }: { sessionId: string }) {
    const session = sessionsInternal.value.find(s => s.id === sessionId);
    if (!session) {
      return;
    }
    cancelFns.delete(sessionId);
    session._lifetime.abort();
    sessionsInternal.value = sessionsInternal.value.filter(s => s.id !== sessionId);
    if (activeSessionId.value === sessionId) {
      activeSessionId.value = sessionsInternal.value[0]?.id;
    }
    await session._client?.dispose();
  }

  async function closeAllSessions(): Promise<void> {
    await Promise.allSettled(sessionsInternal.value.map(({ id }) => closeSession({ sessionId: id })));
  }

  return {
    sessions,
    activeSessionId,
    activeSession,
    createSession,
    ensureSession,
    runCommand,
    completeInput,
    cancelRunningCommand,
    closeSession,
    closeAllSessions,
  };
}

export type WeshTerminalStore = ReturnType<typeof createWeshTerminalSessions>;
export const TEST_ONLY = {
  shouldClearTerminalOutput,
};
