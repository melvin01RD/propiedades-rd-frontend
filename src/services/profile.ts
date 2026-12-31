/**
 * src/services/profile.ts
 * Perfil de quien publica, sin importar si es agente o propietario.
 */

import type { AgentProfileResponse, ApiResponse, OwnerProfileResponse, UserRole } from "@/lib/api";
import { createAgentProfile, getMyAgentProfile, updateAgentProfile } from "@/services/agents";
import { createOwnerProfile, getMyOwnerProfile, updateOwnerProfile } from "@/services/owners";

export type PublisherProfile = OwnerProfileResponse & Partial<AgentProfileResponse>;

export interface ProfileInput {
  first_name: string;
  last_name: string;
  phone: string;
  /** Solo agentes */
  agency_name: string;
  license_number: string;
  bio: string;
}

/** 404 si la cuenta todavía no tiene perfil. */
export async function getMyProfile(role: UserRole): Promise<ApiResponse<PublisherProfile>> {
  return role === "agent" ? getMyAgentProfile() : getMyOwnerProfile();
}

export async function saveMyProfile(
  role: UserRole,
  exists: boolean,
  input: ProfileInput
): Promise<ApiResponse<PublisherProfile>> {
  if (role === "agent") {
    return exists ? updateAgentProfile(input) : createAgentProfile(input);
  }
  const { first_name, last_name, phone } = input;
  const owner = { first_name, last_name, phone };
  return exists ? updateOwnerProfile(owner) : createOwnerProfile(owner);
}
