import Image from "next/image";
import Link from "next/link";
import type { PropertyListItem } from "@/lib/api";
import { formatArea, formatPrice, plural } from "@/lib/format";
import Icon from "@/components/ui/Icon";
import { PROPERTY_TYPE_LABELS } from "@/lib/labels";
import FavoriteButton from "./FavoriteButton";

export default function PropertyCard({
  id,
  title,
  price,
  currency,
  operation_type,
  province,
  sector,
  bedrooms,
  bathrooms,
  area_m2,
  cover_image,
  property_type,
  is_direct,
  documents_reviewed,
}: PropertyListItem) {
  const typeLabel = PROPERTY_TYPE_LABELS[property_type];
  const operationLabel = operation_type === "sale" ? "venta" : "alquiler";
  const locationLabel = sector ? `${sector.name}, ${province.name}` : province.name;

  return (
    <Link
      href={`/propiedad/${id}`}
      data-property-id={id}
      className="group block border border-brand-100 rounded-2xl overflow-hidden bg-white hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      {/* Image */}
      <div className="relative aspect-video w-full">
        {cover_image ? (
          <Image
            src={cover_image}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-brand-50 flex items-center justify-center text-sm text-text-secondary">
            Sin fotos
          </div>
        )}
        <span className="absolute top-3 left-3 bg-primary text-white text-xs font-medium px-2.5 py-1 rounded-full">
          {typeLabel}
        </span>
        <FavoriteButton isFavorite={false} title={title} />
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="font-serif text-xl text-primary mb-1">
          {formatPrice(price, currency, operation_type)}
        </p>

        <span
          className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-2 ${
            operation_type === "sale"
              ? "bg-brand-50 text-brand-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          En {operationLabel}
        </span>
        {is_direct && (
          <span className="inline-block ml-1.5 text-xs font-medium px-2 py-0.5 rounded-full mb-2 bg-green-50 text-green-800">
            Trato directo
          </span>
        )}

        {documents_reviewed && (
          <span className="flex items-center gap-1 mb-2 text-xs font-medium text-brand-700">
            <Icon name="shield" size={14} />
            Documentos revisados
          </span>
        )}

        <h3 className="text-sm font-semibold text-text-primary line-clamp-2 mb-1">
          {title}
        </h3>

        <p className="text-xs text-text-secondary mb-3">{locationLabel}</p>

        <div className="flex items-center gap-4 pt-3 border-t border-brand-100 text-xs text-text-secondary">
          {bedrooms !== null && (
            <span className="flex items-center gap-1.5"><Icon name="bed" size={15} />{bedrooms} hab.</span>
          )}
          {bathrooms !== null && (
            <span className="flex items-center gap-1.5"><Icon name="bath" size={15} />{bathrooms} {plural(bathrooms, "baño", "baños")}</span>
          )}
          {area_m2 !== null && (
            <span className="flex items-center gap-1.5"><Icon name="area" size={15} />{formatArea(area_m2)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
