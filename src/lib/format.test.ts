import { describe, expect, it } from "vitest";
import { daysAgo, formatArea, formatPrice, formatShortPrice, priceWarning } from "./format";

describe("formatPrice", () => {
  it("usa los símbolos de aquí", () => {
    expect(formatPrice("185000.00", "USD", "sale")).toBe("US$185,000");
    expect(formatPrice("45000.00", "DOP", "rent")).toBe("RD$45,000/mes");
    expect(formatPrice("45000.00", "DOP")).toBe("RD$45,000");
  });
});

describe("formatShortPrice", () => {
  it.each([
    ["750.00", "US$750"],
    ["1500.00", "US$1.5K"],
    ["185000.00", "US$185K"],
    ["999499.00", "US$999K"],
    ["999960.00", "US$1M"],
    ["8300000.00", "US$8.3M"],
    ["1250000000.00", "US$1,250M"],
  ])("%s → %s", (price, expected) => expect(formatShortPrice(price, "USD")).toBe(expected));
});

describe("formatArea", () => {
  it("quita los ceros pero conserva los decimales reales", () => {
    expect(formatArea("94.00")).toBe("94 m²");
    expect(formatArea("1250.50")).toBe("1,250.5 m²");
  });
});

describe("priceWarning", () => {
  it("avisa de precios que parecen un error", () => {
    expect(priceWarning(610_000_000, "USD", "sale")).toContain("US$610,000,000 parece demasiado para una venta");
    expect(priceWarning(185, "USD", "sale")).toContain("muy poco");
    expect(priceWarning(185_000, "USD", "rent")).toContain("US$185,000/mes");
  });

  it("no molesta con precios normales ni con el campo vacío", () => {
    for (const [price, currency, operation] of [[185_000, "USD", "sale"], [8_300_000, "DOP", "sale"], [28_000, "DOP", "rent"], [900, "USD", "rent"], [0, "USD", "sale"], [NaN, "USD", "sale"]] as const) {
      expect(priceWarning(price, currency, operation)).toBeNull();
    }
  });
});

describe("daysAgo", () => {
  const now = new Date("2027-01-10T02:00:00Z"); // 9 de enero, 10 p. m. en RD
  it.each([
    ["2027-01-09T12:00:00Z", "hoy"],
    ["2027-01-09T03:00:00Z", "ayer"], // 8 de enero, 11 p. m.
    ["2027-01-04T15:00:00Z", "hace 5 días"],
    ["2026-12-05T15:00:00Z", "hace 1 mes"],
    ["2026-10-01T15:00:00Z", "hace 3 meses"],
    ["2025-01-01T15:00:00Z", "hace más de un año"],
    ["2027-01-11T15:00:00Z", "hoy"], // reloj adelantado
  ])("%s → %s", (date, expected) => expect(daysAgo(date, now)).toBe(expected));
});
