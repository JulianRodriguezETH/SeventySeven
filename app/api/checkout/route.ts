import { NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { db, keys, hasPurchased, type PendingOrder } from "@/lib/db";
import { err } from "@/lib/http";
import { getSessionWallet } from "@/lib/session";
import { buildPaymentTx, solToLamports } from "@/lib/solana";
import { getSolUsd, usdToSol } from "@/lib/sol-price";
import { getTunnel, isFree } from "@/data/tunnels";

// Crea un pedido para un túnel y devuelve la transacción para firmar.
export async function POST(req: Request) {
  const wallet = await getSessionWallet();
  if (!wallet) return err(401, "Inicia sesión con tu wallet primero.");

  const { slug } = await req.json().catch(() => ({}));
  const tunnel = typeof slug === "string" ? getTunnel(slug) : undefined;
  if (!tunnel) return err(404, "Ese túnel no existe.");
  if (isFree(tunnel)) return err(400, "Este túnel es gratis, no hace falta pagar.");
  if (tunnel.status !== "disponible") return err(400, "Este túnel todavía no está a la venta.");
  if (await hasPurchased(wallet, tunnel.slug)) return err(409, "Ya tienes este túnel.");

  // El precio SIEMPRE sale del servidor, nunca del navegador.
  // Se fija en USD y se convierte a SOL al cambio de este momento.
  let solUsd: number;
  try {
    solUsd = await getSolUsd();
  } catch {
    return err(503, "No pudimos obtener el precio de SOL. Inténtalo en un minuto.");
  }
  const priceSol = usdToSol(tunnel.priceUsd, solUsd);
  const lamports = solToLamports(priceSol);
  const { transaction, reference } = await buildPaymentTx(new PublicKey(wallet), lamports);

  const order: PendingOrder = { reference, wallet, slug: tunnel.slug, lamports, createdAt: Date.now() };
  await db().set(keys.order(reference), order, 60 * 60 * 24);

  return NextResponse.json({ transaction, reference, priceSol, priceUsd: tunnel.priceUsd, solUsd });
}
