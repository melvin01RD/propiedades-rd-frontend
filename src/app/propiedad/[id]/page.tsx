import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { findProperty, getProperty, getProperties } from "@/services/properties";
import type { AmenityCategory } from "@/lib/api";
import PropertyGallery from "@/components/property/PropertyGallery";
import PropertyCard from "@/components/property/PropertyCard";
import FavoriteButton from "@/components/FavoriteButton";
import ContactCard from "@/components/property/ContactCard";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { formatPrice } from "@/lib/format";
import { AMENITY_CATEGORY_LABELS, OPERATION_LABELS, PROPERTY_TYPE_LABELS, STATUS_LABELS } from "@/lib/labels";

// ─── helpers ────────────────────────────────────────────────────────────────

// ─── metadata ───────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { data } = await getProperty((await params).id);
  if (!data) return { title: "Propiedad | PropiedadesRD" };

  // Vista previa al compartir en WhatsApp, Facebook, etc.
  const price = formatPrice(data.price, data.currency, data.operation_type);
  const place = [data.sector?.name, data.city].filter(Boolean).join(", ");
  const summary = `${PROPERTY_TYPE_LABELS[data.property_type]} en ${OPERATION_LABELS[data.operation_type].toLowerCase()} · ${place}`;
  const cover = data.images[0]?.cloudinary_url;
  return {
    title: `${data.title} | PropiedadesRD`,
    description: data.description?.slice(0, 160) || `${price} · ${summary}`,
    openGraph: {
      type: "website",
      locale: "es_DO",
      siteName: "PropiedadesRD",
      title: `${price} · ${data.title}`,
      description: summary,
      ...(cover && {
        images: [{ url: cloudinaryUrl(cover, "c_fill,f_jpg,h_630,q_auto,w_1200"), width: 1200, height: 630, alt: data.title }],
      }),
    },
    twitter: { card: cover ? "summary_large_image" : "summary" },
  };
}

