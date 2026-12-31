import type { Metadata } from "next";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = { title: "Elige otra contraseña | PropiedadesRD" };

interface PageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function ResetPasswordPage({ searchParams }: PageProps) {
  const { token } = await searchParams;
  return (
    <>
      <h1 className="font-serif text-3xl text-brand-950">Elige otra contraseña</h1>
      <p className="mt-1 mb-6 text-sm text-text-secondary">Al guardarla se cerrará tu sesión en todos los dispositivos.</p>
      <ResetPasswordForm token={String(token ?? "")} />
    </>
  );
}
