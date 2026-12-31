import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publishPropertyAction } from "@/actions/images";
import DashboardShell from "@/components/dashboard/DashboardShell";
import PhotoManager from "@/components/property/PhotoManager";
import { getCurrentUser } from "@/services/auth";
import { findProperty } from "@/services/properties";

export const metadata: Metadata = { title: "Fotos | PropiedadesRD" };

interface PhotosPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}

export default async function PhotosPage({ params, searchParams }: PhotosPageProps) {
  const property = await findProperty((await params).id);
  if (!property?.can_edit) notFound();
  const [user, { error }] = await Promise.all([getCurrentUser(), searchParams]);
  const published = property.status !== "draft" && property.status !== "inactive";

  return (
    <DashboardShell user={user} title="Fotos" subtitle={property.title}>
      <div className="max-w-4xl space-y-6">
        {error && (
          <p role="alert" className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
            {error === "whatsapp" ? (
              <>Para publicar necesitas agregar tu WhatsApp. <Link href="/perfil" className="font-medium underline">Agregar WhatsApp</Link></>
            ) : (
              "No se pudo publicar la propiedad. Intenta de nuevo en unos segundos."
            )}
          </p>
        )}

        <PhotoManager propertyId={property.id} initialPhotos={property.images} />

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          {published ? (
            <Link href={`/propiedad/${property.id}`} className="px-6 py-3 text-center text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors">
              Listo, ver el anuncio
            </Link>
          ) : (
            <>
              <Link href="/dashboard/propiedades" className="px-6 py-3 text-center text-sm font-semibold text-primary bg-white border border-primary rounded-xl hover:bg-brand-50 transition-colors">
                Publicar después
              </Link>
              <form action={publishPropertyAction}>
                <input type="hidden" name="property_id" value={property.id} />
                <button type="submit" className="w-full px-6 py-3 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors">
                  Publicar
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
