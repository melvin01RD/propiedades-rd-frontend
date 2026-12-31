import type { Currency, OperationType } from "@/lib/api";

const NUMBER = new Intl.NumberFormat("es-DO", { maximumFractionDigits: 2 });

/** "US$185,000" o "RD$45,000/mes". Sin operación no agrega "/mes". */
export function formatPrice(price: string, currency: Currency, operation?: OperationType): string {
  const symbol = currency === "DOP" ? "RD$" : "US$";
  return `${symbol}${NUMBER.format(Number(price))}${operation === "rent" ? "/mes" : ""}`;
}

/** "94 m²": sin los ceros que envía la base de datos ("94.00") */
export function formatArea(area: string): string {
  return `${NUMBER.format(Number(area))} m²`;
}

export function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many;
}
