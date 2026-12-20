import "server-only";

// SOL → USD rate for charging in SOL. Source: CoinGecko (public, no user data).
// If it can't be fetched, an error is thrown: we never sell at a made-up price.

const URL = "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd";

export async function getSolUsd(): Promise<number> {
  const override = Number(process.env.SOL_USD_OVERRIDE);
  if (override > 0) return override; // for local testing
  const r = await fetch(URL, { next: { revalidate: 300 } });
  if (!r.ok) throw new Error(`Could not get the SOL price (${r.status}).`);
  const data = await r.json();
  const usd = Number(data?.solana?.usd);
  if (!(usd > 0)) throw new Error("Invalid SOL price.");
  return usd;
}

/** Convierte USD a SOL, redondeando hacia arriba a 4 decimales. */
export function usdToSol(usd: number, solUsd: number): number {
  return Math.ceil((usd / solUsd) * 10_000) / 10_000;
}
