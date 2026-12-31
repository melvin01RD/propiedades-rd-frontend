"use client";

import dynamic from "next/dynamic";
import { MAP_ENABLED } from "@/lib/map";
import type { LocationPickerProps } from "./LocationPicker";

const LocationPicker = dynamic(() => import("./LocationPicker"), {
  ssr: false,
  loading: () => <div className="h-72 sm:h-80 rounded-xl bg-brand-50" />,
});

/** Los campos ocultos van siempre: sin mapa, editar no debe borrar el punto guardado. */
export default function LocationField(props: LocationPickerProps) {
  const { value } = props;
  return (
    <>
      <input type="hidden" name="latitude" value={value?.latitude ?? ""} />
      <input type="hidden" name="longitude" value={value?.longitude ?? ""} />
      {MAP_ENABLED && (
        <div className="sm:col-span-2">
          <p className="text-sm font-medium text-text-primary">
            Punto en el mapa <span className="font-normal text-text-secondary">(opcional)</span>
          </p>
          <p className="mt-0.5 mb-2 text-xs text-text-secondary">
            Toca el mapa para poner el pin; puedes arrastrarlo. Se muestra en el anuncio: si prefieres no dar el lugar exacto, ponlo cerca.
          </p>
          <LocationPicker {...props} />
        </div>
      )}
    </>
  );
}
