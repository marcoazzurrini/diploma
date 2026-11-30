/**
 * Password hashing with PBKDF2 from the Web Crypto API. Better Auth's default
 * (scrypt in JavaScript) can exceed the CPU time a Cloudflare Worker allows;
 * the native PBKDF2 does not.
 */

/** The highest iteration count Cloudflare Workers accept for PBKDF2. */
const ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BITS = 256;

const toHex = (bytes: Uint8Array): string =>
  [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

const fromHex = (hex: string): Uint8Array<ArrayBuffer> => {
  const bytes = new Uint8Array(hex.length / 2);

  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }

  return bytes;
};

const derive = async (
  password: string,
  salt: Uint8Array<ArrayBuffer>
): Promise<Uint8Array> => {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password.normalize("NFKC")),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await crypto.subtle.deriveBits(
    { hash: "SHA-256", iterations: ITERATIONS, name: "PBKDF2", salt },
    key,
    HASH_BITS
  );

  return new Uint8Array(bits);
};

/** Compares in time that does not depend on where two strings first differ. */
const sameText = (first: string, second: string): boolean => {
  if (first.length !== second.length) {
    return false;
  }

  let difference = 0;

  for (let index = 0; index < first.length; index += 1) {
    difference += Math.abs(
      (first.codePointAt(index) ?? 0) - (second.codePointAt(index) ?? 0)
    );
  }

  return difference === 0;
};

/** Returns `salt:hash`, both as hex. A new random salt is used for every password. */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));

  return `${toHex(salt)}:${toHex(await derive(password, salt))}`;
};

export const verifyPassword = async (input: {
  readonly hash: string;
  readonly password: string;
}): Promise<boolean> => {
  const [salt, expected] = input.hash.split(":");

  if (salt === undefined || expected === undefined) {
    return false;
  }

  return sameText(toHex(await derive(input.password, fromHex(salt))), expected);
};