// ─── page ────────────────────────────────────────────────────────────────────

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await findProperty(id);

  if (!property) {
    notFound();
  }

  const { data: similarData } = await getProperties({
    province_id: property.province.id,
    limit: 5,
  });

  const similar = (similarData?.items ?? [])
    .filter((p) => p.id !== id)
    .slice(0, 4);

  // Group amenities by category
  type AmenityGroup = { category: AmenityCategory; items: typeof property.amenities };
  const amenityGroups = property.amenities.reduce<AmenityGroup[]>((acc, amenity) => {
    const group = acc.find((g) => g.category === amenity.category);
    if (group) {
      group.items.push(amenity);
    } else {
      acc.push({ category: amenity.category, items: [amenity] });
    }
    return acc;
  }, []);

  const typeLabel = PROPERTY_TYPE_LABELS[property.property_type];
  const locationParts = [
    property.sector?.name,
    property.city,
    property.province.name,
    property.country,
  ].filter(Boolean);

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs text-text-secondary mb-6 flex items-center gap-1.5 flex-wrap"
        >
          <Link href="/" className="hover:text-primary transition-colors">
            Inicio
          </Link>
          <span aria-hidden>/</span>
          <Link href="/propiedades" className="hover:text-primary transition-colors">
            Propiedades
          </Link>
          <span aria-hidden>/</span>
          <Link
            href={`/propiedades?province_id=${property.province.id}`}
            className="hover:text-primary transition-colors"
          >
            {property.province.name}
          </Link>
          <span aria-hidden>/</span>
          <span className="text-text-primary line-clamp-1 max-w-[200px]">{property.title}</span>
        </nav>

        {property.can_edit && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-white border border-brand-100 rounded-xl px-4 py-3 text-sm">
            <p className="text-text-secondary">
              Esta propiedad es tuya. Estado:{" "}
              <strong className="text-text-primary">{STATUS_LABELS[property.status]}</strong>
              {(property.status === "draft" || property.status === "inactive") &&
                ". Solo tú puedes verla."}
            </p>
            <Link href={`/propiedad/${property.id}/editar`} className="font-medium text-primary hover:text-primary-dark">
              Editar
            </Link>
          </div>
        )}

        {/* A. Gallery */}
        <div className="mb-8">
          <PropertyGallery images={property.images} title={property.title} />
        </div>

        {/* B. Property header */}
        <div className="mb-10">
          <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
            <div className="flex-1 min-w-0">
              {/* Type badge */}
              <span className="inline-block text-xs font-medium bg-primary/10 text-primary px-2.5 py-1 rounded-full mb-3">
                {typeLabel}
              </span>
              {/* Title */}
              <h1 className="font-serif text-4xl text-brand-950 leading-tight mb-3">
                {property.title}
              </h1>
              {/* Price + operation */}
              <div className="flex items-center gap-3 flex-wrap">
                <p className="font-bold text-2xl text-primary">
                  {formatPrice(property.price, property.currency, property.operation_type)}
                </p>
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    property.operation_type === "sale"
                      ? "bg-brand-50 text-brand-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {property.operation_type === "sale" ? "En venta" : "En alquiler"}
                </span>
              </div>
            </div>

            {/* Favorite button */}
            <FavoriteButton propertyId={property.id} title={property.title} />
          </div>

          {/* Stats bar */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-5 border-t border-brand-100 text-sm text-text-secondary">
            {property.bedrooms !== null && (
              <span className="flex items-center gap-1.5">
                🛏{" "}
                <span>
                  <strong className="text-text-primary">{property.bedrooms}</strong>{" "}
                  {property.bedrooms === 1 ? "habitación" : "habitaciones"}
                </span>
              </span>
            )}
            {property.bathrooms !== null && (
              <span className="flex items-center gap-1.5">
                🚿{" "}
                <span>
                  <strong className="text-text-primary">{property.bathrooms}</strong>{" "}
                  {property.bathrooms === 1 ? "baño" : "baños"}
                </span>
              </span>
            )}
            {property.area_m2 !== null && (
              <span className="flex items-center gap-1.5">
                📐{" "}
                <span>
                  <strong className="text-text-primary">{property.area_m2}</strong> m²
                </span>
              </span>
            )}
            {property.parking_spots !== null && property.parking_spots > 0 && (
              <span className="flex items-center gap-1.5">
                🚗{" "}
                <span>
                  <strong className="text-text-primary">{property.parking_spots}</strong>{" "}
                  {property.parking_spots === 1 ? "parqueo" : "parqueos"}
                </span>
              </span>
            )}
            {property.year_built !== null && (
              <span className="flex items-center gap-1.5">
                🏗{" "}
                <span>
                  Construido en{" "}
                  <strong className="text-text-primary">{property.year_built}</strong>
                </span>
              </span>
            )}
          </div>
        </div>

        {/* C. Two-column layout */}
        <div className="flex flex-col lg:flex-row gap-8 mb-16">
          {/* Main content — 65% */}
          <div className="flex-1 min-w-0 space-y-10">
            {/* Description */}
            {property.description && (
              <section>
                <h2 className="font-serif text-2xl text-brand-950 mb-4">Descripción</h2>
                <p className="text-text-secondary leading-relaxed whitespace-pre-line">
                  {property.description}
                </p>
              </section>
            )}

            {/* E. Amenities */}
            {property.amenities.length > 0 && (
              <section>
                <h2 className="font-serif text-2xl text-brand-950 mb-5">Amenidades</h2>
                {amenityGroups.length > 1 ? (
                  <div className="space-y-6">
                    {amenityGroups.map(({ category, items }) => (
                      <div key={category}>
                        <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">
                          {AMENITY_CATEGORY_LABELS[category]}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {items.map((amenity) => (
                            <span
                              key={amenity.id}
                              className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-700 text-sm px-3 py-1.5 rounded-full border border-brand-100"
                            >
                              {amenity.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map((amenity) => (
                      <span
                        key={amenity.id}
                        className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-700 text-sm px-3 py-1.5 rounded-full border border-brand-100"
                      >
                        {amenity.name}
                      </span>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Location */}
            <section>
              <h2 className="font-serif text-2xl text-brand-950 mb-4">Ubicación</h2>
              <div className="text-text-secondary space-y-1 mb-4">
                {property.address && <p className="font-medium">{property.address}</p>}
                <p>{locationParts.join(", ")}</p>
              </div>
              {/* Map placeholder */}
              <div className="bg-brand-50 border border-brand-100 rounded-xl h-48 flex flex-col items-center justify-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#6366F1"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                  <line x1="9" y1="3" x2="9" y2="18" />
                  <line x1="15" y1="6" x2="15" y2="21" />
                </svg>
                <p className="text-sm text-text-secondary">Mapa interactivo próximamente</p>
              </div>
            </section>
          </div>

          {/* D. Sidebar — sticky agent card, 35% */}
          <aside className="lg:w-80 xl:w-96 shrink-0">
            <div className="lg:sticky lg:top-24">
              <ContactCard
                contact={property.contact}
                title={property.title}
                operationType={property.operation_type}
              />
            </div>
          </aside>
        </div>

        {/* F. Similar properties */}
        {similar.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-2xl text-brand-950">
                Propiedades similares en {property.province.name}
              </h2>
              <Link
                href={`/propiedades?province_id=${property.province.id}`}
                className="text-sm text-primary hover:text-primary-dark font-medium transition-colors hidden sm:block"
              >
                Ver más →
              </Link>
            </div>
            <div className="flex gap-5 overflow-x-auto pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6">
              {similar.map((p) => (
                <div key={p.id} className="w-72 shrink-0">
                  <PropertyCard {...p} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
