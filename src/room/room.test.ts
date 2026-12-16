import { runDurableObjectAlarm, runInDurableObject, SELF } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { placesDe } from '../games/out-of-place/places.de';
import { placesEn } from '../games/out-of-place/places.en';
import { tasksDe } from '../games/secret-missions/tasks.de';
import { tasksEn } from '../games/secret-missions/tasks.en';
import { z } from 'zod';
import { games } from '../games';
import { defineGame } from '../games/game';
import type { Admission, GameId, RoomView, ServerMessage } from '../shared/protocol';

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
    received: () => [...inbox],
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
  if (message.type !== 'room') throw new Error(`Expected a room, got ${JSON.stringify(message)}`);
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

async function lobbyOf(...names: string[]) {
  const host = await createRoom(names[0]!);
  const admissions = [host];
  for (const name of names.slice(1)) admissions.push(await joinRoom(host.code, name));
  const sockets = [];
  for (const admission of admissions) {
    const socket = await connect(admission);
    await socket.next();
    sockets.push(socket);
  }
  return { admissions, sockets };
}

function roomOf(message: ServerMessage) {
  if (message.type !== 'room') throw new Error(`Expected a room, got ${JSON.stringify(message)}`);
  return message.room;
}

function startMessage(game: string, options: unknown) {
  return JSON.stringify({ type: 'start', game, options });
}

function secretMissionsViewOf(view: RoomView) {
  return view.game?.id === 'secret-missions' ? view.game.view : undefined;
}

function missionOf(view: RoomView) {
  return secretMissionsViewOf(view)?.mission;
}

function resultsOf(view: RoomView) {
  return secretMissionsViewOf(view)?.results;
}

const START = startMessage('secret-missions', { language: 'en' });
const CAUGHT = JSON.stringify({ type: 'action', action: { type: 'caught' } });
const END = JSON.stringify({ type: 'end' });
const NEW_ROUND = JSON.stringify({ type: 'new-round' });
const LEAVE = JSON.stringify({ type: 'leave' });

async function runningRound(...names: string[]) {
  const lobby = await lobbyOf(...names);
  lobby.sockets[0]!.send(START);
  const views = await nextViews(lobby.sockets);
  return { ...lobby, views };
}

function nextViews(sockets: Awaited<ReturnType<typeof openSocket>>[]) {
  return Promise.all(sockets.map(async (socket) => roomOf(await socket.next())));
}

describe('starting a round', () => {
  test('deals each player one mission, forming a single loop', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(START);
    const views = await Promise.all(sockets.map(async (socket) => roomOf(await socket.next())));

    const targets = new Map(views.map((view) => [view.you, missionOf(view)?.target]));
    let current = views[0]!.you;
    const loop = [];
    for (let step = 0; step < 3; step++) loop.push((current = targets.get(current)!));
    expect(loop.toSorted()).toEqual(views.map((view) => view.you).toSorted());
    for (const view of views) {
      expect(view.phase).toBe('running');
      expect(missionOf(view)?.target).not.toBe(view.you);
      expect(missionOf(view)?.task).toContain('{target}');
    }
  });

  test('never sends a player more than their own mission', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(START);
    await nextViews(sockets);
    sockets[1]!.send(CAUGHT);
    await nextViews(sockets);

    for (const socket of sockets) {
      for (const message of socket.received()) {
        expect(JSON.stringify(message).match(/"target"/g)?.length ?? 0).toBeLessThanOrEqual(1);
      }
    }
  });

  test('restores the mission after reconnecting', async () => {
    const { admissions, sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');
    sockets[0]!.send(START);
    const before = roomOf(await sockets[1]!.next());

    const again = roomOf(await (await connect(admissions[1]!)).next());

    expect(missionOf(again)).toEqual(missionOf(before));
  });

  test.each([
    ['en', tasksEn],
    ['de', tasksDe],
  ])('deals tasks in the language the host picked (%s)', async (language, tasks) => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(startMessage('secret-missions', { language }));
    const views = await nextViews(sockets);

    const texts = tasks.map((task) => task.text);
    for (const view of views) expect(texts).toContain(missionOf(view)?.task);
  });

  test('refuses a language without a task list', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(startMessage('secret-missions', { language: 'xx' }));

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'invalid-message' });
  });

  test('is refused to anyone but the host', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[1]!.send(START);

    expect(await sockets[1]!.next()).toEqual({ type: 'error', reason: 'not-host' });
  });

  test('needs at least 3 players', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben');

    sockets[0]!.send(START);

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'too-few-players' });
  });

  test('is refused while a round is running', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');
    sockets[0]!.send(START);
    await sockets[0]!.next();

    sockets[0]!.send(START);

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'round-running' });
  });

  test('is refused before saying hello', async () => {
    const { code } = await createRoom('Ana');
    const socket = await openSocket(code);

    socket.send(START);

    expect(await socket.next()).toEqual({ type: 'error', reason: 'unknown-token' });
  });

  test('closes the room to new players', async () => {
    const { admissions, sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');
    sockets[0]!.send(START);
    await sockets[0]!.next();

    const response = await post(`/api/rooms/${admissions[0]!.code}/players`, { name: 'Dan' });

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: 'round-running' });
  });

  test('shows no mission in the lobby', async () => {
    const message = await (await connect(await createRoom('Ana'))).next();

    expect(roomOf(message)).toMatchObject({ phase: 'lobby', game: null });
  });
});

