/** Una alerta es una búsqueda guardada: los mismos filtros, sin orden ni página. */
import type { AlertFilters, PropertyFilters } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { OPERATION_LABELS, PROPERTY_TYPE_LABELS } from "@/lib/labels";

export const ALERT_NAME_MAX = 100;

export function toAlertFilters(filters: PropertyFilters): AlertFilters {
  const { order_by, page, limit, is_featured, parking_spots_min, agent_id, ...search } = filters;
  void [order_by, page, limit, is_featured, parking_spots_min, agent_id];
  return search;
}

interface SearchNames {
  province?: string;
  sector?: string;
  amenities?: string[];
}

function range(min: string | undefined, max: string | undefined): string | null {
  if (min && max) return `de ${min} a ${max}`;
  if (min) return `desde ${min}`;
  return max ? `hasta ${max}` : null;
}

/** "Apartamento en venta en Alma Rosa, Santo Domingo, hasta US$200,000" */
export function describeSearch(filters: AlertFilters, { province, sector, amenities = [] }: SearchNames = {}): string {
  const { currency = "USD" } = filters;
  const price = (value?: number) => (value === undefined ? undefined : formatPrice(String(value), currency));
  const area = (value?: number) => (value === undefined ? undefined : `${value.toLocaleString("es-DO")} m²`);

  let what = filters.property_type ? PROPERTY_TYPE_LABELS[filters.property_type] : "Propiedades";
  if (filters.operation_type) what += ` en ${OPERATION_LABELS[filters.operation_type].toLowerCase()}`;
  const place = [sector, province].filter(Boolean).join(", ");
  if (place) what += ` en ${place}`;
  else if (filters.bbox) what += " en una zona del mapa";

  const parts = [
    what,
    filters.q && `“${filters.q}”`,
    range(price(filters.price_min), price(filters.price_max)),
    filters.bedrooms_min && `${filters.bedrooms_min}+ hab.`,
    filters.bathrooms_min && `${filters.bathrooms_min}+ baños`,
    range(area(filters.area_min), area(filters.area_max)),
    filters.furnished && "amueblado",
    filters.maintenance_included && "mantenimiento incluido",
    filters.direct && "trato directo",
    ...amenities,
  ];
  return parts.filter(Boolean).join(", ");
}

/** El nombre propuesto, dentro del límite de la API */
export function suggestedName(description: string): string {
  return description.length <= ALERT_NAME_MAX ? description : `${description.slice(0, ALERT_NAME_MAX - 1).trimEnd()}…`;
}
