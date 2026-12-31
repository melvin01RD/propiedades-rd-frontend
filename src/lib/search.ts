/**
 * Filtros de /propiedades. La URL es la única fuente: así una búsqueda se puede
 * compartir, guardar y recorrer con el botón Atrás.
 */
import { OPERATION_LABELS, PROPERTY_TYPE_LABELS } from "@/lib/labels";
import { parseBbox } from "@/lib/map";
import type { Currency, OperationType, PropertyFilters, PropertyType } from "@/lib/api";

export type RawSearchParams = Record<string, string | string[] | undefined>;

export const SORT_OPTIONS = [
  { value: "created_at_desc", label: "Más recientes" },
  { value: "price_asc", label: "Menor precio" },
  { value: "price_desc", label: "Mayor precio" },
  { value: "area_desc", label: "Mayor área" },
] as const;

const DEFAULT_SORT = SORT_OPTIONS[0].value;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** undefined si no es un número dentro del rango; un filtro dañado se ignora */
function number(value: string | string[] | undefined, max: number, integer = true) {
  const raw = first(value);
  if (!raw) return undefined;
  const parsed = Number(raw);
  const valid = parsed > 0 && parsed <= max && (!integer || Number.isInteger(parsed));
  return valid ? parsed : undefined;
}

export function parseFilters(params: RawSearchParams): PropertyFilters {
  const operation = first(params.operation_type);
  const type = first(params.property_type);
  const currency = first(params.currency);
  const sort = first(params.order_by);
  const provinceId = number(params.province_id, 100_000);
  const slugs = params.amenity_slugs;
  const bbox = first(params.bbox);

  return {
    q: first(params.q).slice(0, 100) || undefined,
    operation_type: operation in OPERATION_LABELS ? (operation as OperationType) : undefined,
    property_type: type in PROPERTY_TYPE_LABELS ? (type as PropertyType) : undefined,
    currency: currency === "USD" || currency === "DOP" ? (currency as Currency) : undefined,
    price_min: number(params.price_min, 1e13, false),
    price_max: number(params.price_max, 1e13, false),
    province_id: provinceId,
    // Un sector sin su provincia no se podría mostrar en el formulario
    sector_id: provinceId ? number(params.sector_id, 1_000_000) : undefined,
    // La provincia elegida manda sobre la zona del mapa
    bbox: !provinceId && parseBbox(bbox) ? bbox : undefined,
    bedrooms_min: number(params.bedrooms_min, 50),
    bathrooms_min: number(params.bathrooms_min, 50),
    area_min: number(params.area_min, 1e8, false),
    area_max: number(params.area_max, 1e8, false),
    furnished: first(params.furnished) === "true" || undefined,
    maintenance_included: first(params.maintenance_included) === "true" || undefined,
    direct: first(params.direct) === "true" || undefined,
    amenity_slugs: (Array.isArray(slugs) ? slugs : slugs ? [slugs] : []).filter(Boolean).slice(0, 50),
    order_by: SORT_OPTIONS.some((o) => o.value === sort) ? sort : undefined,
    page: number(params.page, 1_000_000),
  };
}

/** Lo mismo a partir del texto de la URL, sin el "?" */
export function fromQuery(query: string): PropertyFilters {
  const search = new URLSearchParams(query);
  return parseFilters(Object.fromEntries([...search.keys()].map((key) => [key, search.getAll(key)])));
}

/** Al cambiar cualquier filtro se vuelve a la página 1, salvo que se indique otra. */
export function searchHref(filters: PropertyFilters, changes: PropertyFilters = {}): string {
  const merged = { ...filters, page: undefined, ...changes };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
    else if (value !== undefined && value !== "") params.set(key, String(value));
  }
  if (params.get("page") === "1") params.delete("page");
  if (params.get("order_by") === DEFAULT_SORT) params.delete("order_by");
  const query = params.toString();
  return `/propiedades${query ? `?${query}` : ""}`;
}

/** Filtros a partir del formulario. La moneda solo importa si hay un precio. */
export function filtersFromForm(form: FormData): PropertyFilters {
  const params: RawSearchParams = {};
  form.forEach((_, key) => {
    params[key] = form.getAll(key).map(String);
  });
  const filters = parseFilters(params);
  if (filters.price_min === undefined && filters.price_max === undefined) filters.currency = undefined;
  return filters;
}

export function countFilters(filters: PropertyFilters): number {
  const { amenity_slugs, ...rest } = filters;
  const notCounted = ["page", "order_by", "currency"];
  const active = Object.entries(rest).filter(([key, v]) => v !== undefined && !notCounted.includes(key));
  return active.length + (amenity_slugs?.length ?? 0);
}

/** Páginas a mostrar alrededor de la actual; null es un salto ("…") */
export function pageNumbers(current: number, total: number): (number | null)[] {
  const wanted = [1, current - 1, current, current + 1, total].filter((p) => p >= 1 && p <= total);
  const pages = Array.from(new Set(wanted)).sort((a, b) => a - b);
  return pages.flatMap((p, i) => {
    const gap = i > 0 ? p - pages[i - 1] : 1;
    if (gap === 2) return [p - 1, p];
    return gap > 2 ? [null, p] : [p];
  });
}