describe('being caught', () => {
  test("hands the caught player's mission to their hunter", async () => {
    const { sockets, views } = await runningRound('Ana', 'Ben', 'Cleo');
    const hunter = views.findIndex((view) => missionOf(view)?.target === views[1]!.you);

    sockets[1]!.send(CAUGHT);
    const after = await nextViews(sockets);

    expect(after[1]).toMatchObject({
      phase: 'running',
      game: { view: { mission: null, isOut: true } },
    });
    expect(missionOf(after[hunter]!)).toEqual(missionOf(views[1]!));
  });

  test('leaves the last player standing with no mission', async () => {
    const { sockets } = await runningRound('Ana', 'Ben', 'Cleo');
    sockets[1]!.send(CAUGHT);
    await nextViews(sockets);

    sockets[2]!.send(CAUGHT);
    const after = await nextViews(sockets);

    expect(after[0]).toMatchObject({
      phase: 'running',
      game: { view: { mission: null, isOut: false } },
    });
  });

  test('is refused to a player who is already out', async () => {
    const { sockets } = await runningRound('Ana', 'Ben', 'Cleo');
    sockets[1]!.send(CAUGHT);
    await nextViews(sockets);

    sockets[1]!.send(CAUGHT);

    expect(await sockets[1]!.next()).toEqual({ type: 'error', reason: 'no-mission' });
  });

  test('is refused in the lobby', async () => {
    const { sockets } = await lobbyOf('Ana');

    sockets[0]!.send(CAUGHT);

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'round-not-running' });
  });
});

async function endedRound(...names: string[]) {
  const round = await runningRound(...names);
  round.sockets[0]!.send(END);
  const results = await nextViews(round.sockets);
  return { ...round, results };
}

