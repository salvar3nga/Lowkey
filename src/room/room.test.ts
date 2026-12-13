import { SELF } from 'cloudflare:test';
import { describe, expect, test } from 'vitest';
import type { Admission, ServerMessage } from '../shared/protocol';

const ORIGIN = 'https://lowkey.test';

function post(path: string, body: unknown) {
  return SELF.fetch(ORIGIN + path, { method: 'POST', body: JSON.stringify(body) });
}

async function createRoom(name: string) {
  const response = await post('/api/rooms', { name });
  return response.json<Admission>();
}

async function joinRoom(code: string, name: string) {
  const response = await post(`/api/rooms/${code}/players`, { name });
  return response.json<Admission>();
}

async function openSocket(code: string) {
  const response = await SELF.fetch(`${ORIGIN}/api/rooms/${code}/socket`, {
    headers: { Upgrade: 'websocket' },
  });
  const socket = response.webSocket!;
  const inbox: ServerMessage[] = [];
  const waiting: ((message: ServerMessage) => void)[] = [];

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data as string) as ServerMessage;
    const resolve = waiting.shift();
    if (resolve) resolve(message);
    else inbox.push(message);
  });
  socket.accept();

  return {
    send: (data: string) => socket.send(data),
    next: () =>
      new Promise<ServerMessage>((resolve) => {
        const message = inbox.shift();
        if (message) resolve(message);
        else waiting.push(resolve);
      }),
  };
}

async function connect({ code, token }: Admission) {
  const socket = await openSocket(code);
  socket.send(JSON.stringify({ type: 'hello', token }));
  return socket;
}

function playerNames(message: ServerMessage) {
  if (message.type !== 'room') throw new Error(`Expected a room, got ${message.reason}`);
  return message.room.players.map((player) => player.name);
}

describe('creating a room', () => {
  test('returns a 4-letter code and makes the creator the host', async () => {
    const admission = await createRoom('Ana');

    const message = await (await connect(admission)).next();

    expect(admission.code).toMatch(/^[A-Z]{4}$/);
    expect(message).toMatchObject({
      type: 'room',
      room: { code: admission.code, players: [{ name: 'Ana', isHost: true }] },
    });
  });
});

describe('joining a room', () => {
  test('sends everyone the updated player list', async () => {
    const host = await createRoom('Ana');
    const hostSocket = await connect(host);
    await hostSocket.next();

    const guestSocket = await connect(await joinRoom(host.code, 'Ben'));

    expect(playerNames(await hostSocket.next())).toEqual(['Ana', 'Ben']);
    expect(playerNames(await guestSocket.next())).toEqual(['Ana', 'Ben']);
  });

  test('accepts the code in lower case', async () => {
    const { code } = await createRoom('Ana');

    const response = await post(`/api/rooms/${code.toLowerCase()}/players`, { name: 'Ben' });

    expect(response.status).toBe(201);
  });

  test('never sends tokens to anyone', async () => {
    const host = await createRoom('Ana');
    const guest = await joinRoom(host.code, 'Ben');

    const message = JSON.stringify(await (await connect(host)).next());

    expect(message).not.toContain(host.token);
    expect(message).not.toContain(guest.token);
  });

  test.each([
    ['an empty name', '   ', 400, 'invalid-name'],
    ['a name over 20 characters', 'a'.repeat(21), 400, 'invalid-name'],
    ['a taken name, ignoring case', 'ana', 409, 'name-taken'],
  ])('rejects %s', async (_case, name, status, error) => {
    const { code } = await createRoom('Ana');

    const response = await post(`/api/rooms/${code}/players`, { name });

    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error });
  });

  test('rejects a 21st player', async () => {
    const { code } = await createRoom('Player 1');
    for (let number = 2; number <= 20; number++) await joinRoom(code, `Player ${number}`);

    const response = await post(`/api/rooms/${code}/players`, { name: 'Player 21' });

    expect(await response.json()).toEqual({ error: 'room-full' });
  });

  test('rejects an unknown code', async () => {
    const response = await post('/api/rooms/ZZZZ/players', { name: 'Ana' });

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'unknown-room' });
  });
});

describe('reconnecting', () => {
  test('a new connection with the same token is the same player', async () => {
    const host = await createRoom('Ana');
    const before = await (await connect(host)).next();

    const socket = await connect(host);

    expect(await socket.next()).toEqual(before);
    await joinRoom(host.code, 'Ben');
    expect(playerNames(await socket.next())).toEqual(['Ana', 'Ben']);
  });

  test('rejects a made-up token', async () => {
    const { code } = await createRoom('Ana');

    const socket = await connect({ code, token: 'not-a-token' });

    expect(await socket.next()).toEqual({ type: 'error', reason: 'unknown-token' });
  });
});

describe('the socket', () => {
  test('refuses a token from another room', async () => {
    const mine = await createRoom('Ana');
    const other = await createRoom('Ben');

    const socket = await connect({ code: mine.code, token: other.token });

    expect(await socket.next()).toEqual({ type: 'error', reason: 'unknown-token' });
  });

  test('answers a malformed message with an error', async () => {
    const { code } = await createRoom('Ana');
    const socket = await openSocket(code);

    socket.send('not json');

    expect(await socket.next()).toEqual({ type: 'error', reason: 'invalid-message' });
  });
});
