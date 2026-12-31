import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PropertyGrid from "@/components/property/PropertyGrid";
import FiltersPanel from "@/components/search/FiltersPanel";
import Pagination from "@/components/search/Pagination";
import SortSelect from "@/components/search/SortSelect";
import { countFilters, parseFilters, searchHref } from "@/lib/search";
import type { RawSearchParams } from "@/lib/search";
import { getAmenitiesByCategory, getProvinces, getSectors } from "@/services/catalogs";
import { getProperties } from "@/services/properties";

export const metadata: Metadata = { title: "Propiedades | PropiedadesRD" };

interface PropertiesPageProps {
  searchParams: Promise<RawSearchParams>;
}

export default async function PropertiesPage({ searchParams }: PropertiesPageProps) {
  const filters = parseFilters(await searchParams);
  const [{ data, error }, provinces, sectors, amenities] = await Promise.all([
    getProperties(filters),
    getProvinces(),
    filters.province_id ? getSectors(filters.province_id) : null,
    getAmenitiesByCategory(),
  ]);

  // Ej. un enlace viejo a la página 9 cuando ya solo hay 3
  if (data && data.page > data.pages) redirect(searchHref(filters, { page: data.pages }));

  const total = data?.total ?? 0;
  const mixesCurrencies = filters.order_by?.startsWith("price") && !filters.currency;

  return (
    <div className="bg-surface lg:flex lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      <aside className="px-4 pt-4 sm:px-6 lg:w-80 lg:shrink-0 lg:overflow-y-auto lg:bg-white lg:border-r lg:border-brand-100 lg:pt-6 lg:pb-0">
        <FiltersPanel
          key={searchHref(filters)}
          filters={filters}
          provinces={provinces.data ?? []}
          initialSectors={sectors?.data ?? []}
          amenities={amenities.data ?? []}
        />
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div className="min-w-0">
              <h1 className="font-serif text-2xl text-brand-950 break-words">
                {filters.q ? `Resultados para “${filters.q}”` : "Propiedades"}
              </h1>
              {data && (
                <p className="mt-0.5 text-sm text-text-secondary">
                  {total.toLocaleString("es-DO")} {total === 1 ? "propiedad encontrada" : "propiedades encontradas"}
                  {total > 1 && mixesCurrencies && ". Primero las que están en dólares, luego en pesos."}
                </p>
              )}
            </div>
            {total > 1 && <SortSelect filters={filters} />}
          </div>

          {error ? (
            <div className="py-20 text-center">
              <h2 className="font-serif text-xl text-brand-950 mb-2">No pudimos cargar las propiedades</h2>
              <p className="mb-6 text-sm text-text-secondary">{error.message}</p>
              <a href={searchHref(filters, { page: filters.page })} className="inline-block px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors">
                Reintentar
              </a>
            </div>
          ) : total === 0 ? (
            <div className="py-20 text-center">
              <h2 className="font-serif text-xl text-brand-950 mb-2">
                {countFilters(filters) > 0 ? "No encontramos propiedades así" : "Todavía no hay propiedades publicadas"}
              </h2>
              {countFilters(filters) > 0 && (
                <>
                  <p className="mb-6 text-sm text-text-secondary">Prueba con menos filtros o con otra palabra.</p>
                  <Link href="/propiedades" className="inline-block px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors">
                    Ver todas las propiedades
                  </Link>
                </>
              )}
            </div>
          ) : (
            <>
              <PropertyGrid properties={data?.items ?? []} />
              <Pagination filters={filters} page={data?.page ?? 1} pages={data?.pages ?? 1} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
