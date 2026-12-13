import type { EnterFailure } from '../useRoom';

const errors: Record<EnterFailure, string> = {
  'invalid-name': 'Enter a name of 1 to 20 characters.',
  'name-taken': 'Someone in this room already uses that name.',
  'room-full': 'This room is full.',
  'unknown-room': 'There is no room with that code.',
  'unknown-token': 'This room does not recognise you.',
  'invalid-message': 'Something went wrong. Reload the page.',
  unreachable: 'Could not reach the server. Try again.',
};

export const en = {
  appName: 'Lowkey',
  nameLabel: 'Your name',
  codeLabel: 'Room code',
  join: 'Join room',
  create: 'Create a new room',
  connecting: 'Connecting…',
  reconnecting: 'Connection lost. Reconnecting…',
  roomTitle: (code: string) => `Room ${code}`,
  invite: 'Invite others with this link:',
  playersTitle: (count: number) => `Players (${count})`,
  you: 'you',
  host: 'host',
  errors,
};
