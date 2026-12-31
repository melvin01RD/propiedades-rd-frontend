import Image from "next/image";
import Link from "next/link";
import type { PropertyMapPoint } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { OPERATION_LABELS, PROPERTY_TYPE_LABELS } from "@/lib/labels";

/** Contenido de la ventanita del mapa. Si hay varias en el mismo punto, en filas compactas. */
export default function PointCards({ points }: { points: PropertyMapPoint[] }) {
  const compact = points.length > 1;
  return (
    <ul className="max-h-72 overflow-y-auto space-y-3 font-sans">
      {points.map((point) => (
        <li key={point.id}>
          <Link href={`/propiedad/${point.id}`} className={`group ${compact ? "flex gap-3" : "block"} w-56 text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg`}>
            {point.cover_image && (
              <span className={`relative block shrink-0 rounded-lg overflow-hidden bg-brand-50 ${compact ? "w-20 h-16" : "h-28 mb-2"}`}>
                <Image src={point.cover_image} alt="" fill sizes={compact ? "80px" : "224px"} className="object-cover" />
              </span>
            )}
            <span className="block min-w-0">
              <span className="block text-base font-bold text-primary">
                {formatPrice(point.price, point.currency, point.operation_type)}
              </span>
              <span className="block text-sm font-medium line-clamp-2 group-hover:text-primary">{point.title}</span>
              <span className="block text-xs text-text-secondary">
                {PROPERTY_TYPE_LABELS[point.property_type]} · {OPERATION_LABELS[point.operation_type]}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
