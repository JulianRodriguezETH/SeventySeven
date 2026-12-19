// Precio de cada túnel.
//
// Reglas:
//  1. Se fija en DÓLARES según las horas de trabajo del túnel.
//  2. Nunca puede costar más que el juego (precio de lista en Steam).
//  3. Se cobra en SOL al cambio del momento de la compra (ver lib/sol-price.ts).

export const PRICE_TIERS: { maxHours: number; usd: number; label: string }[] = [
  { maxHours: 10, usd: 2, label: "hasta 10 h" },
  { maxHours: 25, usd: 4, label: "10 a 25 h" },
  { maxHours: 50, usd: 7, label: "25 a 50 h" },
  { maxHours: Infinity, usd: 10, label: "más de 50 h" },
];

/** Tope: fracción del precio del juego que puede costar el túnel (1 = igual al juego). */
export const MAX_FRACTION_OF_GAME = 1;

export function priceForHours(hours: number): number {
  return PRICE_TIERS.find((t) => hours <= t.maxHours)!.usd;
}

/** Precio final en USD: por horas, con tope en el precio del juego. Redondeado a centavos. */
export function tunnelPriceUsd(hours: number, gamePriceUsd: number): number {
  const byHours = priceForHours(hours);
  const cap = gamePriceUsd * MAX_FRACTION_OF_GAME;
  return Math.floor(Math.min(byHours, cap) * 100) / 100;
}

export function formatUsd(usd: number): string {
  return `US$${usd.toFixed(2)}`;
}
