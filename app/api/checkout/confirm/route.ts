import { NextResponse } from "next/server";
import { db, keys, type PendingOrder, type Purchase } from "@/lib/db";
import { err } from "@/lib/http";
import { getSessionWallet } from "@/lib/session";
import { verifyPayment } from "@/lib/solana";

// El navegador llama aquí después de enviar el pago. El servidor revisa la
// blockchain y solo entonces registra la compra. Puede responder 202 (aún no
// confirmado): el navegador reintenta.
export async function POST(req: Request) {
  const wallet = await getSessionWallet();
  if (!wallet) return err(401, "Inicia sesión con tu wallet primero.");

  const { reference } = await req.json().catch(() => ({}));
  if (typeof reference !== "string") return err(400, "Falta la referencia del pedido.");

  const order = await db().get<PendingOrder>(keys.order(reference));
  if (!order || order.wallet !== wallet) return err(404, "Pedido no encontrado.");

  const result = await verifyPayment({ reference, buyer: wallet, lamports: order.lamports });
  if (!result.ok) {
    if (result.pending) return NextResponse.json({ status: "pending" }, { status: 202 });
    return err(402, result.reason);
  }

  // Una firma solo puede pagar un pedido.
  const first = await db().setIfAbsent(keys.sig(result.signature), reference);
  if (!first && (await db().get<string>(keys.sig(result.signature))) !== reference) {
    return err(409, "Ese pago ya se usó para otro pedido.");
  }

  const purchase: Purchase = {
    wallet,
    slug: order.slug,
    signature: result.signature,
    lamports: order.lamports,
    at: Date.now(),
  };
  await db().set(keys.purchase(wallet, order.slug), purchase);
  return NextResponse.json({ status: "paid", signature: result.signature, slug: order.slug });
}
