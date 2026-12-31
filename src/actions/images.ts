"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ApiError, ImageTicket, PropertyImageEmbed, UploadedImage } from "@/lib/api";
import { addImage, createImageTicket, deleteImage, reorderImages } from "@/services/images";
import { updateProperty } from "@/services/properties";

export type ActionResult<T> = { data: T; error?: undefined } | { data?: undefined; error: string };

function message(error: ApiError): string {
  if (error.status === 401) return "Tu sesión venció. Recarga la página para continuar.";
  if (error.status === 503) return "La subida de fotos no está disponible en este momento.";
  if (error.status === 422) return "La foto no se subió correctamente. Intenta de nuevo.";
  return error.message;
}

export async function createImageTicketAction(
  propertyId: string
): Promise<ActionResult<ImageTicket>> {
  const { data, error } = await createImageTicket(propertyId);
  return data ? { data } : { error: message(error!) };
}

export async function addImageAction(
  propertyId: string,
  image: UploadedImage
): Promise<ActionResult<PropertyImageEmbed>> {
  const { data, error } = await addImage(propertyId, image);
  if (!data) return { error: message(error!) };
  revalidatePath("/", "layout");
  return { data };
}

export async function reorderImagesAction(
  propertyId: string,
  imageIds: string[]
): Promise<ActionResult<PropertyImageEmbed[]>> {
  const { data, error } = await reorderImages(propertyId, imageIds);
  if (!data) return { error: message(error!) };
  revalidatePath("/", "layout");
  return { data };
}

export async function deleteImageAction(
  propertyId: string,
  imageId: string
): Promise<ActionResult<true>> {
  const { error } = await deleteImage(propertyId, imageId);
  // 404: ya se había borrado, por ejemplo desde otra pestaña
  if (error && error.status !== 404) return { error: message(error) };
  revalidatePath("/", "layout");
  return { data: true };
}

/** Botón "Publicar" de la página de fotos */
export async function publishPropertyAction(formData: FormData): Promise<void> {
  const id = String(formData.get("property_id"));
  const { error } = await updateProperty(id, { status: "active" });
  if (error) redirect(`/propiedad/${id}/fotos?error=${error.status === 409 ? "whatsapp" : "publicar"}`);
  revalidatePath("/", "layout");
  redirect("/dashboard/propiedades?guardada=publicada");
}
