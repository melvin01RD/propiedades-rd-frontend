"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  addImageAction,
  createImageTicketAction,
  deleteImageAction,
  reorderImagesAction,
} from "@/actions/images";
import { MAX_PHOTOS, photoProblem, uploadPhoto } from "@/lib/photoUpload";
import type { PropertyImageEmbed } from "@/lib/api";

interface PhotoManagerProps {
  propertyId: string;
  initialPhotos: PropertyImageEmbed[];
}

const SMALL_BUTTON =
  "px-2.5 py-1.5 text-xs font-medium text-text-primary bg-white border border-gray-300 rounded-lg hover:border-primary hover:text-primary transition-colors disabled:opacity-40 disabled:pointer-events-none";

export default function PhotoManager({ propertyId, initialPhotos }: PhotoManagerProps) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const busy = saving || progress !== null;

  async function uploadOne(file: File): Promise<string | null> {
    const ticket = await createImageTicketAction(propertyId);
    if (ticket.error !== undefined) return ticket.error;
    const uploaded = await uploadPhoto(ticket.data, file);
    if (!uploaded) return `${file.name}: no se pudo subir. Revisa tu conexión e intenta de nuevo.`;
    const added = await addImageAction(propertyId, uploaded);
    if (added.error !== undefined) return `${file.name}: ${added.error}`;
    setPhotos((current) => [...current, added.data]);
    return null;
  }

  // Una por una, para que queden en el orden en que se eligieron
  async function handleFiles(files: File[]) {
    const problems = files.map(photoProblem).filter((p) => p !== null);
    const valid = files.filter((file) => photoProblem(file) === null);
    const room = MAX_PHOTOS - photos.length;
    if (valid.length > room) problems.push(`Solo caben ${MAX_PHOTOS} fotos por propiedad; las demás no se subieron.`);
    const queue = valid.slice(0, room);

    setErrors(problems);
    for (const [index, file] of queue.entries()) {
      setProgress({ done: index + 1, total: queue.length });
      const problem = await uploadOne(file).catch(() => `${file.name}: no se pudo subir. Intenta de nuevo.`);
      if (problem) setErrors((current) => (current.includes(problem) ? current : [...current, problem]));
    }
    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  /** Muestra el cambio de una vez y lo deshace si no se pudo guardar */
  async function save(next: PropertyImageEmbed[], request: () => Promise<{ error?: string }>) {
    const previous = photos;
    setPhotos(next);
    setSaving(true);
    setErrors([]);
    const { error } = await request().catch(() => ({ error: "No se pudo guardar. Revisa tu conexión." }));
    if (error) {
      setPhotos(previous);
      setErrors([error]);
    }
    setSaving(false);
  }

  function move(from: number, to: number) {
    const next = [...photos];
    next.splice(to, 0, ...next.splice(from, 1));
    void save(next, () => reorderImagesAction(propertyId, next.map((p) => p.id)));
  }

  function remove(photo: PropertyImageEmbed) {
    if (!window.confirm("¿Eliminar esta foto? No se puede deshacer.")) return;
    void save(photos.filter((p) => p.id !== photo.id), () => deleteImageAction(propertyId, photo.id));
  }

  return (
    <div className="space-y-5">
      {photos.length < MAX_PHOTOS && (
        <label
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            if (!busy) void handleFiles(Array.from(event.dataTransfer.files));
          }}
          className={`block p-8 text-center bg-white border-2 border-dashed border-gray-300 rounded-2xl transition-colors focus-within:border-primary ${
            busy ? "opacity-60 cursor-wait" : "cursor-pointer hover:border-primary"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*,.heic,.heif"
            disabled={busy}
            onChange={(event) => void handleFiles(Array.from(event.target.files ?? []))}
            className="sr-only"
          />
          <span className="block text-sm font-semibold text-primary">
            {progress ? `Subiendo foto ${progress.done} de ${progress.total}…` : "Elegir fotos"}
          </span>
          <span className="block mt-1 text-xs text-text-secondary">
            JPG, PNG, WebP o HEIC, de hasta 10 MB. Tienes {photos.length} de {MAX_PHOTOS}.
          </span>
        </label>
      )}

      <p aria-live="polite" className="sr-only">
        {progress ? `Subiendo foto ${progress.done} de ${progress.total}` : `${photos.length} fotos`}
      </p>

      {errors.length > 0 && (
        <ul role="alert" className="px-4 py-3 space-y-1 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {errors.map((error) => <li key={error}>{error}</li>)}
        </ul>
      )}

      {photos.length > 0 && (
        <ol className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {photos.map((photo, index) => (
            <li key={photo.id} className="overflow-hidden bg-white border border-gray-200 rounded-2xl">
              <div className="relative aspect-[4/3] bg-brand-50">
                <Image src={photo.cloudinary_url} alt={`Foto ${index + 1}`} fill sizes="(max-width: 640px) 100vw, 350px" className="object-cover" />
                {index === 0 && (
                  <span className="absolute top-2 left-2 px-2.5 py-1 text-xs font-medium text-white bg-primary rounded-full">Portada</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2 p-3">
                <button type="button" disabled={busy || index === 0} onClick={() => move(index, index - 1)} aria-label={`Mover la foto ${index + 1} antes`} className={SMALL_BUTTON}>←</button>
                <button type="button" disabled={busy || index === photos.length - 1} onClick={() => move(index, index + 1)} aria-label={`Mover la foto ${index + 1} después`} className={SMALL_BUTTON}>→</button>
                {index > 0 && (
                  <button type="button" disabled={busy} onClick={() => move(index, 0)} className={SMALL_BUTTON}>Usar de portada</button>
                )}
                <button type="button" disabled={busy} onClick={() => remove(photo)} className={`${SMALL_BUTTON} ml-auto hover:!border-red-500 hover:!text-red-700`}>Eliminar</button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