describe('ending a round', () => {
  test('shows everyone the scores, winners and unfinished missions', async () => {
    const { sockets, views } = await runningRound('Ana', 'Ben', 'Cleo');
    const hunter = views.find((view) => missionOf(view)?.target === views[1]!.you)!;
    sockets[1]!.send(CAUGHT);
    const caught = await nextViews(sockets);

    sockets[0]!.send(END);
    const after = await nextViews(sockets);

    const expectedUnfinished = caught
      .filter((view) => missionOf(view))
      .map((view) => ({ hunter: view.you, ...missionOf(view) }));
    for (const view of after) {
      expect(view).toMatchObject({ phase: 'ended', game: { view: { mission: null } } });
      expect(resultsOf(view)!.winners).toEqual([hunter.you]);
      expect(resultsOf(view)!.scores).toEqual(
        views.map((player) => ({ id: player.you, eliminations: player === hunter ? 1 : 0 })),
      );
      expect(
        resultsOf(view)!.unfinished.toSorted((a, b) => a.hunter.localeCompare(b.hunter)),
      ).toEqual(expectedUnfinished.toSorted((a, b) => a.hunter.localeCompare(b.hunter)));
    }
  });

  test('is refused to anyone but the host', async () => {
    const { sockets } = await runningRound('Ana', 'Ben', 'Cleo');

    sockets[1]!.send(END);

    expect(await sockets[1]!.next()).toEqual({ type: 'error', reason: 'not-host' });
  });

  test('is refused in the lobby', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(END);

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'round-not-running' });
  });

  test('stops players from being caught', async () => {
    const { sockets } = await endedRound('Ana', 'Ben', 'Cleo');

    sockets[1]!.send(CAUGHT);

    expect(await sockets[1]!.next()).toEqual({ type: 'error', reason: 'round-not-running' });
  });

  test('keeps the room closed to new players', async () => {
    const { admissions } = await endedRound('Ana', 'Ben', 'Cleo');

    const response = await post(`/api/rooms/${admissions[0]!.code}/players`, { name: 'Dan' });

    expect(await response.json()).toEqual({ error: 'round-running' });
  });
});

describe('starting a new round', () => {
  test('returns everyone to the lobby with scores reset', async () => {
    const { sockets } = await runningRound('Ana', 'Ben', 'Cleo');
    sockets[1]!.send(CAUGHT);
    await nextViews(sockets);
    sockets[0]!.send(END);
    await nextViews(sockets);

    sockets[0]!.send(NEW_ROUND);
    const lobby = await nextViews(sockets);
    sockets[0]!.send(START);
    await nextViews(sockets);
    sockets[0]!.send(END);
    const results = await nextViews(sockets);

    for (const view of lobby) {
      expect(view).toMatchObject({ phase: 'lobby', game: null });
    }
    expect(resultsOf(results[0]!)!.scores.map((score) => score.eliminations)).toEqual([0, 0, 0]);
    expect(resultsOf(results[0]!)!.winners).toEqual([]);
  });

  test('deals tasks that were not used in the previous round', async () => {
    const names = Array.from({ length: 12 }, (_, i) => `Player ${i + 1}`);
    const { sockets, views } = await endedRound(...names);
    sockets[0]!.send(NEW_ROUND);
    await nextViews(sockets);

    sockets[0]!.send(START);
    const nextRound = await nextViews(sockets);

    const firstTasks = views.map((view) => missionOf(view)?.task);
    for (const view of nextRound) expect(firstTasks).not.toContain(missionOf(view)?.task);
  });

  test('is refused to anyone but the host', async () => {
    const { sockets } = await endedRound('Ana', 'Ben', 'Cleo');

    sockets[1]!.send(NEW_ROUND);

    expect(await sockets[1]!.next()).toEqual({ type: 'error', reason: 'not-host' });
  });

  test('is refused while a round is running', async () => {
    const { sockets } = await runningRound('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(NEW_ROUND);

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'round-not-ended' });
  });
});

function chooseMessage(game: string) {
  return JSON.stringify({ type: 'choose', game });
}

describe('choosing the next game', () => {
  test("shows the host's choice to every player in the lobby", async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(chooseMessage('out-of-place'));
    const views = await nextViews(sockets);

    expect(views.map((view) => view.nextGame)).toEqual([
      'out-of-place',
      'out-of-place',
      'out-of-place',
    ]);
  });

  test('starts with no game chosen', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');
    sockets[1]!.send(LEAVE);

    expect(roomOf(await sockets[0]!.next()).nextGame).toBeNull();
  });

  test('keeps the last game played for the next round', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');
    sockets[0]!.send(START_OUT_OF_PLACE);
    await nextViews(sockets);
    sockets[0]!.send(END);
    await nextViews(sockets);

    sockets[0]!.send(NEW_ROUND);
    const lobby = await nextViews(sockets);

    expect(lobby.map((view) => view.nextGame)).toEqual([
      'out-of-place',
      'out-of-place',
      'out-of-place',
    ]);
  });

  test('is refused to anyone but the host', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[1]!.send(chooseMessage('out-of-place'));

    expect(await sockets[1]!.next()).toEqual({ type: 'error', reason: 'not-host' });
  });

  test('is refused while a round is running', async () => {
    const { sockets } = await runningRound('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(chooseMessage('out-of-place'));

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'round-running' });
  });

  test('refuses a game that does not exist', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(chooseMessage('no-such-game'));

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'invalid-message' });
  });
});

