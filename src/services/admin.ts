/**
 * src/services/admin.ts
 * Moderación. La API exige el rol de administrador en todas estas rutas.
 */

import { apiFetch } from "@/lib/api";
import type { AdminProperty, AdminPropertyUpdate, AdminReport, ApiResponse, Paged, PropertyStatus, ReportStatus } from "@/lib/api";

function withQuery(path: string, params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, String(value));
  return `${path}?${query}`;
}

export async function getAdminProperties(filters: { q?: string; status?: PropertyStatus; page?: number }): Promise<ApiResponse<Paged<AdminProperty>>> {
  return apiFetch<Paged<AdminProperty>>(withQuery("/admin/properties", filters));
}

export async function updateAdminProperty(id: string, data: AdminPropertyUpdate): Promise<ApiResponse<AdminProperty>> {
  return apiFetch<AdminProperty>(`/admin/properties/${id}`, { method: "PUT", body: data });
}

export async function getAdminReports(filters: { status?: ReportStatus; page?: number }): Promise<ApiResponse<Paged<AdminReport>>> {
  return apiFetch<Paged<AdminReport>>(withQuery("/admin/reports", filters));
}

export async function reviewReport(id: string, status: "resolved" | "dismissed"): Promise<ApiResponse<null>> {
  return apiFetch<null>(`/admin/reports/${id}`, { method: "PUT", body: { status } });
}
