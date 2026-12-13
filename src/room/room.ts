import { DurableObject } from 'cloudflare:workers';
import {
  clientMessage,
  type Admission,
  type ErrorReason,
  type ServerMessage,
} from '../shared/protocol';
import { admissionProblem, createPlayer, type RoomState } from './lobby';
import { viewFor } from './view';

type JoinResult = Admission | { error: ErrorReason };

interface Connection {
  playerId: string;
}

export class Room extends DurableObject<Env> {
  create(code: string, hostName: string) {
    if (this.load()) return null;

    const host = createPlayer(hostName);
    this.save({ code, hostId: host.id, players: [host] });
    return { code, token: host.token };
  }

  join(name: string): JoinResult {
    const room = this.load();
    if (!room) return { error: 'unknown-room' };

    const problem = admissionProblem(room, name);
    if (problem) return { error: problem };

    const player = createPlayer(name);
    room.players.push(player);
    this.save(room);
    this.broadcast(room);
    return { code: room.code, token: player.token };
  }

  override fetch() {
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  override webSocketMessage(socket: WebSocket, data: string | ArrayBuffer) {
    const message = parseClientMessage(data);
    if (!message) return send(socket, errorMessage('invalid-message'));

    const room = this.load();
    if (!room) return send(socket, errorMessage('unknown-room'));

    const player = room.players.find(({ token }) => token === message.token);
    if (!player) return send(socket, errorMessage('unknown-token'));

    socket.serializeAttachment({ playerId: player.id } satisfies Connection);
    send(socket, { type: 'room', room: viewFor(room, player.id) });
  }

  private broadcast(room: RoomState) {
    for (const socket of this.ctx.getWebSockets()) {
      const connection = socket.deserializeAttachment() as Connection | null;
      if (connection) send(socket, { type: 'room', room: viewFor(room, connection.playerId) });
    }
  }

  private load() {
    return this.ctx.storage.kv.get<RoomState>('room');
  }

  private save(room: RoomState) {
    this.ctx.storage.kv.put('room', room);
  }
}

function parseClientMessage(data: string | ArrayBuffer) {
  if (typeof data !== 'string') return null;
  try {
    return clientMessage.parse(JSON.parse(data));
  } catch {
    return null;
  }
}

function errorMessage(reason: ErrorReason): ServerMessage {
  return { type: 'error', reason };
}

function send(socket: WebSocket, message: ServerMessage) {
  socket.send(JSON.stringify(message));
}
