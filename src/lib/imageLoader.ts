import { cloudinaryUrl } from "@/lib/cloudinary";

interface ImageLoaderProps {
  src: string;
  width: number;
  quality?: number;
}

/**
 * Loader de next/image (ver next.config.mjs). Cloudinary ya entrega cada foto en
 * el tamaño y formato que necesita el navegador; Next.js no la procesa otra vez.
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  return cloudinaryUrl(src, `c_limit,f_auto,q_${quality ?? "auto"},w_${width}`);
}
