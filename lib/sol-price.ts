import "server-only";

// Cambio SOL → USD para cobrar en SOL. Fuente: CoinGecko (público, sin datos del usuario).
// Si no se puede obtener, se lanza error: nunca vendemos con un precio inventado.

const URL = "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd";

export async function getSolUsd(): Promise<number> {
  const override = Number(process.env.SOL_USD_OVERRIDE);
  if (override > 0) return override; // para pruebas locales
  const r = await fetch(URL, { next: { revalidate: 300 } });
  if (!r.ok) throw new Error(`No se pudo obtener el precio de SOL (${r.status}).`);
  const data = await r.json();
  const usd = Number(data?.solana?.usd);
  if (!(usd > 0)) throw new Error("Precio de SOL inválido.");
  return usd;
}

/** Convierte USD a SOL, redondeando hacia arriba a 4 decimales. */
export function usdToSol(usd: number, solUsd: number): number {
  return Math.ceil((usd / solUsd) * 10_000) / 10_000;
}
