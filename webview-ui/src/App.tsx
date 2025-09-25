import { useEffect, useMemo, useRef, useState } from 'react';
import type { FromExtensionMessage } from '@shared/messages';
import { getVsCodeApi } from './vscode';
import type { FromWebviewMessage } from '@shared/messages';

const vscode = getVsCodeApi<PersistedState>();

interface PersistedState {
  workspaceName?: string;
  initializedAt?: number;
  lastPong?: {
    requestId: string;
    latencyMs: number;
    receivedAt: number;
  };
}

const formatTimestamp = (timestamp?: number) => {
  if (!timestamp) {
    return '—';
  }

  return new Date(timestamp).toLocaleTimeString();
};

const formatLatency = (latency?: number) => {
  if (typeof latency !== 'number') {
    return '—';
  }

  return `${latency.toFixed(0)} ms`;
};

export default function App() {
  const [state, setState] = useState<PersistedState>(() => vscode.getState() ?? {});
  const [connectionStatus, setConnectionStatus] = useState<
    'waiting' | 'ready' | 'pinged' | 'ponged'
  >('waiting');
  const [error, setError] = useState<string | undefined>();
  const pendingPingRef = useRef<{ requestId: string; sentAt: number } | null>(null);

  const handleExtensionMessage = (event: MessageEvent<FromExtensionMessage>) => {
    const message = event.data;

    switch (message.type) {
      case 'initialize': {
        const updated: PersistedState = {
          ...state,
          workspaceName: message.payload.workspaceName,
          initializedAt: message.payload.timestamp,
        };
        setState(updated);
        vscode.setState(updated);
        setConnectionStatus('ready');
        break;
      }
      case 'pong': {
        const pendingPing = pendingPingRef.current;
        if (pendingPing && pendingPing.requestId === message.payload.requestId) {
          const latencyMs = Math.max(0, message.payload.timestamp - pendingPing.sentAt);
          const updated: PersistedState = {
            ...state,
            lastPong: {
              requestId: message.payload.requestId,
              latencyMs,
              receivedAt: message.payload.timestamp,
            },
          };
          setState(updated);
          vscode.setState(updated);
          pendingPingRef.current = null;
          setConnectionStatus('ponged');
          setError(undefined);
        }
        break;
      }
      default:
        break;
    }
  };

  useEffect(() => {
    const listener = (event: MessageEvent<FromExtensionMessage>) =>
      handleExtensionMessage(event);
    window.addEventListener('message', listener);
    const readyMessage: FromWebviewMessage = { type: 'ready' };
    vscode.postMessage(readyMessage);

    return () => {
      window.removeEventListener('message', listener);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pingLabel = useMemo(() => {
    switch (connectionStatus) {
      case 'waiting':
        return 'Waiting for extension…';
      case 'ready':
        return 'Send ping';
      case 'pinged':
        return 'Ping in flight…';
      case 'ponged':
        return 'Send another ping';
      default:
        return 'Send ping';
    }
  }, [connectionStatus]);

  const sendPing = () => {
    if (connectionStatus === 'waiting') {
      setError('Cannot send ping before the extension is ready.');
      return;
    }

    const requestId =
      typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const timestamp = Date.now();
    pendingPingRef.current = { requestId, sentAt: timestamp };
    setConnectionStatus('pinged');
    setError(undefined);

    const pingMessage: FromWebviewMessage = {
      type: 'ping',
      payload: {
        requestId,
        timestamp,
      },
    };

    vscode.postMessage(pingMessage);
  };

  return (
    <main className="app">
      <section className="card">
        <header>
          <h1>Foam Columns</h1>
          <p className="subtitle">Webview scaffold is running.</p>
        </header>
        <dl className="details">
          <div>
            <dt>Workspace</dt>
            <dd>{state.workspaceName ?? 'Unknown workspace'}</dd>
          </div>
          <div>
            <dt>Initialized</dt>
            <dd>{formatTimestamp(state.initializedAt)}</dd>
          </div>
          <div>
            <dt>Last pong</dt>
            <dd>{formatLatency(state.lastPong?.latencyMs)}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={sendPing}
          disabled={connectionStatus === 'waiting' || connectionStatus === 'pinged'}
        >
          {pingLabel}
        </button>
        {error ? <p className="error">{error}</p> : null}
      </section>
    </main>
  );
}
