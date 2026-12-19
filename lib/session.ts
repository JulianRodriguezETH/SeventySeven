import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { sessionSecret } from "./server-config";

const COOKIE = "s77_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 días

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export async function createSession(wallet: string) {
  const payload = Buffer.from(
    JSON.stringify({ w: wallet, exp: Date.now() + MAX_AGE * 1000 })
  ).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** Devuelve la wallet de la sesión, o null. */
export async function getSessionWallet(): Promise<string | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, mac] = raw.split(".");
  if (!payload || !mac) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { w, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof w !== "string" || typeof exp !== "number" || exp < Date.now()) return null;
    return w;
  } catch {
    return null;
  }
}

export function loginMessage(wallet: string, nonce: string): string {
  return [
    "SeventySeven: inicia sesión con tu wallet.",
    "Esto no envía ninguna transacción ni cuesta SOL.",
    "",
    `Wallet: ${wallet}`,
    `Nonce: ${nonce}`,
  ].join("\n");
}
