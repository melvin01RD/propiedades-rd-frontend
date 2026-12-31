import type { Metadata } from "next";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";
import PropertyForm from "@/components/property/PropertyForm";
import { getCurrentUser } from "@/services/auth";
import { getAmenitiesByCategory, getProvinces } from "@/services/catalogs";
import { getMyProfile } from "@/services/profile";

export const metadata: Metadata = { title: "Nueva propiedad | PropiedadesRD" };

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-text-secondary">
      {children}
    </div>
  );
}

export default async function NewPropertyPage() {
  const user = await getCurrentUser();
  const canPublish = user !== null && user.role !== "admin";
  const [profile, provinces, amenities] = await Promise.all([
    canPublish ? getMyProfile(user.role) : null,
    getProvinces(),
    getAmenitiesByCategory(),
  ]);

  let content: React.ReactNode;
  if (user?.role === "admin") {
    content = <Notice>Las cuentas de administrador no publican propiedades.</Notice>;
  } else if (profile?.status === 404) {
    content = (
      <Notice>
        <p className="mb-5">Antes de publicar, completa tu nombre y tu teléfono de contacto.</p>
        <Link href="/perfil" className="inline-block px-6 py-2.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-colors">
          Completar mi perfil
        </Link>
      </Notice>
    );
  } else if (!provinces.data?.length) {
    content = <Notice>No se pudo cargar el formulario. Recarga la página en unos segundos.</Notice>;
  } else {
    content = (
      <>
        {profile?.data && !profile.data.phone && (
          <p className="max-w-3xl bg-amber-50 border border-amber-200 text-amber-900 text-sm rounded-xl px-4 py-3">
            Para publicar necesitas agregar tu WhatsApp. Mientras tanto, puedes guardar la propiedad sin publicarla.{" "}
            <Link href="/perfil" className="font-medium underline">Agregar WhatsApp</Link>
          </p>
        )}
        <PropertyForm provinces={provinces.data} amenities={amenities.data ?? []} />
      </>
    );
  }

  return (
    <DashboardShell user={user} title="Nueva propiedad" subtitle="Podrás editarla o pausarla cuando quieras.">
      {content}
    </DashboardShell>
  );
}
