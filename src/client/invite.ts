import { ROOM_CODE_LENGTH } from '../shared/protocol';

const CODE_PARAMETER = 'room';

export function toRoomCode(input: string) {
  return input
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, ROOM_CODE_LENGTH);
}

export function inviteUrl(origin: string, code: string) {
  return `${origin}/?${CODE_PARAMETER}=${code}`;
}

export function codeFromSearch(search: string) {
  return toRoomCode(new URLSearchParams(search).get(CODE_PARAMETER) ?? '');
}
