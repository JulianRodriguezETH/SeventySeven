// Precio de cada túnel.
//
// Reglas:
//  1. Se fija en DÓLARES y sube con cada hora de trabajo del túnel.
//  2. Nunca puede costar más que el juego (precio de lista en Steam).
//  3. Se cobra en SOL al cambio del momento de la compra (ver lib/sol-price.ts).

/** Cuánto suma cada hora de trabajo al precio del túnel. */
export const USD_PER_HOUR = 0.2;
/** Precio mínimo de un túnel de pago. */
export const MIN_PRICE_USD = 2;
/** Tope: fracción del precio del juego que puede costar el túnel (1 = igual al juego). */
export const MAX_FRACTION_OF_GAME = 1;

export function priceForHours(hours: number): number {
  return Math.max(MIN_PRICE_USD, hours * USD_PER_HOUR);
}

/** Precio final en USD: por horas, con tope en el precio del juego. Redondeado a centavos. */
export function tunnelPriceUsd(hours: number, gamePriceUsd: number): number {
  const cap = gamePriceUsd * MAX_FRACTION_OF_GAME;
  return Math.floor(Math.min(priceForHours(hours), cap) * 100) / 100;
}

/** true si el precio ya llegó al tope (precio del juego). */
export function isAtCap(hours: number, gamePriceUsd: number): boolean {
  return priceForHours(hours) >= gamePriceUsd * MAX_FRACTION_OF_GAME;
}

export function formatUsd(usd: number): string {
  return `US$${usd.toFixed(2)}`;
}
