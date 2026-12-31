import type { Metadata } from "next";
import Link from "next/link";
import LoanCalculator from "@/components/property/LoanCalculator";

export const metadata: Metadata = {
  title: "Calculadora de préstamo hipotecario | PropiedadesRD",
  description: "Calcula la cuota mensual, el inicial y los intereses de un préstamo para comprar tu casa en República Dominicana.",
  alternates: { canonical: "/calculadora" },
};

export default function CalculatorPage() {
  return (
    <main className="bg-surface">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-serif text-3xl text-brand-950">Calculadora de préstamo</h1>
        <p className="mt-1 mb-6 text-sm text-text-secondary">Estima cuánto pagarías al mes por tu próxima propiedad.</p>
        <LoanCalculator />
        <p className="mt-6 text-sm">
          <Link href="/comprar" className="font-medium text-primary hover:text-primary-dark">Ver propiedades en venta</Link>
        </p>
      </div>
    </main>
  );
}
