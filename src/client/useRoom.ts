import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type {
  Admission,
  ClientMessage,
  ErrorReason,
  GameId,
  RoomView,
  ServerMessage,
} from '../shared/protocol';

export type EnterFailure = ErrorReason | 'unreachable';

const RETRY_DELAY_MS = 1000;
const REJECTIONS: ErrorReason[] = ['unknown-room', 'unknown-token'];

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

export function useRoom(
  admission: Admission,
  onRejected: (reason: ErrorReason) => void,
  onLeft: () => void,
) {
  const [room, setRoom] = useState<RoomView>();
  const [isConnected, setIsConnected] = useState(false);
  const [problem, setProblem] = useState<ErrorReason>();
  const socketRef = useRef<WebSocket>(undefined);
  const reject = useEffectEvent(onRejected);
  const leftRoom = useEffectEvent(onLeft);

  useEffect(() => {
    let socket: WebSocket;
    let retry: ReturnType<typeof setTimeout> | undefined;

    function connect() {
      socket = new WebSocket(socketUrl(admission.code));
      socketRef.current = socket;
      socket.onopen = () => {
        const hello: ClientMessage = { type: 'hello', token: admission.token };
        socket.send(JSON.stringify(hello));
      };
      socket.onmessage = (event) => {
        const message = JSON.parse(event.data) as ServerMessage;
        if (message.type === 'left') return leftRoom();
        if (message.type === 'error') {
          if (REJECTIONS.includes(message.reason)) reject(message.reason);
          else setProblem(message.reason);
          return;
        }
        setRoom(message.room);
        setProblem(undefined);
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

  function send(message: ClientMessage) {
    const socket = socketRef.current;
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
  }

  return {
    room,
    isConnected,
    problem,
    choose: (game: GameId) => send({ type: 'choose', game }),
    start: (game: string, options: unknown) => send({ type: 'start', game, options }),
    act: (action: unknown) => send({ type: 'action', action }),
    end: () => send({ type: 'end' }),
    newRound: () => send({ type: 'new-round' }),
    leave: () => send({ type: 'leave' }),
  };
}

function socketUrl(code: string) {
  const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${protocol}://${location.host}/api/rooms/${code}/socket`;
}
