import type { GameId, TaskLanguage } from '../../shared/protocol';
import type { EnterFailure } from '../useRoom';

const errors: Record<EnterFailure, string> = {
  'invalid-name': 'Enter a name of 1 to 20 characters.',
  'name-taken': 'Someone in this room already uses that name.',
  'room-full': 'This room is full.',
  'round-running': 'A round is already running. Wait for the next one.',
  'not-host': 'Only the host can do that.',
  'too-few-players': 'A round needs at least 3 players.',
  'no-mission': 'You have no mission right now.',
  'too-many-spies': 'This group is too small for that many spies.',
  'round-not-running': 'No round is running.',
  'round-not-ended': 'The round has not ended yet.',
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
  invitedTo: (code: string) => `You're joining room ${code}.`,
  otherRoom: 'Use a different room',
  menuLanguage: 'Language',
  connecting: 'Connecting…',
  reconnecting: 'Connection lost. Reconnecting…',
  roomTitle: (code: string) => `Room ${code}`,
  inviteToggle: 'Invite link and QR code',
  invite: 'Invite others with this link:',
  inviteQr: 'QR code of the invite link',
  playersTitle: 'Players',
  playingCount: (count: number) => `${count} playing`,
  you: 'you',
  host: 'host',
  chooseGame: 'Choose a game',
  games: {
    'secret-missions': {
      name: 'Pass the Salt',
      blurb:
        'Everyone gets a secret target and a small task. Pull it off and take over their mission.',
      meta: 'Plays quietly all evening',
      rules: [
        'Your mat shows a target at the table and a small task, like getting them to pass you the salt.',
        "Get them to do it without giving yourself away, then quietly tell them they've been got.",
        'They tap “I’ve been got” and their mission becomes yours.',
        'When the host ends the round, whoever caught the most people wins.',
      ],
      leaveWarning:
        'Your hunter takes over your mission and you are removed from the room. This cannot be undone.',
      endWarning:
        'Every phone shows the results and the unfinished missions. This cannot be undone.',
    },
    'out-of-place': {
      name: 'Out of Place',
      blurb:
        "Everyone knows the secret place except the spy. Question each other and work out who doesn't belong.",
      meta: '6 to 10 minutes, everyone talks',
      rules: [
        'Every mat shows the same secret place, except a spy’s, which says “Spy”.',
        'Take turns asking each other questions about the place. Answer so the others can tell you know it, without giving it away.',
        'The spies win if one of them names the place. Everyone else wins by catching every spy.',
        'When the table agrees the round is over, the host ends it and every phone shows the place and the spies.',
      ],
      leaveWarning:
        'You are removed from the room and the round carries on without you. This cannot be undone.',
      endWarning: 'Every phone shows the place and the spies. This cannot be undone.',
    },
  } satisfies Record<
    GameId,
    {
      name: string;
      blurb: string;
      meta: string;
      rules: string[];
      leaveWarning: string;
      endWarning: string;
    }
  >,
  nextGame: 'Next game',
  howToPlay: 'How to play',
  start: 'Start round',
  languageNames: { en: 'English', de: 'Deutsch' } satisfies Record<TaskLanguage, string>,
  waitingForPlayers: (minimum: number) => `Waiting for at least ${minimum} players.`,
  waitingForHost: 'Waiting for the host to start the round.',
  cancel: 'Cancel',
  endRound: 'End round',
  endQuestion: 'End the round?',
  endConfirm: 'Yes, end it',
  newRound: 'New round',
  waitingForNewRound: 'Waiting for the host to start a new round.',
  leave: "I'm leaving",
  leaveQuestion: 'Leave the game?',
  leaveWarning: 'You are removed from the room. This cannot be undone.',
  leaveWarningHost:
    'You stop playing for good but stay host, so you can still end rounds and start new ones. This cannot be undone.',
  leaveConfirm: 'Yes, leave',
  notPlaying: 'You are not playing. As host you can still end the round.',
  notPlayingLabel: 'not playing',
  leftLabel: 'left',
  secretMissions: {
    taskLanguage: 'Task language',
    missionTitle: 'Your mission',
    flipHint: 'Tap the mat to read your mission. It turns back over by itself.',
    caught: "I've been got",
    caughtQuestion: 'Did your hunter get you?',
    caughtWarning: 'You will be out for the rest of the round. This cannot be undone.',
    caughtConfirm: "Yes, I'm out",
    out: 'You are out for this round. Wait for the host to end it.',
    lastStanding: 'You are the last one standing! Wait for the host to end the round.',
    resultsTitle: 'Results',
    winners: (names: string[]) =>
      `${names.length > 1 ? 'Winners' : 'Winner'}: ${new Intl.ListFormat('en').format(names)}`,
    noWinner: 'Nobody caught anyone this round.',
    scoresTitle: 'Eliminations',
    unfinishedTitle: 'Unfinished missions',
    noUnfinished: 'Every mission was completed.',
    wasAfter: (hunter: string, target: string) => `${hunter} was after ${target}:`,
  },
  outOfPlace: {
    placeLanguage: 'Place language',
    spies: 'Spies',
    spyLimit: 'More spies need more players, so the table still has a fair chance.',
    oneSpy: '1 spy. Bigger groups can choose more.',
    timer: 'Timer',
    minutes: (count: number) => `${count} minutes`,
    placeTitle: 'Your place',
    flipHint: 'Tap the mat to look. It turns back over by itself.',
    spy: 'Spy',
    spyGoal: "You don't know the place. Blend in and work out which one it is.",
    timeLeft: (time: string) => `${time} left`,
    timeUp: "Time's up",
    placesTitle: 'Places',
    crossOffHint: 'Tap a place to cross it off. Only you see this.',
    spyCount: (count: number) =>
      count === 1 ? '1 spy at the table' : `${count} spies at the table`,
    placeWas: 'The place was',
    spyRole: 'spy',
  },
  errors,
};
