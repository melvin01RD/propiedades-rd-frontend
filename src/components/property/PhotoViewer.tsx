"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Icon from "@/components/ui/Icon";
import type { PropertyImageEmbed } from "@/lib/api";

interface PhotoViewerProps {
  photos: PropertyImageEmbed[];
  title: string;
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}

const SWIPE_PX = 50;
const BUTTON =
  "flex items-center justify-center w-11 h-11 rounded-full text-white bg-black/50 hover:bg-white/20 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

/** Fotos a pantalla completa: flechas, teclado y deslizar. */
export default function PhotoViewer({ photos, title, index, onChange, onClose }: PhotoViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [settled, setSettled] = useState<Record<string, "ready" | "failed">>({});
  const total = photos.length;
  const step = (by: number) => onChange((index + by + total) % total);
  const state = settled[photos[index].id];

  useEffect(() => {
    // <dialog> modal: Escape lo cierra y el foco no se sale
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  function handleKey(event: React.KeyboardEvent) {
    if (total < 2) return;
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  }

  function handleTouchEnd(event: React.TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || total < 2) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }

  // También la anterior y la siguiente, para que el cambio sea inmediato
  const nearby = new Set([index, (index + 1) % total, (index - 1 + total) % total]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onKeyDown={handleKey}
      aria-label={`Fotos de ${title}`}
      className="fixed inset-0 w-screen h-dvh max-w-none max-h-none m-0 p-0 bg-black/95 text-white overflow-hidden"
    >
      <div
        className="absolute inset-0"
        onTouchStart={(e) => {
          // Con dos dedos se está ampliando, no pasando de foto
          touchStart.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
        }}
        onTouchEnd={handleTouchEnd}
      >
        {photos.map((photo, i) =>
          nearby.has(i) ? (
            <div key={photo.id} aria-hidden={i !== index} className={`absolute inset-x-0 inset-y-16 md:inset-x-20 ${i === index ? "" : "invisible"}`}>
              <Image
                src={photo.cloudinary_url}
                alt={`${title}, foto ${i + 1}`}
                fill
                loading="eager"
                sizes="100vw"
                onLoad={() => setSettled((all) => ({ ...all, [photo.id]: "ready" }))}
                onError={() => setSettled((all) => ({ ...all, [photo.id]: "failed" }))}
                className="object-contain"
              />
            </div>
          ) : null
        )}
        {state !== "ready" && (
          <p role="status" className="absolute inset-0 flex items-center justify-center text-sm text-white/80">
            {state === "failed" ? "No se pudo cargar esta foto." : "Cargando foto…"}
          </p>
        )}
      </div>

      <p aria-live="polite" className="absolute top-6 left-5 text-sm">{index + 1} / {total}</p>
      <button type="button" onClick={() => dialog.current?.close()} aria-label="Cerrar" className={`${BUTTON} absolute top-3 right-4`}>
        <Icon name="close" size={22} />
      </button>
      {total > 1 && (
        <>
          <button type="button" onClick={() => step(-1)} aria-label="Foto anterior" className={`${BUTTON} absolute left-3 top-1/2 -translate-y-1/2`}>
            <Icon name="left" size={24} />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Foto siguiente" className={`${BUTTON} absolute right-3 top-1/2 -translate-y-1/2`}>
            <Icon name="right" size={24} />
          </button>
        </>
      )}
    </dialog>
  );
}
