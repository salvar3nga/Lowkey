import { useEffect, useEffectEvent, useState } from 'react';
import type {
  Admission,
  ClientMessage,
  ErrorReason,
  RoomView,
  ServerMessage,
} from '../shared/protocol';

export type EnterFailure = ErrorReason | 'unreachable';

const RETRY_DELAY_MS = 1000;

export async function enterRoom(
  name: string,
  code?: string,
): Promise<Admission | { error: EnterFailure }> {
  const path = code ? `/api/rooms/${code}/players` : '/api/rooms';
  try {
    const response = await fetch(path, { method: 'POST', body: JSON.stringify({ name }) });
    return await response.json();
  } catch {
    return { error: 'unreachable' };
  }
}

export function useRoom(admission: Admission, onRejected: (reason: ErrorReason) => void) {
  const [room, setRoom] = useState<RoomView>();
  const [isConnected, setIsConnected] = useState(false);
  const reject = useEffectEvent(onRejected);

  useEffect(() => {
    let socket: WebSocket;
    let retry: ReturnType<typeof setTimeout> | undefined;

    function connect() {
      socket = new WebSocket(socketUrl(admission.code));
      socket.onopen = () => {
        const hello: ClientMessage = { type: 'hello', token: admission.token };
        socket.send(JSON.stringify(hello));
      };
      socket.onmessage = (event) => {
        const message = JSON.parse(event.data) as ServerMessage;
        if (message.type === 'error') return reject(message.reason);
        setRoom(message.room);
        setIsConnected(true);
      };
      socket.onclose = () => {
        setIsConnected(false);
        if (document.visibilityState === 'visible') retry = setTimeout(connect, RETRY_DELAY_MS);
      };
    }

    function disconnect() {
      clearTimeout(retry);
      socket.onclose = null;
      socket.onmessage = null;
      socket.close();
    }

    // A phone that was locked can hold a socket that looks open but is dead, so always start over.
    function reconnectWhenVisible() {
      if (document.visibilityState !== 'visible') return;
      disconnect();
      connect();
    }

    connect();
    document.addEventListener('visibilitychange', reconnectWhenVisible);
    return () => {
      document.removeEventListener('visibilitychange', reconnectWhenVisible);
      disconnect();
    };
  }, [admission]);

  return { room, isConnected };
}

function socketUrl(code: string) {
  const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${protocol}://${location.host}/api/rooms/${code}/socket`;
}
