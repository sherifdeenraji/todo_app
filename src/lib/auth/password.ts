import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export const SCRYPT_PARAMS = {
  N: 32768,
  r: 8,
  p: 1,
  keyLength: 64,
  maxmem: 64 * 1024 * 1024,
} as const;

function deriveKey(
  password: string,
  salt: Buffer,
  keyLength: number,
  options: { N: number; r: number; p: number; maxmem: number },
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(derivedKey);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = await deriveKey(
    password,
    salt,
    SCRYPT_PARAMS.keyLength,
    SCRYPT_PARAMS,
  );

  return [
    "scrypt",
    SCRYPT_PARAMS.N,
    SCRYPT_PARAMS.r,
    SCRYPT_PARAMS.p,
    salt.toString("base64url"),
    derivedKey.toString("base64url"),
  ].join("$");
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  try {
    const parts = storedHash.split("$");
    if (parts.length !== 6 || parts[0] !== "scrypt") {
      return false;
    }

    const N = Number(parts[1]);
    const r = Number(parts[2]);
    const p = Number(parts[3]);

    if (
      !Number.isInteger(N) ||
      !Number.isInteger(r) ||
      !Number.isInteger(p) ||
      N < 16384 ||
      N > 1048576 ||
      r < 1 ||
      r > 32 ||
      p < 1 ||
      p > 16
    ) {
      return false;
    }

    const salt = Buffer.from(parts[4], "base64url");
    const expected = Buffer.from(parts[5], "base64url");

    if (salt.length < 16 || expected.length < 32 || expected.length > 128) {
      return false;
    }

    const maxmem = Math.max(
      SCRYPT_PARAMS.maxmem,
      256 * N * r,
    );

    const derivedKey = await deriveKey(password, salt, expected.length, {
      N,
      r,
      p,
      maxmem,
    });

    return timingSafeEqual(derivedKey, expected);
  } catch {
    return false;
  }
}

/**
 * A real scrypt hash used only to keep failed login timing roughly constant
 * when the supplied email does not exist. The password is not secret.
 */
export const DUMMY_PASSWORD_HASH =
  "scrypt$32768$8$1$jLPC6qp_mBJBUUa08tL8hw$i_teSNd-B70ANK1fdr70Uddxpi6T0tgFUJ_EkeAZKFZ0j8PDt3nE4p0kNZ5lBPEVcetY851PeJhHela_JGZF8Q";
