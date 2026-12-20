import { NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { db, keys, hasPurchased, type PendingOrder } from "@/lib/db";
import { err } from "@/lib/http";
import { getSessionWallet } from "@/lib/session";
import { buildPaymentTx, solToLamports } from "@/lib/solana";
import { getSolUsd, usdToSol } from "@/lib/sol-price";
import { getTunnel, isFree } from "@/data/tunnels";

// Creates an order for a tunnel and returns the transaction to sign.
export async function POST(req: Request) {
  const wallet = await getSessionWallet();
  if (!wallet) return err(401, "Sign in with your wallet first.");

  const { slug } = await req.json().catch(() => ({}));
  const tunnel = typeof slug === "string" ? getTunnel(slug) : undefined;
  if (!tunnel) return err(404, "That tunnel does not exist.");
  if (isFree(tunnel)) return err(400, "This tunnel is free, no payment needed.");
  if (tunnel.status !== "disponible") return err(400, "This tunnel is not on sale yet.");
  if (await hasPurchased(wallet, tunnel.slug)) return err(409, "You already own this tunnel.");

  // The price ALWAYS comes from the server, never from the browser.
  // Se fija en USD y se convierte a SOL al cambio de este momento.
  let solUsd: number;
  try {
    solUsd = await getSolUsd();
  } catch {
    return err(503, "Could not get the SOL price. Try again in a minute.");
  }
  const priceSol = usdToSol(tunnel.priceUsd, solUsd);
  const lamports = solToLamports(priceSol);
  const { transaction, reference } = await buildPaymentTx(new PublicKey(wallet), lamports);

  const order: PendingOrder = { reference, wallet, slug: tunnel.slug, lamports, createdAt: Date.now() };
  await db().set(keys.order(reference), order, 60 * 60 * 24);

  return NextResponse.json({ transaction, reference, priceSol, priceUsd: tunnel.priceUsd, solUsd });
}
