"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { toAlertFilters } from "@/lib/alerts";
import { fromQuery } from "@/lib/search";
import { createAlert, deleteAlert, updateAlert } from "@/services/alerts";

export interface AlertFormState {
  error?: string;
}

export async function createAlertAction(_previous: AlertFormState, formData: FormData): Promise<AlertFormState> {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Ponle un nombre a la alerta." };

  const filters = toAlertFilters(fromQuery(String(formData.get("search") ?? "")));
  const { error } = await createAlert({ name: name.slice(0, 100), filters });
  if (error) {
    return { error: error.status === 401 ? "Tu sesión venció. Inicia sesión y vuelve a intentarlo." : error.message };
  }
  revalidatePath("/alertas");
  redirect("/alertas?creada=1");
}

export async function toggleAlertAction(formData: FormData): Promise<void> {
  await updateAlert(String(formData.get("id")), { is_active: formData.get("active") === "true" });
  revalidatePath("/alertas");
}

export async function deleteAlertAction(formData: FormData): Promise<void> {
  await deleteAlert(String(formData.get("id")));
  revalidatePath("/alertas");
}
