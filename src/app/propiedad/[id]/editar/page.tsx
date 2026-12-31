import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import PropertyForm from "@/components/property/PropertyForm";
import { getCurrentUser } from "@/services/auth";
import { getAmenitiesByCategory, getProvinces, getSectors } from "@/services/catalogs";
import { findProperty } from "@/services/properties";

export const metadata: Metadata = { title: "Editar propiedad | PropiedadesRD" };

interface EditPropertyPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPropertyPage({ params }: EditPropertyPageProps) {
  const property = await findProperty((await params).id);
  if (!property?.can_edit) notFound();

  const [user, provinces, sectors, amenities] = await Promise.all([
    getCurrentUser(),
    getProvinces(),
    getSectors(property.province.id),
    getAmenitiesByCategory(),
  ]);

  // Si un catálogo no carga, guardar borraría la provincia, el sector o las amenidades
  const ready = provinces.data && sectors.data && amenities.data;

  return (
    <DashboardShell
      user={user}
      title="Editar propiedad"
      subtitle={property.title}
      action={
        <Link href={`/propiedad/${property.id}/fotos`} className="shrink-0 px-4 py-2.5 text-sm font-semibold text-primary border border-primary rounded-xl hover:bg-brand-50 transition-colors">
          Fotos ({property.images.length})
        </Link>
      }
    >
      {property.suspension_reason && (
        <p role="alert" className="max-w-3xl px-4 py-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl break-words">
          <strong>Este anuncio está suspendido.</strong> Motivo: {property.suspension_reason}. Corrígelo y guarda sin publicar; lo revisaremos de nuevo.
        </p>
      )}
      {ready ? (
        <PropertyForm
          provinces={provinces.data!}
          initialSectors={sectors.data!}
          amenities={amenities.data!}
          property={property}
        />
      ) : (
        <p className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-text-secondary">
          No se pudo cargar el formulario. Recarga la página en unos segundos.
        </p>
      )}
    </DashboardShell>
  );
}
