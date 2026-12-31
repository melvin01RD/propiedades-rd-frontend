"use server";

import { revalidatePath } from "next/cache";
import { internationalPhone } from "@/lib/phone";
import type { FieldErrors } from "@/lib/propertyForm";
import { requireAuth } from "@/services/auth";
import { getMyProfile, saveMyProfile } from "@/services/profile";

export interface ProfileFormState {
  saved?: boolean;
  error?: string;
  fieldErrors?: FieldErrors;
}

export async function saveProfileAction(
  _previous: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const user = await requireAuth();
  if (user.role === "admin") return { error: "Las cuentas de administrador no tienen perfil." };

  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const input = {
    first_name: text("first_name"),
    last_name: text("last_name"),
    phone: text("phone"),
    agency_name: text("agency_name"),
    license_number: text("license_number"),
    bio: text("bio"),
  };

  const fieldErrors: FieldErrors = {};
  if (!input.first_name) fieldErrors.first_name = "Escribe tu nombre.";
  if (!input.last_name) fieldErrors.last_name = "Escribe tu apellido.";
  if (input.phone && (input.phone.length > 20 || !internationalPhone(input.phone))) {
    fieldErrors.phone = "Escribe el número completo, ej. 809-555-1234.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Revisa los campos marcados.", fieldErrors };
  }

  const current = await getMyProfile(user.role);
  if (current.error && current.status !== 404) return { error: current.error.message };

  const result = await saveMyProfile(user.role, current.data !== null, input);
  if (result.error) return { error: result.error.message };

  revalidatePath("/", "layout");
  return { saved: true };
}
