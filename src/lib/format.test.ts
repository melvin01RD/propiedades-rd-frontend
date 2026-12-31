import { describe, expect, it } from "vitest";
import { formatArea, formatPrice } from "./format";

describe("formatPrice", () => {
  it("usa los símbolos de aquí", () => {
    expect(formatPrice("185000.00", "USD", "sale")).toBe("US$185,000");
    expect(formatPrice("45000.00", "DOP", "rent")).toBe("RD$45,000/mes");
    expect(formatPrice("45000.00", "DOP")).toBe("RD$45,000");
  });
});

describe("formatArea", () => {
  it("quita los ceros pero conserva los decimales reales", () => {
    expect(formatArea("94.00")).toBe("94 m²");
    expect(formatArea("1250.50")).toBe("1,250.5 m²");
  });
});
