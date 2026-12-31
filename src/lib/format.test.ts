import { describe, expect, it } from "vitest";
import { formatArea, formatPrice, formatShortPrice } from "./format";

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
