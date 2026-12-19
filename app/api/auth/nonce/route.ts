import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { db, keys } from "@/lib/db";
import { err, parseWallet } from "@/lib/http";
import { loginMessage } from "@/lib/session";

export async function POST(req: Request) {
  const { wallet } = await req.json().catch(() => ({}));
  const pk = parseWallet(wallet);
  if (!pk) return err(400, "Wallet inválida.");
  const nonce = randomBytes(16).toString("hex");
  await db().set(keys.nonce(pk.toBase58()), nonce, 300);
  return NextResponse.json({ message: loginMessage(pk.toBase58(), nonce) });
}
