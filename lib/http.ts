import "server-only";
import { NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";

export function err(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export function parseWallet(v: unknown): PublicKey | null {
  if (typeof v !== "string") return null;
  try {
    return new PublicKey(v);
  } catch {
    return null;
  }
}
