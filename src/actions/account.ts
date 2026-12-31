"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requestPasswordReset, resendVerification, resetPassword, verifyEmail } from "@/services/account";
import { unsubscribeAlerts } from "@/services/alerts";
import { endSession } from "@/services/auth";

export interface AccountFormState {
  done?: boolean;
  error?: string;
}

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function forgotPasswordAction(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const email = text(formData, "email").trim();
  if (!email) return { error: "Escribe tu correo." };
  const { error } = await requestPasswordReset(email);
  if (error) return { error: error.status === 422 ? "Revisa el formato del correo." : error.message };
  return { done: true };
}

export async function resetPasswordAction(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const password = text(formData, "password");
  if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  if (password !== text(formData, "confirm")) return { error: "Las contraseñas no coinciden." };

  const { error } = await resetPassword(text(formData, "token"), password);
  if (error) return { error: error.status === 422 ? "La contraseña debe tener entre 8 y 72 caracteres." : error.message };

  // La API cerró todas las sesiones; aquí se borran las cookies de este navegador
  await endSession();
  revalidatePath("/", "layout");
  redirect("/login?clave=cambiada");
}

export async function verifyEmailAction(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const { error } = await verifyEmail(text(formData, "token"));
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { done: true };
}

export async function resendVerificationAction(): Promise<AccountFormState> {
  const { error } = await resendVerification();
  if (error) return { error: error.status === 429 ? "Ya te enviamos varios. Espera una hora." : error.message };
  return { done: true };
}

export async function unsubscribeAction(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const { error } = await unsubscribeAlerts(text(formData, "token"));
  return error ? { error: error.message } : { done: true };
}
