import { DurableObject } from 'cloudflare:workers';
import { games } from '../games';
import {
  clientMessage,
  type Admission,
  type ErrorReason,
  type ServerMessage,
} from '../shared/protocol';
import {
  admissionProblem,
  chooseProblem,
  createPlayer,
  endProblem,
  isInRoom,
  isLegacyRoom,
  newRoundProblem,
  phaseOf,
  playingIds,
  removeLeavers,
  startProblem,
  type RoomState,
} from './lobby';
import { viewFor } from './view';

const INACTIVE_ROOM_LIFETIME_MS = 24 * 60 * 60 * 1000;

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

  override async alarm() {
    await this.ctx.storage.deleteAll();
  }

  override webSocketMessage(socket: WebSocket, data: string | ArrayBuffer) {
    const message = parseClientMessage(data);
    if (!message) return send(socket, errorMessage('invalid-message'));

    const room = this.load();
    if (!room) return send(socket, errorMessage('unknown-room'));

    if (message.type === 'hello') return this.greet(socket, room, message.token);

    const playerId = this.memberOf(socket, room);
    if (!playerId) return send(socket, errorMessage('unknown-token'));
    switch (message.type) {
      case 'choose':
        return this.choose(socket, room, playerId, message.game);
      case 'start':
        return this.start(socket, room, playerId, message.game, message.options);
      case 'action':
        return this.act(socket, room, playerId, message.action);
      case 'end':
        return this.end(socket, room, playerId);
      case 'new-round':
        return this.newRound(socket, room, playerId);
      case 'leave':
        return this.leave(room, playerId);
    }
  }

  private greet(socket: WebSocket, room: RoomState, token: string) {
    const player = room.players.find((candidate) => candidate.token === token);
    if (!player || !isInRoom(room, player)) return send(socket, errorMessage('unknown-token'));

    socket.serializeAttachment({ playerId: player.id } satisfies Connection);
    send(socket, { type: 'room', room: viewFor(room, player.id) });
  }

  private choose(socket: WebSocket, room: RoomState, playerId: string, gameId: string) {
    const problem = chooseProblem(room, playerId);
    if (problem) return send(socket, errorMessage(problem));

    const game = games[gameId];
    if (!game) return send(socket, errorMessage('invalid-message'));

    room.nextGame = game.id;
    this.save(room);
    this.broadcast(room);
  }

  private start(
    socket: WebSocket,
    room: RoomState,
    playerId: string,
    gameId: string,
    rawOptions: unknown,
  ) {
    const problem = startProblem(room, playerId);
    if (problem) return send(socket, errorMessage(problem));

    const game = games[gameId];
    const options = game?.options.safeParse(rawOptions);
    if (!game || !options?.success) return send(socket, errorMessage('invalid-message'));

    const id = game.id;
    const started = game.start(
      playingIds(room),
      options.data,
      room.memory?.[id],
      Math.random,
      Date.now(),
    );
    if ('refusal' in started) return send(socket, errorMessage(started.refusal));

    room.game = { id, state: started.state };
    room.nextGame = id;
    room.memory = { ...room.memory, [id]: started.memory };
    this.save(room);
    this.broadcast(room);
  }

  private act(socket: WebSocket, room: RoomState, playerId: string, rawAction: unknown) {
    if (phaseOf(room) !== 'running' || !room.game) {
      return send(socket, errorMessage('round-not-running'));
    }

    const game = games[room.game.id]!;
    const action = game.actions.safeParse(rawAction);
    if (!action.success) return send(socket, errorMessage('invalid-message'));

    const result = game.act(room.game.state, playerId, action.data);
    if ('refusal' in result) return send(socket, errorMessage(result.refusal));

    room.game.state = result.state;
    this.save(room);
    this.broadcast(room);
  }

  private end(socket: WebSocket, room: RoomState, playerId: string) {
    const problem = endProblem(room, playerId);
    if (problem) return send(socket, errorMessage(problem));

    room.isRoundOver = true;
    this.save(room);
    this.broadcast(room);
  }

  private newRound(socket: WebSocket, room: RoomState, playerId: string) {
    const problem = newRoundProblem(room, playerId);
    if (problem) return send(socket, errorMessage(problem));

    delete room.game;
    delete room.isRoundOver;
    removeLeavers(room);
    this.save(room);
    this.broadcast(room);
  }

  private leave(room: RoomState, playerId: string) {
    const player = room.players.find((candidate) => candidate.id === playerId)!;
    player.hasLeft = true;
    if (phaseOf(room) === 'running' && room.game) {
      room.game.state = games[room.game.id]!.leave(room.game.state, playerId);
    }
    // Points of someone who leaves mid-round stay in the results, so they are only removed at the next round.
    if (phaseOf(room) === 'lobby') removeLeavers(room);
    this.save(room);
    if (!isInRoom(room, player)) this.dismiss(playerId);
    this.broadcast(room);
  }

  private dismiss(playerId: string) {
    for (const socket of this.ctx.getWebSockets()) {
      const connection = socket.deserializeAttachment() as Connection | null;
      if (connection?.playerId !== playerId) continue;
      send(socket, { type: 'left' });
      socket.close(1000);
    }
  }

  private broadcast(room: RoomState) {
    for (const socket of this.ctx.getWebSockets()) {
      const playerId = this.memberOf(socket, room);
      if (playerId) send(socket, { type: 'room', room: viewFor(room, playerId) });
    }
  }

  private memberOf(socket: WebSocket, room: RoomState) {
    const connection = socket.deserializeAttachment() as Connection | null;
    const player = room.players.find((candidate) => candidate.id === connection?.playerId);
    return player && isInRoom(room, player) ? player.id : null;
  }

  private load() {
    const room = this.ctx.storage.kv.get<RoomState>('room');
    return room && !isLegacyRoom(room) ? room : undefined;
  }

  private save(room: RoomState) {
    this.ctx.storage.kv.put('room', room);
    void this.ctx.storage.setAlarm(Date.now() + INACTIVE_ROOM_LIFETIME_MS);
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
