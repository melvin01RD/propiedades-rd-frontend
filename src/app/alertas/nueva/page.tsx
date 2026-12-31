import type { Metadata } from "next";
import AlertForm from "@/components/alerts/AlertForm";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { describeSearch, suggestedName, toAlertFilters } from "@/lib/alerts";
import { parseFilters, searchHref } from "@/lib/search";
import type { RawSearchParams } from "@/lib/search";
import { requireAuth } from "@/services/auth";
import { getAmenitiesByCategory, getProvinces, getSectors } from "@/services/catalogs";

export const metadata: Metadata = { title: "Nueva alerta | PropiedadesRD" };

interface NewAlertPageProps {
  searchParams: Promise<RawSearchParams>;
}

export default async function NewAlertPage({ searchParams }: NewAlertPageProps) {
  const filters = toAlertFilters(parseFilters(await searchParams));
  const [user, provinces, sectors, amenities] = await Promise.all([
    requireAuth(),
    filters.province_id ? getProvinces() : null,
    filters.sector_id && filters.province_id ? getSectors(filters.province_id) : null,
    filters.amenity_slugs?.length ? getAmenitiesByCategory() : null,
  ]);

  const description = describeSearch(filters, {
    province: provinces?.data?.find((p) => p.id === filters.province_id)?.name,
    sector: sectors?.data?.find((s) => s.id === filters.sector_id)?.name,
    amenities: amenities?.data
      ?.flatMap((group) => group.items)
      .filter((a) => filters.amenity_slugs?.includes(a.slug))
      .map((a) => a.name),
  });

  return (
    <DashboardShell user={user} title="Nueva alerta" subtitle="Un correo al día, solo si hay propiedades nuevas.">
      <section className="max-w-xl p-6 bg-white border border-brand-100 rounded-2xl">
        <h2 className="text-sm font-semibold text-text-primary">Te avisaremos de</h2>
        <p className="mt-1 mb-6 text-text-secondary break-words">{description}</p>
        <AlertForm search={searchHref(filters).split("?")[1] ?? ""} suggestedName={suggestedName(description)} />
      </section>
    </DashboardShell>
  );
}
