"use client";

import { useId, useState } from "react";
import { CONTROL_CLASS } from "@/components/ui/FormField";
import type { Currency } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { calculateLoan } from "@/lib/loan";

interface LoanCalculatorProps {
  /** Con precio, es el de un anuncio y no se cambia */
  price?: number;
  currency?: Currency;
}

/** Solo un punto de partida: cada banco tiene la suya y cambia seguido */
const EXAMPLE_RATE: Record<Currency, string> = { DOP: "12", USD: "9" };

export default function LoanCalculator({ price, currency = "DOP" }: LoanCalculatorProps) {
  const id = useId();
  const [amount, setAmount] = useState(price ? String(price) : "5000000");
  const [money, setMoney] = useState(currency);
  const [down, setDown] = useState("20");
  const [rate, setRate] = useState(EXAMPLE_RATE[currency]);
  const [years, setYears] = useState("20");
  const loan = calculateLoan(Number(amount), Number(down || NaN), Number(rate || NaN), Number(years));
  const show = (value: number) => formatPrice(String(Math.round(value)), money);

  const field = (name: string, label: string, value: string, set: (value: string) => void, limits: { min: number; max?: number; step?: number }) => (
    <div>
      <label htmlFor={`${id}-${name}`} className="block mb-1.5 text-sm font-medium text-text-primary">{label}</label>
      <input id={`${id}-${name}`} type="number" inputMode="decimal" value={value} onChange={(e) => set(e.target.value)} className={CONTROL_CLASS} {...limits} />
    </div>
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6 bg-white border border-brand-100 rounded-2xl">
      <div className="space-y-4">
        {!price && (
          <>
            {field("price", "Precio de la propiedad", amount, setAmount, { min: 1 })}
            <div>
              <label htmlFor={`${id}-currency`} className="block mb-1.5 text-sm font-medium text-text-primary">Moneda</label>
              <select
                id={`${id}-currency`}
                value={money}
                onChange={(e) => {
                  setMoney(e.target.value as Currency);
                  setRate(EXAMPLE_RATE[e.target.value as Currency]);
                }}
                className={CONTROL_CLASS}
              >
                <option value="DOP">Pesos (RD$)</option>
                <option value="USD">Dólares (US$)</option>
              </select>
            </div>
          </>
        )}
        {field("down", "Inicial (%)", down, setDown, { min: 0, max: 99 })}
        {field("rate", "Tasa de interés anual (%)", rate, setRate, { min: 0, max: 100, step: 0.1 })}
        {field("years", "Plazo (años)", years, setYears, { min: 1, max: 40 })}
      </div>
      <div role="status" className="flex flex-col justify-center p-5 bg-brand-50 rounded-xl">
        {loan ? (
          <>
            <p className="text-sm text-text-secondary">Cuota mensual aproximada</p>
            <p className="mb-5 text-3xl font-bold text-primary break-words">{show(loan.monthly)}</p>
            <dl className="space-y-2 text-sm">
              {[["Inicial", loan.downPayment], ["Monto del préstamo", loan.principal], ["Intereses en total", loan.totalInterest]].map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-x-3">
                  <dt className="text-text-secondary">{label}</dt>
                  <dd className="font-semibold text-text-primary">{show(value as number)}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p className="text-sm text-text-secondary">Completa los datos para ver la cuota.</p>
        )}
      </div>
      <p className="text-xs text-text-secondary sm:col-span-2">
        Es un estimado. La tasa es solo un ejemplo: confírmala con tu banco. No incluye seguros, gastos legales ni de cierre.
      </p>
    </div>
  );
}
