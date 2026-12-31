/**
 * src/services/agents.ts
 * Perfil de agente inmobiliario (role: "agent")
 */

import { cache } from "react";
import { apiFetch } from "@/lib/api";
import type {
  ApiResponse,
  AgentProfileResponse,
  AgentProfileCreate,
  AgentProfileUpdate,
  PublicAgent,
} from "@/lib/api";

export async function getMyAgentProfile(): Promise<
  ApiResponse<AgentProfileResponse>
> {
  return apiFetch<AgentProfileResponse>("/agents/me");
}

export async function createAgentProfile(
  data: AgentProfileCreate
): Promise<ApiResponse<AgentProfileResponse>> {
  return apiFetch<AgentProfileResponse>("/agents/me", {
    method: "POST",
    body: data,
  });
}

export async function updateAgentProfile(
  data: AgentProfileUpdate
): Promise<ApiResponse<AgentProfileResponse>> {
  return apiFetch<AgentProfileResponse>("/agents/me", {
    method: "PUT",
    body: data,
  });
}

/** Página pública. null si no existe o no tiene anuncios activos. */
export const findAgent = cache(async (id: string): Promise<PublicAgent | null> => {
  const { data, error, status } = await apiFetch<PublicAgent>(`/agents/${id}`, { public: true });
  // 422: el id de la URL no es un UUID
  if (error && status !== 404 && status !== 422) throw new Error(error.message);
  return data;
});
