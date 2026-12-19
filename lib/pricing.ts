// Precio de cada túnel según las horas de trabajo que nos tomó hacerlo.
// Mientras un túnel está en desarrollo, se usa la estimación de horas.

export const PRICE_TIERS: { maxHours: number; sol: number; label: string }[] = [
  { maxHours: 10, sol: 0.05, label: "hasta 10 h" },
  { maxHours: 25, sol: 0.1, label: "10 a 25 h" },
  { maxHours: 50, sol: 0.2, label: "25 a 50 h" },
  { maxHours: Infinity, sol: 0.3, label: "más de 50 h" },
];

export function priceForHours(hours: number): number {
  return PRICE_TIERS.find((t) => hours <= t.maxHours)!.sol;
}
