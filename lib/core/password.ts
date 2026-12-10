import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const options = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, options, (error, key) => error ? reject(error) : resolve(key));
  });
}

export async function hashPassword(password: string) {
  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 1024) {
    throw new RangeError("Password minimal 12 karakter dan maksimal 1024 byte.");
  }
  const salt = randomBytes(16).toString("hex");
  const hash = await derive(password, salt);
  return `scrypt$32768$8$1$${salt}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, encoded: string) {
  if (Buffer.byteLength(password, "utf8") > 1024) return false;
  const match = /^scrypt\$32768\$8\$1\$([a-f0-9]{32})\$([a-f0-9]{128})$/.exec(encoded);
  if (!match) return false;
  const actual = await derive(password, match[1]);
  return timingSafeEqual(actual, Buffer.from(match[2], "hex"));
}
