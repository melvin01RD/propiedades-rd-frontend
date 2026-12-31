import type { Metadata } from "next";
import Link from "next/link";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Crear cuenta | Propiedades RD" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="font-serif text-3xl text-brand-950">Crear cuenta</h1>
      <p className="mt-1 mb-6 text-sm text-text-secondary">
        Publica y administra tus propiedades en un solo lugar.
      </p>
      <RegisterForm />
      <p className="mt-6 text-sm text-text-secondary text-center">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-medium text-primary hover:text-primary-dark">
          Iniciar sesión
        </Link>
      </p>
    </>
  );
}
