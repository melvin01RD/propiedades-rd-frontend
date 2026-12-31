import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/auth/LoginForm";
import { safeRedirect } from "@/lib/session";

export const metadata: Metadata = { title: "Iniciar sesión | Propiedades RD" };

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string | string[]; clave?: string; sesion?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirect, clave, sesion } = await searchParams;
  return (
    <>
      <h1 className="font-serif text-3xl text-brand-950">Iniciar sesión</h1>
      <p className="mt-1 mb-6 text-sm text-text-secondary">
        Administra tus propiedades y tus favoritos.
      </p>
      {clave === "cambiada" && (
        <p role="status" className="mb-4 px-4 py-3 text-sm text-green-900 bg-green-50 border border-green-200 rounded-xl">
          Tu contraseña cambió. Entra con la nueva.
        </p>
      )}
      {sesion === "vencida" && (
        <p role="status" className="mb-4 px-4 py-3 text-sm text-text-primary bg-brand-50 border border-brand-100 rounded-xl">
          Tu sesión se cerró. Entra de nuevo.
        </p>
      )}
      <LoginForm redirectTo={safeRedirect(redirect)} />
      <p className="mt-6 text-sm text-text-secondary text-center">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-medium text-primary hover:text-primary-dark">
          Crear cuenta
        </Link>
      </p>
    </>
  );
}
