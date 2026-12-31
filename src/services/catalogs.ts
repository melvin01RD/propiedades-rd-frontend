/**
 * src/services/catalogs.ts
 * Catálogos públicos: provincias, sectores, amenidades
 */

import { apiFetch } from "@/lib/api";
import type {
  ApiResponse,
  ProvinceResponse,
  SectorResponse,
  AmenitiesByCategoryResponse,
} from "@/lib/api";

// Cambian solo cuando se vuelve a correr el seed
const CATALOG_OPTIONS = { public: true, revalidate: 3600 };

export async function getProvinces(): Promise<ApiResponse<ProvinceResponse[]>> {
  return apiFetch<ProvinceResponse[]>("/catalogs/provinces", CATALOG_OPTIONS);
}

export async function getSectors(
  provinceId: number
): Promise<ApiResponse<SectorResponse[]>> {
  return apiFetch<SectorResponse[]>(`/catalogs/provinces/${provinceId}/sectors`, CATALOG_OPTIONS);
}

export async function getAmenitiesByCategory(): Promise<
  ApiResponse<AmenitiesByCategoryResponse[]>
> {
  return apiFetch<AmenitiesByCategoryResponse[]>("/catalogs/amenities", CATALOG_OPTIONS);
}
