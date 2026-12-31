"use server";

// La API comprueba el rol en cada llamada; aquí no hace falta repetirlo.
import { revalidatePath } from "next/cache";
import type { AdminPropertyUpdate } from "@/lib/api";
import { reviewReport, updateAdminProperty } from "@/services/admin";

export interface AdminActionState {
  error?: string;
}

/** Cada formulario cambia una sola cosa, según el botón: `change` */
export async function moderatePropertyAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const reason = String(formData.get("reason") ?? "").trim();
  const changes: Record<string, AdminPropertyUpdate> = {
    feature: { is_featured: true },
    unfeature: { is_featured: false },
    seal: { documents_reviewed: true },
    unseal: { documents_reviewed: false },
    suspend: { suspension_reason: reason },
    lift: { suspension_reason: null },
  };
  const change = String(formData.get("change"));
  if (!(change in changes)) return { error: "Acción desconocida." };
  if (change === "suspend" && reason.length < 5) return { error: "Escribe el motivo: le llega a quien publicó." };

  const { error } = await updateAdminProperty(String(formData.get("id")), changes[change]);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return {};
}

export async function reviewReportAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const status = formData.get("status") === "resolved" ? "resolved" : "dismissed";
  const { error } = await reviewReport(String(formData.get("id")), status);
  if (error) return { error: error.message };
  revalidatePath("/admin");
  return {};
}
