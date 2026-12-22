// Price of each tunnel.
//
// Rules:
//  1. Set in DOLLARS, and goes up with each hour of work on the tunnel.
//  2. It can never cost more than the game (Steam list price)...
//  3. ...unless the tunnel includes an original SeventySeven product (e.g. XPhistory in the Terraria
//     tunnel). Then the tunnel sets its own cap (`capUsd` in data/tunnels.ts).
//  4. Charged in SOL at the exchange rate at the time of purchase (see lib/sol-price.ts).

/** How much each hour of work adds to the tunnel price. */
export const USD_PER_HOUR = 0.2;
/** Minimum price of a paid tunnel. */
export const MIN_PRICE_USD = 2;
/** Cap: fraction of the game price the tunnel can cost (1 = same as the game). */
export const MAX_FRACTION_OF_GAME = 1;

export function priceForHours(hours: number): number {
  return Math.max(MIN_PRICE_USD, hours * USD_PER_HOUR);
}

/** Final price in USD: hourly, capped at the game price (or at the tunnel's own cap). Rounded down to cents. */
export function tunnelPriceUsd(hours: number, gamePriceUsd: number, capUsd?: number): number {
  const cap = capUsd ?? gamePriceUsd * MAX_FRACTION_OF_GAME;
  // The epsilon absorbs float noise (19.99 * 100 = 1998.9999...), which would otherwise floor to 19.98.
  return Math.floor(Math.min(priceForHours(hours), cap) * 100 + 1e-6) / 100;
}

/** true if the price has reached the cap (the game price). */
export function isAtCap(hours: number, gamePriceUsd: number): boolean {
  return priceForHours(hours) >= gamePriceUsd * MAX_FRACTION_OF_GAME;
}

export function formatUsd(usd: number): string {
  return `US$${usd.toFixed(2)}`;
}
