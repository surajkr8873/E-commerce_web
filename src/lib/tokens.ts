import { randomBytes } from 'node:crypto';

/** Server-only: cryptographically secure random token for sessions and email links. */
export function generateToken(bytes = 32) {
  return randomBytes(bytes).toString('hex');
}
