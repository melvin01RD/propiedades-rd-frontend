"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import type { SearchMapProps } from "@/components/map/SearchMap";

const SearchMap = dynamic(() => import("@/components/map/SearchMap"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-brand-50" />,
});

const WIDE = "(min-width: 1280px)"; // xl: caben la lista y el mapa

function subscribe(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

interface ResultsViewProps {
  /** null: el sitio no tiene mapa configurado */
  map: Omit<SearchMapProps, "activeId"> | null;
  children: React.ReactNode;
}

/** Lista y mapa. En pantallas anchas van juntos; en las demás se alternan. */
export default function ResultsView({ map, children }: ResultsViewProps) {
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const showMap = map !== null && (choice ?? wide);

  function handlePoint(event: React.SyntheticEvent) {
    const card = (event.target as HTMLElement).closest<HTMLElement>("[data-property-id]");
    setActiveId(card?.dataset.propertyId ?? null);
  }

  return (
    <div className="relative min-w-0 flex-1 xl:flex">
      <main
        onMouseOver={handlePoint}
        onMouseLeave={() => setActiveId(null)}
        onFocus={handlePoint}
        className={`min-w-0 px-4 py-6 sm:px-6 lg:h-full lg:overflow-y-auto ${
          showMap ? "hidden xl:block xl:w-[24rem] 2xl:w-[42rem] xl:shrink-0" : "flex-1"
        }`}
      >
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
      {showMap && (
        <div className="mt-4 h-[calc(100dvh-9rem)] lg:mt-0 lg:h-full xl:flex-1 min-w-0">
          <SearchMap {...map} activeId={activeId} />
        </div>
      )}
      {map && (
        <button
          type="button"
          onClick={() => setChoice(!showMap)}
          className={`z-30 px-5 py-2.5 text-sm font-semibold rounded-full shadow-lg text-white bg-brand-950 hover:bg-primary transition-colors fixed bottom-6 left-1/2 -translate-x-1/2 ${
            showMap ? "xl:absolute xl:bottom-auto xl:top-3 xl:left-[25rem] 2xl:left-[43rem] xl:translate-x-0 xl:py-2 xl:text-text-primary xl:bg-white xl:hover:bg-brand-50 xl:shadow-md" : ""
          }`}
        >
          {showMap ? (wide ? "Ocultar mapa" : "Ver lista") : "Ver mapa"}
        </button>
      )}
    </div>
  );
}
