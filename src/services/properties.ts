/**
 * src/services/properties.ts
 * CRUD y búsqueda de propiedades
 */

import { cache } from "react";
import { apiFetch } from "@/lib/api";
import type {
  ApiResponse,
  PropertyPageResponse,
  MyPropertyPageResponse,
  PropertyResponse,
  PropertyCreate,
  PropertyUpdate,
  PropertyFilters,
  PropertyDetailResponse,
  PropertyStatus,
} from "@/lib/api";

export async function getProperties(
  filters?: PropertyFilters
): Promise<ApiResponse<PropertyPageResponse>> {
  const params = new URLSearchParams();

  if (filters) {
    const { amenity_slugs, ...rest } = filters;
    for (const [key, value] of Object.entries(rest)) {
      if (value !== undefined && value !== null) {
        params.set(key, String(value));
      }
    }
    if (amenity_slugs?.length) {
      amenity_slugs.forEach((slug) => params.append("amenity_slugs", slug));
    }
  }

  const query = params.toString();
  return apiFetch<PropertyPageResponse>(`/properties${query ? `?${query}` : ""}`);
}

/** cache(): la página y sus metadatos comparten una sola petición */
export const getProperty = cache(
  async (id: string): Promise<ApiResponse<PropertyDetailResponse>> =>
    apiFetch<PropertyDetailResponse>(`/properties/${id}`)
);

/** Para páginas: null solo si no existe. Otra falla va a error.tsx, no a un 404. */
export async function findProperty(id: string): Promise<PropertyDetailResponse | null> {
  const { data, error, status } = await getProperty(id);
  // 422: el id de la URL no es un UUID
  if (error && status !== 404 && status !== 422) throw new Error(error.message);
  return data;
}

export async function createProperty(
  data: PropertyCreate
): Promise<ApiResponse<PropertyResponse>> {
  return apiFetch<PropertyResponse>("/properties", {
    method: "POST",
    body: data,
  });
}

export async function updateProperty(
  id: string,
  data: PropertyUpdate
): Promise<ApiResponse<PropertyResponse>> {
  return apiFetch<PropertyResponse>(`/properties/${id}`, {
    method: "PUT",
    body: data,
  });
}

export async function deleteProperty(
  id: string
): Promise<ApiResponse<null>> {
  return apiFetch<null>(`/properties/${id}`, { method: "DELETE" });
}

/** Panel: propiedades del usuario en cualquier estado */
export async function getMyProperties(
  filters: { status?: PropertyStatus; page?: number } = {}
): Promise<ApiResponse<MyPropertyPageResponse>> {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.page) params.set("page", String(filters.page));
  const query = params.toString();
  return apiFetch<MyPropertyPageResponse>(`/properties/mine${query ? `?${query}` : ""}`);
}
