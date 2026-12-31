import type { Metadata } from "next";
import MessagePage from "@/components/ui/MessagePage";

export const metadata: Metadata = { title: "Sin acceso | PropiedadesRD" };

export default function UnauthorizedPage() {
  return (
    <MessagePage
      title="Tu cuenta no tiene acceso a esta página"
      text="Solo las cuentas de propietario o agente pueden publicar propiedades."
      links={[
        { href: "/dashboard", label: "Ir a mi panel" },
        { href: "/propiedades", label: "Ver propiedades" },
      ]}
    />
  );
}
