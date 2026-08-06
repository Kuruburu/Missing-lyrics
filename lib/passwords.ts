import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

/**
 * Password hashing for the email/password sign-in path.
 *
 * scrypt from `node:crypto` rather than bcrypt/argon2 so there is no native
 * dependency to build — it is memory-hard and in the standard library, which is
 * the right trade for this app. `N` is raised above Node's 16384 default;
 * scrypt needs roughly `128 * N * r` bytes, so `maxmem` has to be raised with
 * it or the call throws instead of running slower.
 */

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: string,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number }
) => Promise<Buffer>;

const PARAMS = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const KEY_LENGTH = 64;
const SALT_BYTES = 16;

/**
 * Two visually identical passwords can be different byte sequences — an accented
 * character typed as one code point or as letter-plus-combining-mark. Normalising
 * both on the way in and the way out means the one the user sees is the one that
 * has to match, whichever keyboard produced it.
 */
function encode(password: string) {
  return password.normalize("NFKC");
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES).toString("hex");
  const key = await scryptAsync(encode(password), salt, KEY_LENGTH, PARAMS);

  return `scrypt:${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, keyHex] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !keyHex) return false;

  const expected = Buffer.from(keyHex, "hex");
  const actual = await scryptAsync(encode(password), salt, expected.length, PARAMS);

  // Lengths are equal for anything this module wrote; the guard is for a stored
  // value that was truncated, since timingSafeEqual throws on a length mismatch.
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/**
 * Burns the same work as a real verify, for the case where there is no account
 * to check against.
 *
 * Returning early on "no such user" makes the sign-in endpoint answer
 * measurably faster for unregistered addresses than for registered ones, which
 * turns it into a way to test whether an email has an account here.
 */
export async function fakeVerifyPassword(password: string): Promise<void> {
  await scryptAsync(encode(password), "0".repeat(SALT_BYTES * 2), KEY_LENGTH, PARAMS);
}
