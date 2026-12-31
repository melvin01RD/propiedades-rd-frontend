/**
 * src/services/images.ts
 * Fotos de una propiedad. El archivo no pasa por aquí: el navegador lo sube
 * directo a Cloudinary con el permiso que devuelve createImageTicket.
 */

import { apiFetch } from "@/lib/api";
import type { ApiResponse, ImageTicket, PropertyImageEmbed, UploadedImage } from "@/lib/api";

export async function createImageTicket(propertyId: string): Promise<ApiResponse<ImageTicket>> {
  return apiFetch<ImageTicket>(`/properties/${propertyId}/images/ticket`, { method: "POST" });
}

export async function addImage(
  propertyId: string,
  image: UploadedImage
): Promise<ApiResponse<PropertyImageEmbed>> {
  return apiFetch<PropertyImageEmbed>(`/properties/${propertyId}/images`, {
    method: "POST",
    body: image,
  });
}

/** La primera foto es la portada */
export async function reorderImages(
  propertyId: string,
  imageIds: string[]
): Promise<ApiResponse<PropertyImageEmbed[]>> {
  return apiFetch<PropertyImageEmbed[]>(`/properties/${propertyId}/images`, {
    method: "PUT",
    body: { image_ids: imageIds },
  });
}

export async function deleteImage(
  propertyId: string,
  imageId: string
): Promise<ApiResponse<void>> {
  return apiFetch<void>(`/properties/${propertyId}/images/${imageId}`, { method: "DELETE" });
}
