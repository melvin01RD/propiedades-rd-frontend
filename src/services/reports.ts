/**
 * src/services/reports.ts
 * Reportes de anuncios
 */

import { apiFetch } from "@/lib/api";
import type { ApiResponse, ReportCreate } from "@/lib/api";

/** No requiere sesión; si la hay, el reporte queda a nombre de esa cuenta */
export async function reportProperty(propertyId: string, data: ReportCreate): Promise<ApiResponse<null>> {
  return apiFetch<null>(`/properties/${propertyId}/reports`, { method: "POST", body: data });
}
