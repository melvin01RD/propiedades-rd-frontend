/** Préstamo de cuota fija (sistema francés, el usual en los bancos de aquí) */
export interface Loan {
  downPayment: number;
  principal: number;
  monthly: number;
  totalInterest: number;
}

export function calculateLoan(price: number, downPercent: number, annualRate: number, years: number): Loan | null {
  const valid = price > 0 && downPercent >= 0 && downPercent < 100 && annualRate >= 0 && annualRate <= 100 && years > 0 && years <= 40;
  if (!valid) return null;
  const downPayment = (price * downPercent) / 100;
  const principal = price - downPayment;
  const months = Math.round(years * 12);
  const rate = annualRate / 100 / 12;
  const monthly = rate === 0 ? principal / months : (principal * rate) / (1 - (1 + rate) ** -months);
  return { downPayment, principal, monthly, totalInterest: monthly * months - principal };
}
