import type { MetadataRoute } from "next";
import type { OperationType, SectorResponse } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import { zonePath } from "@/lib/zonePages";
import { getProvinces, getSectors } from "@/services/catalogs";
import { getSitemapData, getZones } from "@/services/properties";

// Depende de los anuncios del momento; al compilar la API puede no estar disponible
export const dynamic = "force-dynamic";

/** Solo páginas con anuncios: /comprar, provincia, sector y cada tipo dentro de ellos */
async function zonePaths(): Promise<string[]> {
  const [{ data: zones }, { data: provinces }] = await Promise.all([getZones(), getProvinces()]);
  if (!zones?.length || !provinces) return [];

  const used = provinces.filter((p) => zones.some((z) => z.province_id === p.id));
  const sectors = new Map<number, SectorResponse>();
  for (const { data } of await Promise.all(used.map((p) => getSectors(p.id)))) {
    data?.forEach((sector) => sectors.set(sector.id, sector));
  }

  const paths = new Set<string>();
  for (const { operation_type, province_id, sector_id, property_type: type } of zones) {
    const operation: OperationType = operation_type;
    const province = used.find((p) => p.id === province_id);
    const sector = sector_id ? sectors.get(sector_id) : undefined;
    paths.add(zonePath({ operation }));
    paths.add(zonePath({ operation, type }));
    if (!province) continue;
    paths.add(zonePath({ operation, province }));
    paths.add(zonePath({ operation, province, type }));
    if (!sector) continue;
    paths.add(zonePath({ operation, province, sector }));
    paths.add(zonePath({ operation, province, sector, type }));
  }
  return [...paths].sort();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ data, error }, zones] = await Promise.all([getSitemapData(), zonePaths()]);
  // Un sitemap vacío le diría a Google que las páginas ya no existen
  if (!data) throw new Error(error?.message);
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/propiedades` },
    { url: `${SITE_URL}/calculadora` },
    ...zones.map((path) => ({ url: SITE_URL + path })),
    ...data.agents.map((id) => ({ url: `${SITE_URL}/agente/${id}` })),
    ...data.properties.map(({ id, updated_at }) => ({ url: `${SITE_URL}/propiedad/${id}`, lastModified: updated_at })),
  ];
}
