import type { ImageTicket, UploadedImage } from "@/lib/api";

export const MAX_PHOTOS = 20;
/** Límite del plan gratuito de Cloudinary por imagen */
const MAX_BYTES = 10 * 1024 * 1024;
const EXTENSIONS = /\.(jpe?g|png|webp|heic|heif|avif)$/i;

/** Mensaje de error, o null si el archivo se puede subir */
export function photoProblem(file: { name: string; size: number }): string | null {
  // Por extensión y no por file.type: varios navegadores lo dejan vacío en HEIC
  if (!EXTENSIONS.test(file.name)) return `${file.name}: usa una foto JPG, PNG, WebP o HEIC.`;
  if (file.size > MAX_BYTES) return `${file.name}: pesa más de 10 MB.`;
  return null;
}

/** Sube el archivo desde el navegador directo a Cloudinary */
export async function uploadPhoto(ticket: ImageTicket, file: File): Promise<UploadedImage | null> {
  const body = new FormData();
  for (const [name, value] of Object.entries(ticket.fields)) body.set(name, value);
  body.set("file", file);
  try {
    const response = await fetch(ticket.upload_url, { method: "POST", body });
    if (!response.ok) return null;
    const { public_id, version, signature } = await response.json();
    return { public_id, version, signature };
  } catch {
    return null;
  }
}
