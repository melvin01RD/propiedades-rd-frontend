import Link from "next/link";
import PropertyCard from "@/components/property/PropertyCard";
import ZoneLinks from "@/components/zones/ZoneLinks";
import type { OperationType, PropertyType, ZoneCount } from "@/lib/api";
import { TYPE_PLURALS, countIn, linksFor } from "@/lib/zonePages";
import type { ZoneLink } from "@/lib/zonePages";
import { getProvinces } from "@/services/catalogs";
import { getProperties, getZones } from "@/services/properties";

const quickSearches = [
  { label: "Apartamentos en venta", href: "/propiedades?property_type=apartment&operation_type=sale" },
  { label: "Casas en venta", href: "/propiedades?property_type=house&operation_type=sale" },
  { label: "Apartamentos en alquiler", href: "/propiedades?property_type=apartment&operation_type=rent" },
  { label: "Terrenos", href: "/propiedades?property_type=land" },
  { label: "Villas", href: "/propiedades?property_type=villa" },
];

const types = (zones: ZoneCount[]): ZoneLink[] =>
  (Object.keys(TYPE_PLURALS) as PropertyType[])
    .map((type) => ({ label: TYPE_PLURALS[type], href: `/propiedades?property_type=${type}`, count: countIn(zones, { type }) }))
    .filter((link) => link.count > 0)
    .sort((a, b) => b.count - a.count);

export default async function HomePage() {
  const [{ data: featuredData }, { data: zones }, { data: provinces }] = await Promise.all([
    getProperties({ is_featured: true, limit: 6 }),
    getZones(),
    getProvinces(),
  ]);
  const counts = zones ?? [];
  const total = countIn(counts, {});
  const byProvince = (operation: OperationType) =>
    linksFor(provinces ?? [], counts, (province) => ({ operation, province }), (p) => p.name).slice(0, 12);
  const featured = featuredData?.items ?? [];

  return (
    <div className="bg-white">
      {/* ── Hero ── */}
      <section className="bg-gradient-to-b from-brand-50 to-white border-b border-brand-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16 text-center">

          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 bg-white border border-brand-100 rounded-full px-4 py-1.5 mb-6 shadow-sm">
            <span className="text-base">🇩🇴</span>
            <span className="text-xs font-medium text-text-secondary">
              Compra, vende y alquila en República Dominicana
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.75rem] text-brand-950 leading-tight max-w-3xl mx-auto">
            Encuentra tu próxima{" "}
            <span className="text-primary">propiedad ideal</span>{" "}
            en República Dominicana
          </h1>

          <p className="mt-5 text-lg text-text-secondary max-w-xl mx-auto leading-relaxed">
            Busca por provincia, precio y tipo de propiedad, y contacta directo a
            quien publica.
          </p>

          {/* Search bar */}
          <form action="/propiedades" role="search" className="mt-8 flex flex-col sm:flex-row items-stretch gap-3 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                name="q"
                maxLength={100}
                aria-label="Buscar propiedades"
                placeholder="Ej. apartamento en Naco"
                className="w-full h-full pl-10 pr-4 py-3.5 text-base sm:text-sm border border-brand-100 rounded-xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="px-8 py-3.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dark transition-colors text-center shadow-sm shrink-0"
            >
              Buscar
            </button>
          </form>

          {/* Quick tags */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {quickSearches.map((tag) => (
              <Link
                key={tag.href}
                href={tag.href}
                className="text-xs px-3 py-1.5 bg-white border border-brand-100 rounded-full text-text-secondary hover:border-primary hover:text-primary transition-colors"
              >
                {tag.label}
              </Link>
            ))}
          </div>

          {/* Total real de propiedades activas */}
          {total > 0 && (
            <p className="mt-10 text-sm text-text-secondary">
              <strong className="text-brand-950">{total.toLocaleString("es-DO")}</strong>{" "}
              {total === 1 ? "propiedad disponible" : "propiedades disponibles"}
            </p>
          )}
        </div>
      </section>

      {/* ── Featured properties ── */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="font-serif text-3xl text-brand-950">
                Propiedades destacadas
              </h2>
            </div>
            <Link
              href="/propiedades"
              className="text-sm text-primary hover:text-primary-dark font-medium transition-colors hidden sm:inline-flex items-center gap-1"
            >
              Ver todas
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map((property) => (
              <PropertyCard key={property.id} {...property} />
            ))}
          </div>

          {/* Mobile CTA */}
          <div className="text-center mt-8 sm:hidden">
            <Link
              href="/propiedades"
              className="inline-block px-6 py-3 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dark transition-colors"
            >
              Ver todas las propiedades
            </Link>
          </div>
        </section>
      )}

      {total > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 pt-4 space-y-8">
          <ZoneLinks title="Comprar por provincia" links={byProvince("sale")} />
          <ZoneLinks title="Alquilar por provincia" links={byProvince("rent")} />
          <ZoneLinks title="Por tipo" links={types(counts)} />
        </div>
      )}
    </div>
  );
}
