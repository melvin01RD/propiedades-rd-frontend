"use client";

import { useEffect, useEffectEvent, useState } from "react";
import mapboxgl from "mapbox-gl";
import MapCanvas from "./MapCanvas";
import { provinceBounds, sectorBounds } from "@/lib/geo/zones";
import type { Zone } from "@/lib/geo/zones";
import { around } from "@/lib/map";
import type { MapPosition } from "@/lib/map";

export interface LocationPickerProps {
  zone: Zone;
  value: MapPosition | null;
  onChange: (value: MapPosition | null) => void;
}

/** 6 decimales son unos 10 cm */
const toPosition = ({ lng, lat }: mapboxgl.LngLat): MapPosition => ({
  latitude: Number(lat.toFixed(6)),
  longitude: Number(lng.toFixed(6)),
});

export default function LocationPicker({ zone, value, onChange }: LocationPickerProps) {
  const [map, setMap] = useState<mapboxgl.Map | null>(null);
  const place = useEffectEvent((lngLat: mapboxgl.LngLat) => onChange(toPosition(lngLat)));
  const hasPin = useEffectEvent(() => value !== null);
  const { province, sector } = zone;
  const code = province?.code;
  const provinceName = province?.name;

  useEffect(() => {
    if (!map) return;
    const click = (event: mapboxgl.MapMouseEvent) => place(event.lngLat);
    map.on("click", click);
    return () => void map.off("click", click);
  }, [map]);

  const latitude = value?.latitude;
  const longitude = value?.longitude;
  useEffect(() => {
    if (!map || latitude === undefined || longitude === undefined) return;
    const marker = new mapboxgl.Marker({ color: "#4338CA", draggable: true }).setLngLat([longitude, latitude]).addTo(map);
    marker.on("dragend", () => place(marker.getLngLat()));
    return () => void marker.remove();
  }, [map, latitude, longitude]);

  // Llevar el mapa a la provincia o el sector elegido, sin mover a quien ya puso el pin
  useEffect(() => {
    if (!map || !code || !provinceName || hasPin()) return;
    let current = true;
    map.fitBounds(provinceBounds(code), { padding: 32 });
    sectorBounds({ province: { code, name: provinceName }, sector }).then((bounds) => {
      if (current && bounds && !hasPin()) map.fitBounds(bounds, { padding: 32, maxZoom: 15 });
    });
    return () => {
      current = false;
    };
  }, [map, code, provinceName, sector]);

  return (
    <div>
      <div className="h-72 sm:h-80 rounded-xl overflow-hidden border border-gray-300">
        <MapCanvas
          label="Mapa para marcar la ubicación"
          initialBounds={value ? around(value, 0.004) : provinceBounds(code)}
          onReady={setMap}
          embedded
        />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-sm font-medium text-primary">
        <button type="button" disabled={!map} onClick={() => map && onChange(toPosition(map.getCenter()))} className="py-1 hover:text-primary-dark disabled:opacity-50">
          {value ? "Mover el pin al centro del mapa" : "Poner el pin en el centro del mapa"}
        </button>
        {value && (
          <button type="button" onClick={() => onChange(null)} className="py-1 text-text-secondary hover:text-red-700">
            Quitar el pin
          </button>
        )}
      </div>
    </div>
  );
}
