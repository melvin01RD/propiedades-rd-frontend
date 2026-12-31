/**
 * Dónde queda cada zona del catálogo.
 * Provincias: provinces.json, límites aproximados de Natural Earth (dominio público).
 * Sectores: no tienen coordenadas en el catálogo; se buscan en Mapbox.
 */
import provincesJson from "./provinces.json";
import { COUNTRY_BOUNDS, MAPBOX_TOKEN, around } from "@/lib/map";
import type { Bounds } from "@/lib/map";

export const PROVINCES_GEOJSON = provincesJson as unknown as GeoJSON.FeatureCollection<
  GeoJSON.MultiPolygon,
  { code: string; bounds: Bounds }
>;

export interface Zone {
  province?: { code: string; name: string };
  sector?: string;
}

export function provinceBounds(code: string | undefined): Bounds {
  return PROVINCES_GEOJSON.features.find((f) => f.properties.code === code)?.properties.bounds ?? COUNTRY_BOUNDS;
}

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

interface GeocodeFeature {
  geometry: { coordinates: [number, number] };
  properties: { name: string; bbox?: Bounds };
}

/** Solo acepta un lugar con ese nombre dentro de la provincia: mejor no moverse que ir a otro sitio. */
export function pickSector(features: GeocodeFeature[], sector: string, [west, south, east, north]: Bounds): Bounds | null {
  const margin = 0.03; // los límites de provincias son aproximados
  const wanted = plain(sector);
  const match = features.find(({ geometry, properties }) => {
    const [lng, lat] = geometry.coordinates;
    const name = plain(properties.name);
    return (
      (name.includes(wanted) || wanted.includes(name)) &&
      lng >= west - margin && lng <= east + margin && lat >= south - margin && lat <= north + margin
    );
  });
  if (!match) return null;
  const [longitude, latitude] = match.geometry.coordinates;
  return match.properties.bbox ?? around({ latitude, longitude });
}

const found = new Map<string, Bounds | null>();

export async function sectorBounds({ province, sector }: Zone): Promise<Bounds | null> {
  if (!province || !sector) return null;
  const key = `${province.code}/${sector}`;
  if (found.has(key)) return found.get(key)!;

  const area = provinceBounds(province.code);
  const params = new URLSearchParams({
    q: `${sector}, ${province.name}`,
    country: "do",
    language: "es",
    types: "neighborhood,locality,district,place",
    bbox: area.join(","),
    limit: "5",
    access_token: MAPBOX_TOKEN,
  });
  try {
    const response = await fetch(`https://api.mapbox.com/search/geocode/v6/forward?${params}`);
    if (!response.ok) return null;
    const { features } = (await response.json()) as { features: GeocodeFeature[] };
    const bounds = pickSector(features, sector, area);
    found.set(key, bounds);
    return bounds;
  } catch {
    return null; // sin red: el mapa se queda en la provincia
  }
}
