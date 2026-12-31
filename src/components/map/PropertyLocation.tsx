"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { MAP_ENABLED } from "@/lib/map";
import type { MapPosition } from "@/lib/map";

const PinMap = dynamic(() => import("./PinMap"), { ssr: false });

/** Mapa del anuncio. Se carga al acercarse a él: cada carga cuenta en el plan de Mapbox. */
export default function PropertyLocation({ latitude, longitude }: MapPosition) {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!frame.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "200px" }
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-4">
      {MAP_ENABLED && (
        <div ref={frame} className="h-72 sm:h-80 rounded-xl overflow-hidden border border-brand-100 bg-brand-50">
          {near && <PinMap position={{ latitude, longitude }} />}
        </div>
      )}
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block mt-3 text-sm font-medium text-primary hover:text-primary-dark"
      >
        Abrir en Google Maps
      </a>
    </div>
  );
}
