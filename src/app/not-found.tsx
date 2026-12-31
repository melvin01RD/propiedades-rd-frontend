import type { Metadata } from "next";
import MessagePage from "@/components/ui/MessagePage";

export const metadata: Metadata = { title: "Página no encontrada | PropiedadesRD" };

export default function NotFound() {
  return (
    <MessagePage
      title="No encontramos esta página"
      text="Puede que el enlace esté mal escrito o que la propiedad ya no esté publicada."
      links={[
        { href: "/propiedades", label: "Ver propiedades" },
        { href: "/", label: "Ir al inicio" },
      ]}
    />
  );
}