describe('leaving', () => {
  test('in the lobby removes the player from the room', async () => {
    const { admissions, sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[1]!.send(LEAVE);

    expect(await sockets[1]!.next()).toEqual({ type: 'left' });
    expect(playerNames(await sockets[0]!.next())).toEqual(['Ana', 'Cleo']);
    const again = await connect(admissions[1]!);
    expect(await again.next()).toEqual({ type: 'error', reason: 'unknown-token' });
  });

  test("hands the leaver's mission to their hunter", async () => {
    const { sockets, views } = await runningRound('Ana', 'Ben', 'Cleo', 'Dan');
    const hunter = views.findIndex((view) => missionOf(view)?.target === views[1]!.you);

    sockets[1]!.send(LEAVE);
    const after = await nextViews([sockets[0]!, sockets[2]!, sockets[3]!]);

    const hunterAfter = after.find((view) => view.you === views[hunter]!.you)!;
    expect(missionOf(hunterAfter)).toEqual(missionOf(views[1]!));
  });

  test("keeps the leaver's points in the results", async () => {
    const { sockets, views } = await runningRound('Ana', 'Ben', 'Cleo');
    const victim = views.findIndex((view) => view.you === missionOf(views[1]!)?.target);
    sockets[victim]!.send(CAUGHT);
    await nextViews(sockets);

    sockets[1]!.send(LEAVE);
    expect(await sockets[1]!.next()).toEqual({ type: 'left' });
    await nextViews([sockets[0]!, sockets[2]!]);
    sockets[0]!.send(END);
    const results = roomOf(await sockets[0]!.next());

    expect(resultsOf(results)!.scores).toContainEqual({ id: views[1]!.you, eliminations: 1 });
    expect(resultsOf(results)!.winners).toEqual([views[1]!.you]);
    expect(results.players).toContainEqual(expect.objectContaining({ name: 'Ben', hasLeft: true }));
  });

  test('is forgotten when a new round starts', async () => {
    const { sockets } = await runningRound('Ana', 'Ben', 'Cleo');
    sockets[1]!.send(LEAVE);
    await nextViews([sockets[0]!, sockets[2]!]);
    sockets[0]!.send(END);
    await nextViews([sockets[0]!, sockets[2]!]);

    sockets[0]!.send(NEW_ROUND);

    expect(playerNames(await sockets[0]!.next())).toEqual(['Ana', 'Cleo']);
  });

  test('lets a host keep ending and starting rounds without playing', async () => {
    const { sockets } = await runningRound('Ana', 'Ben', 'Cleo', 'Dan');

    sockets[0]!.send(LEAVE);
    const left = await nextViews(sockets);
    sockets[0]!.send(END);
    await nextViews(sockets);
    sockets[0]!.send(NEW_ROUND);
    await nextViews(sockets);
    sockets[0]!.send(START);
    const next = await nextViews(sockets);

    expect(left[0]).toMatchObject({ phase: 'running', game: { view: { mission: null } } });
    expect(left[0]!.players[0]).toMatchObject({ name: 'Ana', isHost: true, hasLeft: true });
    expect(missionOf(next[0]!)).toBeNull();
    for (const view of next.slice(1)) {
      expect(missionOf(view)?.target).toBeDefined();
      expect(missionOf(view)?.target).not.toBe(next[0]!.you);
    }
  });

  test('does not count a host who left towards the minimum', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');
    sockets[0]!.send(LEAVE);
    await nextViews(sockets);

    sockets[0]!.send(START);

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'too-few-players' });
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

const DAY_MS = 24 * 60 * 60 * 1000;

function roomStub(code: string) {
  return env.ROOMS.getByName(code);
}

function scheduledDeletion(code: string) {
  return runInDurableObject(roomStub(code), (_room, state) => state.storage.getAlarm());
}

describe('an inactive room', () => {
  test('is scheduled for deletion a day after it is created', async () => {
    const before = Date.now();
    const { code } = await createRoom('Ana');

    const deletion = await scheduledDeletion(code);

    expect(deletion).toBeGreaterThanOrEqual(before + DAY_MS);
    expect(deletion).toBeLessThanOrEqual(Date.now() + DAY_MS);
  });

  test('gets another day after any activity', async () => {
    const { code } = await createRoom('Ana');
    await runInDurableObject(roomStub(code), (_room, state) =>
      state.storage.setAlarm(Date.now() + 1000),
    );

    const before = Date.now();
    await joinRoom(code, 'Ben');

    expect(await scheduledDeletion(code)).toBeGreaterThanOrEqual(before + DAY_MS);
  });

  test('is deleted when its time is up, so its code is unknown', async () => {
    const host = await createRoom('Ana');

    expect(await runDurableObjectAlarm(roomStub(host.code))).toBe(true);

    const response = await post(`/api/rooms/${host.code}/players`, { name: 'Ben' });
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'unknown-room' });
    expect(await (await connect(host)).next()).toEqual({ type: 'error', reason: 'unknown-room' });
  });
});

