/** Capas del mapa de búsqueda: provincias, grupos y etiquetas de precio. */
import type { GeoJSONSource, Map as MapboxMap } from "mapbox-gl";
import type { PropertyMapPoint } from "@/lib/api";
import { formatShortPrice } from "@/lib/format";
import { PROVINCES_GEOJSON } from "@/lib/geo/zones";

export const LAYERS = { provinces: "provinces-fill", clusters: "clusters", prices: "prices" } as const;

const PRIMARY = "#4338CA";
const DARK = "#1E1B4B";
const FONT = ["DIN Pro Bold", "Arial Unicode MS Bold"];

/** Por encima de este zoom ya no se agrupan */
const CLUSTER_MAX_ZOOM = 14;

/** Etiqueta redondeada que se estira según el texto */
function pill(color: string) {
  const [width, height, radius] = [80, 56, 24];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.beginPath();
  context.roundRect(3, 3, width - 6, height - 6, radius);
  context.fillStyle = color;
  context.fill();
  context.lineWidth = 4;
  context.strokeStyle = "#FFFFFF";
  context.stroke();
  return context.getImageData(0, 0, width, height);
}

const PILL_OPTIONS = {
  pixelRatio: 2,
  stretchX: [[30, 50]] as [number, number][],
  stretchY: [[27, 29]] as [number, number][],
  content: [20, 12, 60, 44] as [number, number, number, number],
};

export function toGeoJson(points: PropertyMapPoint[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: points.map((point) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [point.longitude, point.latitude] },
      properties: { id: point.id, price: formatShortPrice(point.price, point.currency) },
    })),
  };
}

export function setPoints(map: MapboxMap, source: "points" | "active", points: PropertyMapPoint[]) {
  map.getSource<GeoJSONSource>(source)?.setData(toGeoJson(points));
}

export function selectProvince(map: MapboxMap, code: string | undefined) {
  map.setFilter("province-line", ["==", ["get", "code"], code ?? ""]);
  // Sin provincia elegida se puede tocar cualquiera; con una, las demás
  map.setFilter(LAYERS.provinces, ["!=", ["get", "code"], code ?? ""]);
}

export function addSearchLayers(map: MapboxMap) {
  map.addImage("pill", pill(PRIMARY), PILL_OPTIONS);
  map.addImage("pill-active", pill(DARK), PILL_OPTIONS);

  map.addSource("provinces", { type: "geojson", data: PROVINCES_GEOJSON, generateId: true });
  map.addSource("points", { type: "geojson", data: toGeoJson([]), cluster: true, clusterRadius: 48, clusterMaxZoom: CLUSTER_MAX_ZOOM });
  map.addSource("active", { type: "geojson", data: toGeoJson([]) });

  // Los límites son aproximados: solo se usan de lejos
  map.addLayer({
    id: LAYERS.provinces,
    type: "fill",
    source: "provinces",
    maxzoom: 9.5,
    paint: {
      "fill-color": PRIMARY,
      "fill-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.22, 0.05],
      "fill-outline-color": PRIMARY,
    },
  });
  map.addLayer({
    id: "province-line",
    type: "line",
    source: "provinces",
    maxzoom: 11,
    paint: { "line-color": PRIMARY, "line-width": 2, "line-opacity": 0.7 },
  });

  map.addLayer({
    id: LAYERS.clusters,
    type: "circle",
    source: "points",
    filter: ["has", "point_count"],
    paint: {
      "circle-color": PRIMARY,
      "circle-stroke-color": "#FFFFFF",
      "circle-stroke-width": 3,
      "circle-radius": ["step", ["get", "point_count"], 18, 10, 23, 50, 29],
    },
  });
  map.addLayer({
    id: "cluster-count",
    type: "symbol",
    source: "points",
    filter: ["has", "point_count"],
    layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": FONT, "text-size": 14, "text-allow-overlap": true },
    paint: { "text-color": "#FFFFFF" },
  });

  for (const [id, source, image] of [[LAYERS.prices, "points", "pill"], ["price-active", "active", "pill-active"]]) {
    map.addLayer({
      id,
      type: "symbol",
      source,
      filter: ["!", ["has", "point_count"]],
      layout: {
        "icon-image": image,
        "icon-text-fit": "both",
        "icon-allow-overlap": true,
        "text-field": ["get", "price"],
        "text-font": FONT,
        "text-size": 13,
        "text-allow-overlap": true,
      },
      paint: { "text-color": "#FFFFFF" },
    });
  }
}
