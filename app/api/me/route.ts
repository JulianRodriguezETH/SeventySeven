import { NextResponse } from "next/server";
import { getSessionWallet } from "@/lib/session";
import { hasPurchased } from "@/lib/db";
import { tunnels, isFree } from "@/data/tunnels";

export async function GET() {
  const wallet = await getSessionWallet();
  if (!wallet) return NextResponse.json({ wallet: null, owned: [] });
  const paid = tunnels.filter((t) => !isFree(t));
  const flags = await Promise.all(paid.map((t) => hasPurchased(wallet, t.slug)));
  return NextResponse.json({ wallet, owned: paid.filter((_, i) => flags[i]).map((t) => t.slug) });
}