interface StubView {
  label: string;
  plays: number;
  bumps: number;
  secret: string;
}

interface StubState {
  label: string;
  plays: number;
  bumps: number;
  secrets: Record<string, string>;
}

// A game with nothing in common with Pass the Salt, so the room cannot be leaning on it.
const stubGame = defineGame({
  id: 'stub' as GameId,
  options: z.object({ label: z.string() }),
  actions: z.object({ type: z.literal('bump') }),
  start(players: string[], { label }: { label: string }, memory: { plays: number } | undefined) {
    const plays = (memory?.plays ?? 0) + 1;
    const secrets = Object.fromEntries(players.map((id) => [id, `secret-of-${id}`]));
    return { state: { label, plays, bumps: 0, secrets } satisfies StubState, memory: { plays } };
  },
  viewFor(state: StubState, playerId: string): StubView {
    return {
      label: state.label,
      plays: state.plays,
      bumps: state.bumps,
      secret: state.secrets[playerId]!,
    };
  },
  act(state: StubState) {
    return { state: { ...state, bumps: state.bumps + 1 } };
  },
  leave: (state: StubState) => state,
});

const START_STUB = startMessage('stub', { label: 'first' });
const BUMP = JSON.stringify({ type: 'action', action: { type: 'bump' } });

function asJsonText(text: string) {
  return JSON.stringify(text).slice(1, -1);
}

function stubViewOf(view: RoomView) {
  return view.game?.view as unknown as StubView;
}

async function playRound(sockets: Awaited<ReturnType<typeof lobbyOf>>['sockets'], start: string) {
  sockets[0]!.send(start);
  const started = await nextViews(sockets);
  sockets[0]!.send(END);
  await nextViews(sockets);
  sockets[0]!.send(NEW_ROUND);
  await nextViews(sockets);
  return started;
}

