import type { Currency, OperationType } from "@/lib/api";

export function formatPrice(price: string, currency: Currency, operation: OperationType): string {
  const amount = new Intl.NumberFormat("es-DO").format(Number(price));
  return `${currency === "DOP" ? "RD$" : "USD"} ${amount}${operation === "rent" ? "/mes" : ""}`;
}
