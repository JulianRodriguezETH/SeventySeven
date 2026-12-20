import "server-only";
import { PublicKey } from "@solana/web3.js";

const DEFAULT_SELLER = "EuS5GswCSoWdPJLtfynQiwnWLC3YEa3wE3pEtyf9cLH9";

export const SELLER = new PublicKey(process.env.SELLER_WALLET || DEFAULT_SELLER);

export function sessionSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET is missing or too short (minimum 32 characters).");
  }
  return "dev-only-secret-no-usar-en-produccion-77777777";
}