describe('a room running any game', () => {
  beforeEach(() => {
    games['stub'] = stubGame;
  });
  afterEach(() => {
    delete games['stub'];
  });

  test('runs a game it has never heard of from start to a new round', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(START_STUB);
    const started = await nextViews(sockets);
    sockets[1]!.send(BUMP);
    const bumped = await nextViews(sockets);
    sockets[0]!.send(END);
    const ended = await nextViews(sockets);
    sockets[0]!.send(NEW_ROUND);
    const lobby = await nextViews(sockets);

    expect(started.map((view) => view.phase)).toEqual(['running', 'running', 'running']);
    expect(stubViewOf(started[0]!)).toMatchObject({ label: 'first', plays: 1, bumps: 0 });
    expect(bumped.map((view) => stubViewOf(view).bumps)).toEqual([1, 1, 1]);
    expect(ended.map((view) => view.phase)).toEqual(['ended', 'ended', 'ended']);
    expect(lobby.map((view) => view.game)).toEqual([null, null, null]);
  });

  test('refuses options that do not fit the chosen game', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(startMessage('stub', { label: 5 }));

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'invalid-message' });
  });

  test('refuses a game that does not exist', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(startMessage('no-such-game', {}));

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'invalid-message' });
  });

  test('refuses an action that does not fit the running game', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');
    sockets[0]!.send(START_STUB);
    await nextViews(sockets);

    sockets[1]!.send(CAUGHT);

    expect(await sockets[1]!.next()).toEqual({ type: 'error', reason: 'invalid-message' });
  });

  test('keeps a separate memory for each game', async () => {
    const names = Array.from({ length: 12 }, (_, i) => `Player ${i + 1}`);
    const { sockets } = await lobbyOf(...names);

    const firstMissions = await playRound(sockets, START);
    await playRound(sockets, START_STUB);
    const secondStub = await playRound(sockets, START_STUB);
    const secondMissions = await playRound(sockets, START);

    expect(stubViewOf(secondStub[0]!).plays).toBe(2);
    const firstTasks = firstMissions.map((view) => missionOf(view)?.task);
    for (const view of secondMissions) expect(firstTasks).not.toContain(missionOf(view)?.task);
  });
});

describe('what each game deals', () => {
  beforeEach(() => {
    games['stub'] = stubGame;
  });
  afterEach(() => {
    delete games['stub'];
  });

  test.each([
    ['secret-missions', START, (view: RoomView) => [missionOf(view)!.task]],
    ['stub', START_STUB, (view: RoomView) => [`secret-of-${view.you}`]],
  ])(
    '%s: a player never receives what another player was dealt',
    async (_game, start, secretsOf) => {
      const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

      sockets[0]!.send(start);
      const views = await nextViews(sockets);

      views.forEach((view, owner) => {
        for (const secret of secretsOf(view).map(asJsonText)) {
          views.forEach((other, index) => {
            const message = JSON.stringify(other);
            if (index === owner) expect(message).toContain(secret);
            else expect(message).not.toContain(secret);
          });
        }
      });
    },
  );
});

function outOfPlaceViewOf(view: RoomView) {
  if (view.game?.id !== 'out-of-place')
    throw new Error(`Expected Out of Place, got ${view.game?.id}`);
  return view.game.view;
}

function placeOf(view: RoomView) {
  const { card } = outOfPlaceViewOf(view);
  return card.isSpy ? undefined : card.place;
}

const MINUTE_MS = 60 * 1000;
const START_OUT_OF_PLACE = startMessage('out-of-place', {
  language: 'en',
  spyCount: 1,
  minutes: 8,
});

