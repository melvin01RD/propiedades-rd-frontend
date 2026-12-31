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

/** Fuera de estos rangos casi siempre sobra o falta un cero, o la moneda está cambiada */
const USUAL_PRICES: Record<OperationType, Record<Currency, [min: number, max: number]>> = {
  sale: { USD: [5_000, 20_000_000], DOP: [250_000, 1_200_000_000] },
  rent: { USD: [80, 30_000], DOP: [3_000, 2_000_000] },
};

/** Aviso, no error: un precio raro se puede publicar */
export function priceWarning(price: number, currency: Currency, operation: OperationType): string | null {
  if (!(price > 0)) return null;
  const [min, max] = USUAL_PRICES[operation][currency];
  if (price >= min && price <= max) return null;
  const what = operation === "rent" ? "un alquiler" : "una venta";
  return `${formatPrice(String(price), currency, operation)} parece ${price < min ? "muy poco" : "demasiado"} para ${what}. Revisa los ceros y la moneda.`;
}

const RELATIVE = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
const DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santo_Domingo" }); // AAAA-MM-DD

/** "hoy", "ayer", "hace 5 días", "hace 2 meses". Cuenta días del calendario de aquí. */
export function daysAgo(date: string, now: Date = new Date()): string {
  const days = Math.max(0, Math.round((Date.parse(DAY.format(now)) - Date.parse(DAY.format(new Date(date)))) / 86_400_000));
  // Desde anteayer, "hace N días": RelativeTimeFormat dice "anteayer"
  if (days >= 2 && days < 30) return `hace ${days} días`;
  if (days < 2) return RELATIVE.format(-days, "day");
  if (days < 365) return `hace ${plural(Math.floor(days / 30), "1 mes", `${Math.floor(days / 30)} meses`)}`;
  return "hace más de un año";
}
