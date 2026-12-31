import type { Metadata } from "next";
import { verifyEmailAction } from "@/actions/account";
import TokenAction from "@/components/account/TokenAction";

export const metadata: Metadata = { title: "Confirma tu correo | PropiedadesRD" };

interface PageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function VerifyEmailPage({ searchParams }: PageProps) {
  const { token } = await searchParams;
  return (
    <>
      <h1 className="font-serif text-3xl text-brand-950">Confirma tu correo</h1>
      <p className="mt-1 mb-6 text-sm text-text-secondary">Falta un clic para terminar.</p>
      <TokenAction
        token={String(token ?? "")}
        action={verifyEmailAction}
        label="Confirmar mi correo"
        pendingLabel="Confirmando…"
        doneText="Listo, tu correo está confirmado."
        next={{ href: "/dashboard", label: "Ir a mi panel" }}
      />
    </>
  );
}
