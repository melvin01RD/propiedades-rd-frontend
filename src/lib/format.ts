import type { Currency, OperationType } from "@/lib/api";

const NUMBER = new Intl.NumberFormat("es-DO", { maximumFractionDigits: 2 });

/** "US$185,000" o "RD$45,000/mes". Sin operación no agrega "/mes". */
export function formatPrice(price: string, currency: Currency, operation?: OperationType): string {
  const symbol = currency === "DOP" ? "RD$" : "US$";
  return `${symbol}${NUMBER.format(Number(price))}${operation === "rent" ? "/mes" : ""}`;
}

/** Para las etiquetas del mapa: "US$185K", "RD$8.3M" */
export function formatShortPrice(price: string, currency: Currency): string {
  const symbol = currency === "DOP" ? "RD$" : "US$";
  const value = Number(price);
  // 999,950 ya se redondea a 1M
  if (value >= 999_950) return `${symbol}${NUMBER.format(Number((value / 1e6).toFixed(1)))}M`;
  if (value >= 1_000) return `${symbol}${Number((value / 1e3).toFixed(value < 9_950 ? 1 : 0))}K`;
  return `${symbol}${NUMBER.format(value)}`;
}

/** "94 m²": sin los ceros que envía la base de datos ("94.00") */
export function formatArea(area: string): string {
  return `${NUMBER.format(Number(area))} m²`;
}

export function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many;
}
