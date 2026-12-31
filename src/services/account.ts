/**
 * src/services/account.ts
 * Correos de la cuenta: confirmar la dirección y recuperar la contraseña
 */

import { apiFetch } from "@/lib/api";
import type { ApiResponse } from "@/lib/api";

type Message = { message: string };

export async function requestPasswordReset(email: string): Promise<ApiResponse<Message>> {
  return apiFetch<Message>("/auth/forgot-password", { method: "POST", body: { email }, public: true });
}

export async function resetPassword(token: string, password: string): Promise<ApiResponse<Message>> {
  return apiFetch<Message>("/auth/reset-password", { method: "POST", body: { token, password }, public: true });
}

export async function verifyEmail(token: string): Promise<ApiResponse<Message>> {
  return apiFetch<Message>("/auth/verify-email", { method: "POST", body: { token }, public: true });
}

export async function resendVerification(): Promise<ApiResponse<Message>> {
  return apiFetch<Message>("/auth/resend-verification", { method: "POST" });
}
