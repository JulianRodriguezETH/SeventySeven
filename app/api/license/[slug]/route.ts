import { NextResponse } from "next/server";
import { err } from "@/lib/http";
import { getSessionWallet } from "@/lib/session";
import { bindSteamAccount, hasPurchased, MAX_STEAM_ACCOUNTS } from "@/lib/db";
import { isSteamId64, signLicense } from "@/lib/xphistory";
import { getTunnel } from "@/data/tunnels";

export const runtime = "nodejs";

// Signs the license of a tunnel's original product (XPhistory) for the buyer's Steam account.
// Called by /activate/<slug>, which the SeventySeven app opens while installing the tunnel.
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tunnel = getTunnel(slug);
  if (!tunnel?.license) return err(404, "This tunnel has no license to activate.");

  const body = await req.json().catch(() => null);
  const steam = body?.steam;
  if (!isSteamId64(steam)) return err(400, "Open this page from the SeventySeven app.");

  const wallet = await getSessionWallet();
  if (!wallet) return err(401, "Sign in with the wallet you bought the tunnel with.");
  if (!(await hasPurchased(wallet, slug))) return err(403, "This wallet has not bought this tunnel.");

  if (!(await bindSteamAccount(wallet, slug, steam))) {
    return err(
      409,
      `This purchase is already active on ${MAX_STEAM_ACCOUNTS} Steam accounts. Contact support to move it.`
    );
  }

  // The note links the license to the purchase without exposing the whole wallet.
  const key = signLicense(steam, `s77-${slug}-${wallet.slice(0, 8)}`);
  const res = NextResponse.json({ key });
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
