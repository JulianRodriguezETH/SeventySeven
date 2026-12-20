import { NextResponse } from "next/server";
import nacl from "tweetnacl";
import bs58 from "bs58";
import { db, keys } from "@/lib/db";
import { err, parseWallet } from "@/lib/http";
import { createSession, loginMessage } from "@/lib/session";

export async function POST(req: Request) {
  const { wallet, signature } = await req.json().catch(() => ({}));
  const pk = parseWallet(wallet);
  if (!pk || typeof signature !== "string") return err(400, "Missing data.");

  const w = pk.toBase58();
  const nonce = await db().get<string>(keys.nonce(w));
  if (!nonce) return err(401, "Sign-in expired. Please try again.");
  await db().del(keys.nonce(w)); // un solo uso

  let sig: Uint8Array;
  try {
    sig = bs58.decode(signature);
  } catch {
    return err(400, "Invalid signature.");
  }
  const msg = new TextEncoder().encode(loginMessage(w, nonce));
  if (!nacl.sign.detached.verify(msg, sig, pk.toBytes())) return err(401, "Signature does not match.");

  await createSession(w);
  return NextResponse.json({ wallet: w });
}
