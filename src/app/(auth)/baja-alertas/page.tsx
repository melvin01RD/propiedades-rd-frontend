import type { Metadata } from "next";
import { unsubscribeAction } from "@/actions/account";
import TokenAction from "@/components/account/TokenAction";

export const metadata: Metadata = { title: "Dejar de recibir alertas | PropiedadesRD" };

interface PageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function UnsubscribePage({ searchParams }: PageProps) {
  const { token } = await searchParams;
  return (
    <>
      <h1 className="font-serif text-3xl text-brand-950">Dejar de recibir alertas</h1>
      <p className="mt-1 mb-6 text-sm text-text-secondary">Pausaremos todas tus alertas. Puedes activarlas de nuevo cuando quieras.</p>
      <TokenAction
        token={String(token ?? "")}
        action={unsubscribeAction}
        label="Pausar mis alertas"
        pendingLabel="Pausando…"
        doneText="Listo, no te enviaremos más alertas."
        next={{ href: "/alertas", label: "Administrar alertas" }}
      />
    </>
  );
}
