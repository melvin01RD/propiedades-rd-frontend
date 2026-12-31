import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { findProperty, getProperty, getProperties } from "@/services/properties";
import type { AmenityCategory } from "@/lib/api";
import PropertyGallery from "@/components/property/PropertyGallery";
import PropertyCard from "@/components/property/PropertyCard";
import FavoriteButton from "@/components/FavoriteButton";
import LoanCalculator from "@/components/property/LoanCalculator";
import ContactCard from "@/components/property/ContactCard";
import PropertyLocation from "@/components/map/PropertyLocation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import type { Crumb } from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/ui/JsonLd";
import { SITE_URL } from "@/lib/site";
import { zonePath } from "@/lib/zonePages";
import type { ZonePage } from "@/lib/zonePages";
import { cloudinaryUrl } from "@/lib/cloudinary";
import ReportButton from "@/components/property/ReportButton";
import ShareButton from "@/components/property/ShareButton";
import { daysAgo, formatArea, formatPrice, plural } from "@/lib/format";
import Icon from "@/components/ui/Icon";
import type { IconName } from "@/components/ui/Icon";
import { AMENITY_CATEGORY_LABELS, OPERATION_LABELS, PROPERTY_TYPE_LABELS, STATUS_LABELS } from "@/lib/labels";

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
    alternates: { canonical: `/propiedad/${data.id}` },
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

  const { bedrooms, bathrooms, area_m2, parking_spots, year_built } = property;
  const facts: { icon: IconName; value: React.ReactNode; label: string }[] = [];
  if (bedrooms !== null) facts.push({ icon: "bed", value: bedrooms, label: plural(bedrooms, "habitación", "habitaciones") });
  if (bathrooms !== null) facts.push({ icon: "bath", value: bathrooms, label: plural(bathrooms, "baño", "baños") });
  if (area_m2 !== null) facts.push({ icon: "area", value: formatArea(area_m2), label: "" });
  if (parking_spots) facts.push({ icon: "car", value: parking_spots, label: plural(parking_spots, "parqueo", "parqueos") });
  if (property.floors) facts.push({ icon: "stairs", value: property.floors, label: plural(property.floors, "nivel", "niveles") });
  if (property.furnished !== null) facts.push({ icon: "sofa", value: property.furnished ? "Amueblado" : "Sin amueblar", label: "" });
  if (property.maintenance_included) facts.push({ icon: "wallet", value: "Incluido", label: "el mantenimiento" });
  if (property.maintenance_fee) {
    facts.push({ icon: "wallet", value: `${formatPrice(property.maintenance_fee, property.maintenance_currency)}/mes`, label: "de mantenimiento" });
  }
  if (year_built !== null) facts.push({ icon: "calendar", value: year_built, label: "año de construcción" });

  const zone: ZonePage = { operation: property.operation_type, province: property.province };
  const crumbs: Crumb[] = [
    { label: "Inicio", href: "/" },
    { label: property.province.name, href: zonePath(zone) },
    ...(property.sector ? [{ label: property.sector.name, href: zonePath({ ...zone, sector: property.sector }) }] : []),
    { label: property.title },
  ];
  const listing = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    url: `${SITE_URL}/propiedad/${property.id}`,
    ...(property.description && { description: property.description }),
    ...(property.published_at && { datePosted: property.published_at }),
    ...(property.images.length > 0 && { image: property.images.slice(0, 5).map((image) => image.cloudinary_url) }),
    offers: {
      "@type": "Offer",
      price: Number(property.price),
      priceCurrency: property.currency,
      availability: `https://schema.org/${property.status === "active" ? "InStock" : "SoldOut"}`,
    },
  };

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <Breadcrumbs items={crumbs} />
        <JsonLd data={listing} />

        {property.suspension_reason && (
          <p role="alert" className="mb-4 px-4 py-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl break-words">
            <strong>Este anuncio está suspendido y nadie más puede verlo.</strong> Motivo: {property.suspension_reason}
          </p>
        )}
        {property.can_edit && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-white border border-brand-100 rounded-xl px-4 py-3 text-sm">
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
        <div className="mb-6">
          <PropertyGallery images={property.images} title={property.title} />
        </div>

        {/* B. Property header */}
        <div className="mb-10">
          <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
            <div className="basis-full sm:basis-0 sm:flex-1 min-w-0">
              {/* Type badge */}
              <span className="inline-block text-xs font-medium bg-primary/10 text-primary px-2.5 py-1 rounded-full mb-3">
                {typeLabel}
              </span>
              {property.is_direct && (
                <span className="inline-block ml-2 text-xs font-medium bg-green-50 text-green-800 px-2.5 py-1 rounded-full mb-3">
                  Trato directo con el propietario
                </span>
              )}
              {property.documents_reviewed && (
                <span className="inline-flex items-center gap-1 ml-2 mb-3 px-2.5 py-1 text-xs font-medium text-brand-700 bg-brand-50 rounded-full">
                  <Icon name="shield" size={14} />
                  Documentos revisados
                </span>
              )}
              {/* Title */}
              <h1 className="font-serif text-3xl sm:text-4xl text-brand-950 leading-tight mb-3 break-words">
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
                {property.published_at && (
                  <span className="text-sm text-text-secondary">Publicado {daysAgo(property.published_at)}</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <ShareButton title={property.title} path={`/propiedad/${property.id}`} />
              <FavoriteButton propertyId={property.id} title={property.title} />
            </div>
          </div>

          {/* Stats bar */}
          <ul className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-5 border-t border-brand-100 text-sm text-text-secondary">
            {facts.map(({ icon, value, label }) => (
              <li key={icon} className="flex items-center gap-2">
                <Icon name={icon} size={20} className="text-primary" />
                <span>
                  <strong className="text-text-primary">{value}</strong> {label}
                </span>
              </li>
            ))}
          </ul>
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

            {property.documents_reviewed && (
              <section className="flex gap-4 p-5 bg-white border border-brand-100 rounded-2xl">
                <Icon name="shield" size={28} className="text-primary" />
                <div>
                  <h2 className="font-semibold text-text-primary">Documentos revisados</h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    Vimos los documentos que presentó quien publica. Antes de pagar, confírmalos con un abogado y en el Registro de Títulos.
                  </p>
                </div>
              </section>
            )}

            {/* Location */}
            <section>
              <h2 className="font-serif text-2xl text-brand-950 mb-4">Ubicación</h2>
              <div className="text-text-secondary space-y-1">
                {property.address && <p className="font-medium">{property.address}</p>}
                <p>{locationParts.join(", ")}</p>
              </div>
              {property.latitude !== null && property.longitude !== null && (
                <PropertyLocation latitude={property.latitude} longitude={property.longitude} />
              )}
            </section>

            {property.operation_type === "sale" && (
              <section>
                <h2 className="font-serif text-2xl text-brand-950 mb-4">¿Cuánto pagarías al mes?</h2>
                <LoanCalculator price={Number(property.price)} currency={property.currency} />
              </section>
            )}
          </div>

          {/* D. Sidebar — sticky agent card, 35% */}
          <aside className="lg:w-80 xl:w-96 shrink-0">
            <div className="lg:sticky lg:top-24">
              <ContactCard
                contact={property.contact}
                title={property.title}
                operationType={property.operation_type}
              />
              {!property.can_edit && (
                <div className="mt-4 text-center"><ReportButton propertyId={property.id} /></div>
              )}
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
