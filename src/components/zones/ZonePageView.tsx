import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PropertyGrid from "@/components/property/PropertyGrid";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import type { Crumb } from "@/components/ui/Breadcrumbs";
import type { OperationType, PropertyFilters, PropertyType } from "@/lib/api";
import { searchHref } from "@/lib/search";
import { TYPE_PLURALS, countIn, linksFor, resolveZone, zonePath, zoneTitle } from "@/lib/zonePages";
import { getProvinces, getSectors } from "@/services/catalogs";
import { getProperties, getZones } from "@/services/properties";
import ZoneLinks from "./ZoneLinks";

const PER_PAGE = 24;
const TYPES = Object.keys(TYPE_PLURALS) as PropertyType[];

/** cache(): la página y sus metadatos comparten las peticiones */
const loadZone = cache(async (operation: OperationType, path: string) => {
  const [{ data: provinces, error }, { data: zones }] = await Promise.all([getProvinces(), getZones()]);
  // Sin catálogo no se sabe si la zona existe: es una falla, no un 404
  if (!provinces) throw new Error(error?.message);
  const segments = path ? path.split("/") : [];
  const page = await resolveZone(operation, segments, provinces, async (id) => (await getSectors(id)).data ?? []);
  return { page, provinces, zones: zones ?? [] };
});

export async function zoneMetadata(operation: OperationType, segments: string[] = []): Promise<Metadata> {
  const { page, zones } = await loadZone(operation, segments.join("/"));
  if (!page) return { title: "Página no encontrada | PropiedadesRD" };
  const title = zoneTitle(page);
  const count = countIn(zones, page);
  const description = `${title}: ${count.toLocaleString("es-DO")} ${count === 1 ? "anuncio" : "anuncios"} con fotos, precio y contacto directo por WhatsApp.`;
  return {
    title: `${title} | PropiedadesRD`,
    description,
    alternates: { canonical: zonePath(page) },
    openGraph: { type: "website", locale: "es_DO", siteName: "PropiedadesRD", title, description, url: zonePath(page) },
    // Una página sin anuncios no le sirve a quien llega de Google
    ...(count === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function ZonePageView({ operation, segments = [] }: { operation: OperationType; segments?: string[] }) {
  const { page, provinces, zones } = await loadZone(operation, segments.join("/"));
  if (!page) notFound();

  const { province, sector, type } = page;
  const filters: PropertyFilters = {
    operation_type: operation,
    property_type: type,
    province_id: province?.id,
    sector_id: sector?.id,
  };
  const [{ data, error }, sectors] = await Promise.all([
    getProperties({ ...filters, limit: PER_PAGE }),
    province ? getSectors(province.id) : null,
  ]);
  const total = data?.total ?? 0;
  const other = operation === "sale" ? "rent" : "sale";
  const otherCount = countIn(zones, { ...page, operation: other });

  const crumbs: Crumb[] = [
    { label: "Inicio", href: "/" },
    { label: operation === "sale" ? "Comprar" : "Alquilar", href: zonePath({ operation }) },
    ...(province ? [{ label: province.name, href: zonePath({ operation, province }) }] : []),
    ...(sector ? [{ label: sector.name, href: zonePath({ operation, province, sector }) }] : []),
    ...(type ? [{ label: TYPE_PLURALS[type], href: zonePath(page) }] : []),
  ];
  crumbs[crumbs.length - 1] = { label: crumbs[crumbs.length - 1].label };

  return (
    <main className="bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-16">
        <Breadcrumbs items={crumbs} />
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div className="min-w-0">
            <h1 className="font-serif text-3xl text-brand-950 break-words">{zoneTitle(page)}</h1>
            {data && (
              <p className="mt-1 text-sm text-text-secondary">
                {total.toLocaleString("es-DO")} {total === 1 ? "anuncio" : "anuncios"}
                {otherCount > 0 && (
                  <>
                    {" · "}
                    <Link href={zonePath({ ...page, operation: other })} className="font-medium text-primary hover:text-primary-dark">
                      Ver {otherCount.toLocaleString("es-DO")} en {other === "sale" ? "venta" : "alquiler"}
                    </Link>
                  </>
                )}
              </p>
            )}
          </div>
          <Link href={searchHref(filters)} className="shrink-0 px-4 py-2.5 text-sm font-semibold text-primary bg-white border border-primary rounded-xl hover:bg-brand-50 transition-colors">
            Usar más filtros
          </Link>
        </div>

        {error ? (
          <p className="py-16 text-center text-sm text-text-secondary">No pudimos cargar los anuncios. {error.message}</p>
        ) : total === 0 ? (
          <div className="px-6 py-14 text-center bg-white border border-brand-100 rounded-2xl">
            <h2 className="mb-2 font-serif text-xl text-brand-950">Todavía no hay anuncios aquí</h2>
            <p className="mb-6 text-sm text-text-secondary">Crea una alerta y te escribimos cuando se publique el primero.</p>
            <Link href={searchHref(filters).replace("/propiedades", "/alertas/nueva")} className="inline-block px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors">
              Crear alerta
            </Link>
          </div>
        ) : (
          <>
            <PropertyGrid properties={data!.items} />
            {total > PER_PAGE && (
              <p className="mt-8 text-center">
                <Link href={searchHref(filters)} className="inline-block px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors">
                  Ver los {total.toLocaleString("es-DO")} anuncios
                </Link>
              </p>
            )}
          </>
        )}

        <div className="mt-12 space-y-8">
          {!type && <ZoneLinks title="Por tipo" links={linksFor(TYPES, zones, (t) => ({ ...page, type: t }), (t) => TYPE_PLURALS[t])} />}
          {province && (
            <ZoneLinks
              title={`Sectores de ${province.name}`}
              links={linksFor((sectors?.data ?? []).filter((s) => s.id !== sector?.id), zones, (s) => ({ ...page, sector: s }), (s) => s.name)}
            />
          )}
          <ZoneLinks
            title={province ? "Otras provincias" : "Por provincia"}
            links={linksFor(provinces.filter((p) => p.id !== province?.id), zones, (p) => ({ operation, province: p, type }), (p) => p.name)}
          />
        </div>
      </div>
    </main>
  );
}