describe('Out of Place', () => {
  test('deals one place to everyone but the spies, in the language the host picked', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo', 'Dan', 'Eva', 'Finn');

    sockets[0]!.send(startMessage('out-of-place', { language: 'de', spyCount: 2, minutes: 8 }));
    const views = await nextViews(sockets);

    const places = views.map(placeOf);
    const dealt = places.filter((place) => place !== undefined);
    expect(places.filter((place) => place === undefined)).toHaveLength(2);
    expect(new Set(dealt).size).toBe(1);
    expect(placesDe.map((place) => place.name)).toContain(dealt[0]);
    for (const view of views) {
      expect(view.phase).toBe('running');
      expect(outOfPlaceViewOf(view).spyCount).toBe(2);
    }
  });

  test('ends the timer after the minutes the host picked', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');
    const before = Date.now();

    sockets[0]!.send(startMessage('out-of-place', { language: 'en', spyCount: 1, minutes: 6 }));
    const views = await nextViews(sockets);

    const { endsAt } = outOfPlaceViewOf(views[0]!);
    expect(endsAt).toBeGreaterThanOrEqual(before + 6 * MINUTE_MS);
    expect(endsAt).toBeLessThanOrEqual(Date.now() + 6 * MINUTE_MS);
    for (const view of views) expect(outOfPlaceViewOf(view).endsAt).toBe(endsAt);
  });

  test('refuses more spies than the group allows', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo', 'Dan', 'Eva');

    sockets[0]!.send(startMessage('out-of-place', { language: 'en', spyCount: 2, minutes: 8 }));

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'too-many-spies' });
  });

  test.each([
    ['no spy', { spyCount: 0, minutes: 8 }],
    ['a timer under 6 minutes', { spyCount: 1, minutes: 5 }],
    ['a timer over 10 minutes', { spyCount: 1, minutes: 11 }],
    ['a timer in part-minutes', { spyCount: 1, minutes: 7.5 }],
  ])('refuses %s', async (_case, options) => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');

    sockets[0]!.send(startMessage('out-of-place', { language: 'en', ...options }));

    expect(await sockets[0]!.next()).toEqual({ type: 'error', reason: 'invalid-message' });
  });

  test('never tells a spy the place, and nobody who the spies are until the end', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo', 'Dan', 'Eva', 'Finn');

    sockets[0]!.send(startMessage('out-of-place', { language: 'en', spyCount: 2, minutes: 8 }));
    const views = await nextViews(sockets);

    views.forEach((view, index) => {
      const messages = sockets[index]!.received().map((message) => JSON.stringify(message));
      messages.push(JSON.stringify(view));
      for (const message of messages) {
        if (placeOf(view) === undefined) expect(message).not.toContain('"place"');
        expect(message).not.toContain('"spies"');
      }
    });
  });

  test('reveals the place and the spies to everyone when the round ends', async () => {
    const { sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');
    sockets[0]!.send(START_OUT_OF_PLACE);
    const running = await nextViews(sockets);

    sockets[0]!.send(END);
    const ended = await nextViews(sockets);

    const place = running.map(placeOf).find((name) => name !== undefined);
    const spies = running.filter((view) => placeOf(view) === undefined).map((view) => view.you);
    for (const view of ended) {
      expect(view.phase).toBe('ended');
      expect(outOfPlaceViewOf(view).reveal).toEqual({ place, spies });
    }
  });

  test('restores the same card and end time after reconnecting', async () => {
    const { admissions, sockets } = await lobbyOf('Ana', 'Ben', 'Cleo');
    sockets[0]!.send(START_OUT_OF_PLACE);
    const before = roomOf(await sockets[1]!.next());

    const again = roomOf(await (await connect(admissions[1]!)).next());

    expect(outOfPlaceViewOf(again)).toEqual(outOfPlaceViewOf(before));
  });

  test('does not repeat a place, and keeps its memory apart from Pass the Salt', async () => {
    const names = Array.from({ length: 12 }, (_, i) => `Player ${i + 1}`);
    const { sockets } = await lobbyOf(...names);

    const firstMissions = await playRound(sockets, START);
    const placesPlayed = [];
    for (let round = 0; round < placesEn.length; round++) {
      const views = await playRound(sockets, START_OUT_OF_PLACE);
      placesPlayed.push(views.map(placeOf).find((name) => name !== undefined));
    }
    const secondMissions = await playRound(sockets, START);

    expect(new Set(placesPlayed).size).toBe(placesEn.length);
    const firstTasks = firstMissions.map((view) => missionOf(view)?.task);
    for (const view of secondMissions) expect(firstTasks).not.toContain(missionOf(view)?.task);
  });
});

describe('a room stored by an older version', () => {
  async function storedWithOldShape() {
    const host = await createRoom('Ana');
    await runInDurableObject(roomStub(host.code), (_room, state) => {
      const stored = state.storage.kv.get<object>('room');
      state.storage.kv.put('room', {
        ...stored,
        round: { missions: {}, scores: {}, out: [] },
        usedTaskIds: { en: [] },
      });
    });
    return host;
  }

  test('is unknown to anyone joining', async () => {
    const host = await storedWithOldShape();

    const response = await post(`/api/rooms/${host.code}/players`, { name: 'Ben' });

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'unknown-room' });
  });

  test('is unknown to a player reconnecting', async () => {
    const host = await storedWithOldShape();

    expect(await (await connect(host)).next()).toEqual({ type: 'error', reason: 'unknown-room' });
  });
});
