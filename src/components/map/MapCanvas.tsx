"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MAPBOX_TOKEN } from "@/lib/map";
import type { Bounds } from "@/lib/map";

interface MapCanvasProps {
  label: string;
  /** Solo la vista inicial; después se mueve con el mapa que entrega onReady */
  initialBounds: Bounds;
  onReady: (map: mapboxgl.Map) => void;
  /** Dentro de una página larga: desplazarse no mueve el mapa por accidente */
  embedded?: boolean;
  children?: React.ReactNode;
}

const LOCALE = {
  "NavigationControl.ZoomIn": "Acercar",
  "NavigationControl.ZoomOut": "Alejar",
  "ScrollZoomBlocker.CtrlMessage": "Usa Ctrl + la rueda para acercar el mapa",
  "ScrollZoomBlocker.CmdMessage": "Usa ⌘ + la rueda para acercar el mapa",
  "TouchPanBlocker.Message": "Usa dos dedos para mover el mapa",
};

/** Crea y destruye el mapa. Cargar siempre con next/dynamic y ssr: false. */
export default function MapCanvas({ label, initialBounds, onReady, embedded = false, children }: MapCanvasProps) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(() => !mapboxgl.supported());
  const handleReady = useEffectEvent(onReady);
  const getInitialBounds = useEffectEvent(() => initialBounds);

  useEffect(() => {
    if (!container.current || !mapboxgl.supported()) return;
    let started = false;
    const map = new mapboxgl.Map({
      container: container.current,
      accessToken: MAPBOX_TOKEN,
      style: "mapbox://styles/mapbox/streets-v12",
      bounds: getInitialBounds(),
      fitBoundsOptions: { padding: 32, maxZoom: 16 },
      minZoom: 5,
      language: "es",
      locale: LOCALE,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      cooperativeGestures: embedded,
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    map.on("style.load", () => {
      started = true;
      handleReady(map);
    });
    map.on("error", ({ error }) => {
      // Antes de tener el estilo no hay mapa; después, solo importa un token rechazado
      const { status } = error as Error & { status?: number };
      if (!started || status === 401 || status === 403) setFailed(true);
      console.error("Mapbox:", error.message);
    });
    return () => map.remove();
  }, [embedded]);

  return (
    <div className="relative w-full h-full bg-brand-50">
      <div ref={container} role="region" aria-label={label} className={`w-full h-full ${failed ? "invisible" : ""}`} />
      {failed ? (
        <p role="status" className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-text-secondary">
          No se pudo cargar el mapa en este navegador.
        </p>
      ) : (
        children
      )}
    </div>
  );
}
