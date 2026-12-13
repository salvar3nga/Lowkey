import { enterRoomRequest, type ErrorReason } from '../shared/protocol';
import { generateRoomCode } from './room-code';

export { Room } from './room';

const PLAYERS_PATH = /^\/api\/rooms\/([a-z]{4})\/players$/i;
const SOCKET_PATH = /^\/api\/rooms\/([a-z]{4})\/socket$/i;
const CODE_ATTEMPTS = 5;

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const roomFor = (code: string) => env.ROOMS.getByName(code.toUpperCase());

    if (pathname === '/api/health') return new Response('ok');

    const socketCode = SOCKET_PATH.exec(pathname)?.[1];
    if (socketCode && request.headers.get('Upgrade') === 'websocket') {
      return roomFor(socketCode).fetch(request);
    }

    if (request.method !== 'POST') return new Response('Not found', { status: 404 });

    const joinCode = PLAYERS_PATH.exec(pathname)?.[1];
    if (!joinCode && pathname !== '/api/rooms') return new Response('Not found', { status: 404 });

    const body = enterRoomRequest.safeParse(await request.json().catch(() => null));
    if (!body.success) return refusal('invalid-name');
    const { name } = body.data;

    if (joinCode) {
      const result = await roomFor(joinCode).join(name);
      return 'error' in result ? refusal(result.error) : Response.json(result, { status: 201 });
    }

    for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt++) {
      const code = generateRoomCode();
      const admission = await roomFor(code).create(code, name);
      if (admission) return Response.json(admission, { status: 201 });
    }
    return new Response('No free room code', { status: 503 });
  },
} satisfies ExportedHandler<Env>;

function refusal(error: ErrorReason) {
  const statuses: Partial<Record<ErrorReason, number>> = {
    'invalid-name': 400,
    'unknown-room': 404,
  };
  return Response.json({ error }, { status: statuses[error] ?? 409 });
}
