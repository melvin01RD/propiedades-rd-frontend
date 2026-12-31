/**
 * Páginas por zona: /comprar/santo-domingo/alma-rosa/apartamentos
 * Tras la operación van, en ese orden y todos opcionales: provincia, sector y tipo.
 */
import type { OperationType, PropertyType, ProvinceResponse, SectorResponse, ZoneCount } from "@/lib/api";

export const OPERATION_PATHS: Record<OperationType, string> = { sale: "/comprar", rent: "/alquilar" };

export const TYPE_PLURALS: Record<PropertyType, string> = {
  apartment: "Apartamentos",
  house: "Casas",
  villa: "Villas",
  penthouse: "Penthouses",
  townhouse: "Townhouses",
  room: "Habitaciones",
  land: "Terrenos",
  farm: "Fincas",
  commercial: "Locales comerciales",
  office: "Oficinas",
  warehouse: "Naves industriales",
  building: "Edificios",
};

export function slugify(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export interface ZonePage {
  operation: OperationType;
  province?: ProvinceResponse;
  sector?: SectorResponse;
  type?: PropertyType;
}

export function zonePath({ operation, province, sector, type }: ZonePage): string {
  const parts = [province?.name, province && sector?.name, type && TYPE_PLURALS[type]];
  return [OPERATION_PATHS[operation], ...parts.filter((p): p is string => Boolean(p)).map(slugify)].join("/");
}

function typeFromSlug(slug: string | undefined): PropertyType | undefined {
  return (Object.keys(TYPE_PLURALS) as PropertyType[]).find((type) => slugify(TYPE_PLURALS[type]) === slug);
}

/** null: esa dirección no existe */
export async function resolveZone(
  operation: OperationType,
  segments: string[],
  provinces: ProvinceResponse[],
  getSectors: (provinceId: number) => Promise<SectorResponse[]>
): Promise<ZonePage | null> {
  const rest = [...segments];
  const type = typeFromSlug(rest.at(-1));
  if (type) rest.pop();
  if (rest.length > 2) return null;

  const province = provinces.find((p) => slugify(p.name) === rest[0]);
  if (rest[0] && !province) return null;
  if (!province || !rest[1]) return { operation, province, type };

  const sector = (await getSectors(province.id)).find((s) => slugify(s.name) === rest[1]);
  return sector ? { operation, province, sector, type } : null;
}

/** "Apartamentos en venta en Alma Rosa, Santo Domingo" */
export function zoneTitle({ operation, province, sector, type }: ZonePage): string {
  const what = type ? TYPE_PLURALS[type] : "Propiedades";
  const where = [sector?.name, province?.name ?? "República Dominicana"].filter(Boolean).join(", ");
  return `${what} en ${operation === "sale" ? "venta" : "alquiler"} en ${where}`;
}

/** Suma los anuncios que cumplen lo indicado */
export function countIn(zones: ZoneCount[], page: Partial<ZonePage>): number {
  return zones.reduce(
    (total, z) =>
      (!page.operation || z.operation_type === page.operation) &&
      (!page.province || z.province_id === page.province.id) &&
      (!page.sector || z.sector_id === page.sector.id) &&
      (!page.type || z.property_type === page.type)
        ? total + z.count
        : total,
    0
  );
}

export interface ZoneLink {
  label: string;
  href: string;
  count: number;
}

/** Solo las opciones con anuncios, de más a menos: ningún enlace lleva a una página vacía */
export function linksFor<T>(items: T[], zones: ZoneCount[], page: (item: T) => ZonePage, label: (item: T) => string): ZoneLink[] {
  return items
    .map((item) => ({ label: label(item), href: zonePath(page(item)), count: countIn(zones, page(item)) }))
    .filter((link) => link.count > 0)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "es"));
}
