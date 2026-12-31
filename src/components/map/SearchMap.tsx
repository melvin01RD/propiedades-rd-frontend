"use client";

import { useEffect, useEffectEvent, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import mapboxgl from "mapbox-gl";
import type { GeoJSONSource } from "mapbox-gl";
import MapCanvas from "./MapCanvas";
import PointCards from "./PointCards";
import { LAYERS, addSearchLayers, selectProvince, setPoints } from "./searchLayers";
import { provinceBounds, sectorBounds } from "@/lib/geo/zones";
import type { Zone } from "@/lib/geo/zones";
import { boundsOf, formatBbox, parseBbox } from "@/lib/map";
import type { Bounds } from "@/lib/map";
import { searchHref } from "@/lib/search";
import type { PropertyFilters, PropertyMapPoint, PropertyMapResponse, ProvinceResponse } from "@/lib/api";

export interface SearchMapProps {
  data: PropertyMapResponse | null;
  filters: PropertyFilters;
  provinces: ProvinceResponse[];
  zone: Zone;
  /** Propiedad señalada en la lista */
  activeId: string | null;
}

function summary(data: PropertyMapResponse | null): string {
  if (!data) return "No pudimos cargar las propiedades del mapa.";
  const { items, total, without_location: missing } = data;
  if (total === 0) {
    return missing > 0 ? "Ninguna de estas propiedades tiene su punto en el mapa." : "No hay propiedades aquí.";
  }
  const shown = items.length < total ? `Las ${items.length} más recientes de ${total}` : `${total} en el mapa`;
  return missing > 0 ? `${shown} · ${missing} sin ubicación` : shown;
}

export default function SearchMap({ data, filters, provinces, zone, activeId }: SearchMapProps) {
  const router = useRouter();
  const [map, setMap] = useState<mapboxgl.Map | null>(null);
  const [moved, setMoved] = useState(false);
  const [searching, startSearch] = useTransition();
  const [selected, setSelected] = useState<PropertyMapPoint[]>([]);
  const [popupNode] = useState(() => document.createElement("div"));
  const popup = useRef<mapboxgl.Popup | null>(null);
  const searchedHere = useRef<string | null>(null); // el mapa ya está en esa zona
  const points = data?.items;
  const { bbox } = filters;
  const code = zone.province?.code;
  const provinceName = zone.province?.name;
  const { sector } = zone;

  function handleReady(ready: mapboxgl.Map) {
    addSearchLayers(ready);
    setMap(ready);
  }

  function searchHere() {
    if (!map) return;
    const next = formatBbox(map.getBounds()!.toArray().flat() as Bounds);
    searchedHere.current = next;
    startSearch(() => router.push(searchHref({ ...filters, province_id: undefined, sector_id: undefined }, { bbox: next })));
  }

  const chooseProvince = useEffectEvent((chosen: string) => {
    const province = provinces.find((p) => p.code === chosen);
    if (!province) return;
    startSearch(() => router.push(searchHref({ ...filters, sector_id: undefined, bbox: undefined }, { province_id: province.id })));
  });

  const showPoints = useEffectEvent((ids: string[], at: mapboxgl.LngLatLike) => {
    if (!map) return;
    popup.current?.remove();
    setSelected((points ?? []).filter((p) => ids.includes(p.id)));
    popup.current = new mapboxgl.Popup({ offset: 18, maxWidth: "17rem", closeButton: false }).setLngLat(at).setDOMContent(popupNode).addTo(map);
  });

  useEffect(() => {
    if (!map) return;
    const layers = Object.values(LAYERS);
    let hovered: number | string | undefined;

    /** Lo de arriba primero: precios, grupos y por último la provincia */
    const at = (event: mapboxgl.MapMouseEvent) => map.queryRenderedFeatures(event.point, { layers });

    const click = (event: mapboxgl.MapMouseEvent) => {
      const features = at(event);
      const prices = features.filter((f) => f.layer?.id === LAYERS.prices);
      const cluster = features.find((f) => f.layer?.id === LAYERS.clusters);
      if (prices.length > 0) {
        // Varias en el mismo edificio quedan una encima de otra: se muestran todas
        const { coordinates } = prices[0].geometry as GeoJSON.Point;
        showPoints(prices.map((f) => String(f.properties?.id)), coordinates as [number, number]);
      } else if (cluster) {
        const center = (cluster.geometry as GeoJSON.Point).coordinates as [number, number];
        map.getSource<GeoJSONSource>("points")?.getClusterExpansionZoom(Number(cluster.properties?.cluster_id), (error, zoom) => {
          if (!error) map.easeTo({ center, zoom: zoom ?? map.getZoom() + 2 });
        });
      } else if (features[0]) {
        chooseProvince(String(features[0].properties?.code));
      }
    };

    const highlight = (id: number | string | undefined) => {
      if (id === hovered) return;
      if (hovered !== undefined) map.setFeatureState({ source: "provinces", id: hovered }, { hover: false });
      if (id !== undefined) map.setFeatureState({ source: "provinces", id }, { hover: true });
      hovered = id;
    };
    const move = (event: mapboxgl.MapMouseEvent) => {
      const [top] = at(event);
      map.getCanvas().style.cursor = top ? "pointer" : "";
      highlight(top?.layer?.id === LAYERS.provinces ? top.id : undefined);
    };
    const leave = () => highlight(undefined);

    // originalEvent: lo movió la persona, no fitBounds
    const moveEnd = (event: { originalEvent?: unknown }) => {
      if (event.originalEvent) setMoved(true);
    };

    map.on("click", click);
    map.on("mousemove", move);
    map.on("mouseout", leave);
    map.on("moveend", moveEnd);
    return () => {
      map.off("click", click);
      map.off("mousemove", move);
      map.off("mouseout", leave);
      map.off("moveend", moveEnd);
    };
  }, [map]);

  useEffect(() => {
    if (!map) return;
    popup.current?.remove();
    setPoints(map, "points", points ?? []);
  }, [map, points]);

  useEffect(() => {
    if (map) setPoints(map, "active", (points ?? []).filter((p) => p.id === activeId));
  }, [map, points, activeId]);

  const pointBounds = useEffectEvent(() => boundsOf(points ?? []));

  // Ir a la zona elegida. Los demás filtros no mueven el mapa.
  useEffect(() => {
    if (!map) return;
    selectProvince(map, code);
    const arrived = () => setMoved(false);

    if (bbox) {
      const bounds = parseBbox(bbox);
      if (bounds && searchedHere.current !== bbox) map.fitBounds(bounds, { padding: 0 });
      searchedHere.current = null;
      map.once("idle", arrived);
      return () => void map.off("idle", arrived);
    }

    let current = true;
    map.fitBounds(provinceBounds(code), { padding: 32 });
    if (code && provinceName && sector) {
      sectorBounds({ province: { code, name: provinceName }, sector }).then((found) => {
        const bounds = found ?? pointBounds();
        if (current && bounds) map.fitBounds(bounds, { padding: 48, maxZoom: 15 });
      });
    }
    map.once("idle", arrived);
    return () => {
      current = false;
      map.off("idle", arrived);
    };
  }, [map, code, provinceName, sector, bbox]);

  return (
    <MapCanvas label="Mapa de propiedades" initialBounds={(bbox && parseBbox(bbox)) || provinceBounds(code)} onReady={handleReady}>
      {(moved || searching) && (
        <button
          type="button"
          onClick={searchHere}
          disabled={searching}
          className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-2 text-sm font-semibold text-primary bg-white rounded-full shadow-md whitespace-nowrap hover:bg-brand-50 transition-colors"
        >
          {searching ? "Buscando…" : "Buscar en esta zona"}
        </button>
      )}
      <p role="status" className="absolute bottom-20 xl:bottom-8 left-3 max-w-[60%] px-3 py-1.5 text-xs text-text-primary bg-white/95 rounded-lg shadow pointer-events-none">
        {summary(data)}
      </p>
      {createPortal(<PointCards points={selected} />, popupNode)}
    </MapCanvas>
  );
}
