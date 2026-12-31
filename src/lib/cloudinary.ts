const UPLOAD_PATH = "/image/upload/";

/** Pide a Cloudinary una versión de la foto: tamaño, recorte y formato. */
export function cloudinaryUrl(url: string, transformation: string): string {
  if (!url.startsWith("https://res.cloudinary.com/")) return url;
  return url.replace(UPLOAD_PATH, `${UPLOAD_PATH}${transformation}/`);
}
