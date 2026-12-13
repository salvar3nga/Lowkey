import { useEffect, useState } from 'react';
import type {
  Admission,
  ClientMessage,
  ErrorReason,
  RoomView,
  ServerMessage,
} from '../shared/protocol';

export type EnterFailure = ErrorReason | 'unreachable';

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

export function useRoom(admission: Admission | undefined) {
  const [room, setRoom] = useState<RoomView>();
  const [error, setError] = useState<ErrorReason>();

  useEffect(() => {
    if (!admission) return;

    const socket = new WebSocket(socketUrl(admission.code));
    socket.onopen = () => {
      const hello: ClientMessage = { type: 'hello', token: admission.token };
      socket.send(JSON.stringify(hello));
    };
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data) as ServerMessage;
      if (message.type === 'room') setRoom(message.room);
      else setError(message.reason);
    };

    return () => {
      socket.onmessage = null;
      socket.close();
    };
  }, [admission]);

  return { room, error };
}

function socketUrl(code: string) {
  const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${protocol}://${location.host}/api/rooms/${code}/socket`;
}
