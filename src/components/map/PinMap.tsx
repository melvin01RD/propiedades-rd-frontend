"use client";

import mapboxgl from "mapbox-gl";
import MapCanvas from "./MapCanvas";
import { around } from "@/lib/map";
import type { MapPosition } from "@/lib/map";

export default function PinMap({ position }: { position: MapPosition }) {
  return (
    <MapCanvas
      label="Mapa con la ubicación de la propiedad"
      initialBounds={around(position, 0.006)}
      onReady={(map) => {
        new mapboxgl.Marker({ color: "#4338CA" }).setLngLat([position.longitude, position.latitude]).addTo(map);
      }}
      embedded
    />
  );
}
