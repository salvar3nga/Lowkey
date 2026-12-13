// I and O are left out because they read like 1 and 0.
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

export function generateRoomCode() {
  const randomBytes = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(randomBytes, (byte) => LETTERS[byte % LETTERS.length]).join('');
}
