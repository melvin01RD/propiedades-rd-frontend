"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Icon from "@/components/ui/Icon";
import PhotoViewer from "@/components/property/PhotoViewer";
import type { PropertyImageEmbed } from "@/lib/api";

interface PropertyGalleryProps {
  images: PropertyImageEmbed[];
  title: string;
}

/** Alto limitado en escritorio para que el precio se vea sin bajar */
const FRAME = "h-64 sm:h-80 md:h-[min(46vh,30rem)] md:min-h-72 rounded-2xl overflow-hidden";

/** Reparto en escritorio: 1 foto completa, 2 a la mitad, 3 o más con dos al lado */
function gridClass(count: number): string {
  if (count === 1) return "";
  return count === 2 ? "md:grid-cols-2" : "md:grid-cols-3 md:grid-rows-2";
}

export default function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [current, setCurrent] = useState(0); // foto a la vista en el celular
  const [viewing, setViewing] = useState<number | null>(null);
  const openedBy = useRef<HTMLElement | null>(null);
  const photos = [...images].sort(
    (a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order
  );

  if (photos.length === 0) {
    return (
      <div className={`${FRAME} bg-brand-50 border border-brand-100 flex flex-col items-center justify-center gap-3 text-primary-light`}>
        <Icon name="photos" size={44} />
        <p className="text-sm text-text-secondary">Sin fotos todavía</p>
      </div>
    );
  }

  function open(index: number) {
    openedBy.current = document.activeElement as HTMLElement | null;
    setViewing(index);
  }

  function close() {
    setViewing(null);
    openedBy.current?.focus({ preventScroll: true });
  }

  return (
    <div className="relative">
      {/* En el celular se desliza; en escritorio es una cuadrícula */}
      <div
        onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className={`${FRAME} flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:gap-2 md:overflow-hidden ${gridClass(photos.length)}`}
      >
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => open(index)}
            aria-label={`Ampliar la foto ${index + 1} de ${photos.length}`}
            className={`group relative w-full h-full shrink-0 snap-center overflow-hidden bg-brand-50 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary ${
              index === 0 && photos.length > 2 ? "md:col-span-2 md:row-span-2" : ""
            } ${index > 2 ? "md:hidden" : ""}`}
          >
            <Image
              src={photo.cloudinary_url}
              alt={`${title}, foto ${index + 1}`}
              fill
              preload={index === 0}
              sizes={index === 0 ? "(max-width: 768px) 100vw, 66vw" : "(max-width: 768px) 100vw, 33vw"}
              className="object-cover transition-[filter] group-hover:brightness-90"
            />
          </button>
        ))}
      </div>

      {photos.length > 1 && (
        <span className="md:hidden absolute bottom-3 right-3 px-2.5 py-1 text-xs text-white bg-black/60 rounded-full pointer-events-none">
          {current + 1} / {photos.length}
        </span>
      )}
      <button
        type="button"
        onClick={() => open(0)}
        className="hidden md:inline-flex absolute bottom-4 right-4 items-center gap-2 px-4 py-2 text-sm font-medium text-text-primary bg-white rounded-lg shadow-md hover:bg-brand-50 transition-colors"
      >
        <Icon name="photos" />
        {photos.length === 1 ? "Ampliar foto" : `Ver las ${photos.length} fotos`}
      </button>

      {viewing !== null && (
        <PhotoViewer photos={photos} title={title} index={viewing} onChange={setViewing} onClose={close} />
      )}
    </div>
  );
}
