"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ApiError, SectorResponse } from "@/lib/api";
import { parsePropertyForm } from "@/lib/propertyForm";
import type { FieldErrors } from "@/lib/propertyForm";
import { getSectors } from "@/services/catalogs";
import { createProperty, updateProperty } from "@/services/properties";

export interface PropertyFormState {
  error?: string;
  fieldErrors?: FieldErrors;
}

export async function getSectorsAction(provinceId: number): Promise<SectorResponse[]> {
  return (await getSectors(provinceId)).data ?? [];
}

function saveError(error: ApiError): string {
  if (error.status === 401) return "Tu sesión venció. Inicia sesión en otra pestaña y vuelve a guardar.";
  return error.message;
}

/** Crea o actualiza, según venga property_id. El botón usado llega en `intent`. */
export async function savePropertyAction(
  _previous: PropertyFormState,
  formData: FormData
): Promise<PropertyFormState> {
  const { data, errors } = parsePropertyForm(formData);
  if (errors) {
    return { error: "Revisa los campos marcados.", fieldErrors: errors };
  }

  const id = formData.get("property_id");
  const publish = formData.get("intent") === "publish";

  const result =
    typeof id === "string" && id
      ? await updateProperty(id, publish ? { ...data, status: "active" } : data)
      : await createProperty({ ...data, status: publish ? "active" : "draft" });

  if (result.error) return { error: saveError(result.error) };

  revalidatePath("/", "layout");
  if (formData.get("intent") === "photos") redirect(`/propiedad/${result.data!.id}/fotos`);
  redirect(`/dashboard/propiedades?guardada=${publish ? "publicada" : "guardada"}`);
}
