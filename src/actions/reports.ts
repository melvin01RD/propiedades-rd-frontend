"use server";

import type { ReportReason } from "@/lib/api";
import { REPORT_REASON_LABELS } from "@/lib/labels";
import { reportProperty } from "@/services/reports";

export interface ReportFormState {
  done?: boolean;
  error?: string;
}

export async function reportPropertyAction(_previous: ReportFormState, formData: FormData): Promise<ReportFormState> {
  const reason = String(formData.get("reason") ?? "");
  if (!(reason in REPORT_REASON_LABELS)) return { error: "Elige un motivo." };
  const details = String(formData.get("details") ?? "").trim();
  if (reason === "other" && !details) return { error: "Cuéntanos qué pasa con el anuncio." };

  const { error } = await reportProperty(String(formData.get("property_id")), {
    reason: reason as ReportReason,
    details: details || null,
  });
  if (!error) return { done: true };
  if (error.status === 404) return { error: "Este anuncio ya no está publicado." };
  return { error: error.status === 429 ? "Ya enviaste varios reportes. Intenta más tarde." : error.message };
}
