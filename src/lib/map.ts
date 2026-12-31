/** Configuración y utilidades del mapa que no dependen de mapbox-gl. */

/** oeste, sur, este, norte */
export type Bounds = [west: number, south: number, east: number, north: number];

export interface MapPosition {
  latitude: number;
  longitude: number;
}

const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN?.trim() ?? "";

/** Solo un token público (pk.) puede llegar al navegador; uno secreto (sk.) se ignora. */
export const MAPBOX_TOKEN = token.startsWith("pk.") ? token : "";

/** Sin token el sitio funciona igual, pero sin mapas. */
export const MAP_ENABLED = MAPBOX_TOKEN !== "";

export const COUNTRY_BOUNDS: Bounds = [-72.01, 17.47, -68.32, 19.94];

/** Zona de la URL ("oeste,sur,este,norte"); undefined si está dañada */
export function parseBbox(value: string): Bounds | undefined {
  const parts = value.split(",");
  const numbers = parts.map(Number);
  if (parts.length !== 4 || parts.some((p) => !p.trim()) || !numbers.every(Number.isFinite)) return undefined;
  const [west, south, east, north] = numbers;
  const valid = west >= -180 && west < east && east <= 180 && south >= -90 && south < north && north <= 90;
  return valid ? [west, south, east, north] : undefined;
}

/** 4 decimales son unos 10 metros: suficiente, y la URL queda corta */
export function formatBbox(bounds: Bounds): string {
  return bounds.map((n) => n.toFixed(4)).join(",");
}

export function around({ latitude, longitude }: MapPosition, degrees = 0.012): Bounds {
  return [longitude - degrees, latitude - degrees, longitude + degrees, latitude + degrees];
}

/** Rectángulo que contiene todos los puntos; null si no hay ninguno */
export function boundsOf(points: MapPosition[]): Bounds | null {
  if (points.length === 0) return null;
  const lngs = points.map((p) => p.longitude);
  const lats = points.map((p) => p.latitude);
  const box: Bounds = [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
  return box[0] === box[2] && box[1] === box[3] ? around(points[0]) : box;
}
