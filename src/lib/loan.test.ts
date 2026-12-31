import { describe, expect, it } from "vitest";
import { calculateLoan } from "./loan";

describe("calculateLoan", () => {
  it("coincide con un ejemplo conocido: 100,000 al 12% a 20 años son 1,101.09 al mes", () => {
    const loan = calculateLoan(125_000, 20, 12, 20)!;
    expect(loan.downPayment).toBe(25_000);
    expect(loan.principal).toBe(100_000);
    expect(loan.monthly).toBeCloseTo(1101.09, 2);
    expect(loan.totalInterest).toBeCloseTo(164_260.67, 0);
  });

  it("sin interés divide en partes iguales", () => {
    expect(calculateLoan(120_000, 0, 0, 10)!.monthly).toBe(1000);
  });

  it.each([[0, 20, 12, 20], [NaN, 20, 12, 20], [1000, 100, 12, 20], [1000, 20, -1, 20], [1000, 20, 12, 0], [1000, 20, 12, 41]])(
    "null con datos que no sirven: %j",
    (...args) => expect(calculateLoan(...(args as [number, number, number, number]))).toBeNull()
  );
});
