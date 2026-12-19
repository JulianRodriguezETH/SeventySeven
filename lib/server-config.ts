import "server-only";
import { PublicKey } from "@solana/web3.js";

const DEFAULT_SELLER = "2XtGLSNcWZVYx19HdUWKHN7fYVr9EacShpcF2qKfiomQ";

export const SELLER = new PublicKey(process.env.SELLER_WALLET || DEFAULT_SELLER);

export function sessionSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET falta o es muy corto (mínimo 32 caracteres).");
  }
  return "dev-only-secret-no-usar-en-produccion-77777777";
}
