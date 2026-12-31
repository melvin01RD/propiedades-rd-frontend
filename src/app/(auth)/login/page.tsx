import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/auth/LoginForm";
import { safeRedirect } from "@/lib/session";

export const metadata: Metadata = { title: "Iniciar sesión | Propiedades RD" };

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirect } = await searchParams;
  return (
    <>
      <h1 className="font-serif text-3xl text-brand-950">Iniciar sesión</h1>
      <p className="mt-1 mb-6 text-sm text-text-secondary">
        Administra tus propiedades y tus favoritos.
      </p>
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
