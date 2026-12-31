"use server";

/**
 * src/services/auth.ts
 * Servicio de autenticación. Llama al backend y mantiene las cookies de sesión.
 *
 *  POST /auth/register  → crea la cuenta y deja la sesión iniciada
 *  POST /auth/login     → JSON { email, password }
 *  POST /auth/refresh   → renueva la sesión con la cookie refresh_token
 *  POST /auth/logout    → revoca el refresh_token
 *  GET  /auth/me        → usuario autenticado
 *
 * La renovación automática vive en src/proxy.ts, porque los Server
 * Components no pueden escribir cookies.
 */

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { internationalPhone } from "@/lib/phone";
import { apiFetch } from "@/lib/api";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE_SECONDS,
  cookieOptions,
  readRefreshToken,
  refreshSession,
  safeRedirect,
  secondsLeft,
} from "@/lib/session";
import type { SessionTokens } from "@/lib/session";
import { createAgentProfile } from "@/services/agents";
import { createOwnerProfile } from "@/services/owners";
import type {
  ApiError,
  ApiResponse,
  LoginRequest,
  RegisterRequest,
  TokenResponse,
  UserResponse,
  UserRole,
} from "@/lib/api";

// ─────────────────────────────────────────────
// Tipos
// ─────────────────────────────────────────────

export interface AuthResult {
  success: boolean;
  user?: UserResponse;
  error?: string;
}

/** Estado que reciben los formularios de login y registro */
export interface AuthFormState {
  error?: string;
  /** Lo que escribió el usuario, para no vaciar el formulario si hay error */
  values?: Record<string, string>;
}

// ─────────────────────────────────────────────
// Cookies
// ─────────────────────────────────────────────

async function saveSession({ accessToken, refreshToken }: SessionTokens): Promise<void> {
  const store = await cookies();
  store.set(ACCESS_COOKIE, accessToken, cookieOptions(secondsLeft(accessToken)));
  if (refreshToken) {
    store.set(REFRESH_COOKIE, refreshToken, cookieOptions(REFRESH_MAX_AGE_SECONDS));
  }
}

async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

function sessionFrom(result: ApiResponse<TokenResponse>): SessionTokens | null {
  if (!result.data) return null;
  return {
    accessToken: result.data.access_token,
    refreshToken: result.headers ? readRefreshToken(result.headers) : null,
  };
}

// ─────────────────────────────────────────────
// Mensajes para el usuario
// ─────────────────────────────────────────────

function loginError(error: ApiError | null): string {
  if (error?.status === 401) return "Correo o contraseña incorrectos.";
  if (error?.status === 403) return "Tu cuenta está desactivada.";
  if (error?.status === 422) return "Revisa el formato del correo.";
  if (error?.status === 429) return "Demasiados intentos. Espera unos minutos y vuelve a probar.";
  return error?.message ?? "No se pudo iniciar sesión.";
}

function registerError(error: ApiError | null): string {
  if (error?.status === 400) return "Ya existe una cuenta con ese correo.";
  if (error?.status === 422) {
    const fields = error.fields ?? [];
    if (fields.includes("email")) return "El correo no es válido.";
    if (fields.includes("password")) return "La contraseña debe tener entre 8 y 72 caracteres.";
  }
  return error?.message ?? "No se pudo crear la cuenta.";
}

// ─────────────────────────────────────────────
// Login y registro
// ─────────────────────────────────────────────

export async function login(data: LoginRequest): Promise<AuthResult> {
  const result = await apiFetch<TokenResponse>("/auth/login", {
    method: "POST",
    body: data,
    public: true,
    includeHeaders: true,
  });

  const session = sessionFrom(result);
  if (!session) return { success: false, error: loginError(result.error) };

  await saveSession(session);
  const me = await getMe();
  return { success: true, user: me.data ?? undefined };
}

export async function register(data: RegisterRequest): Promise<AuthResult> {
  const result = await apiFetch<TokenResponse>("/auth/register", {
    method: "POST",
    body: data,
    public: true,
    includeHeaders: true,
  });

  const session = sessionFrom(result);
  if (!session) return { success: false, error: registerError(result.error) };

  await saveSession(session);
  const me = await getMe();
  return { success: true, user: me.data ?? undefined };
}

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Server Action de /login (useActionState) */
export async function loginAction(
  _previous: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = text(formData, "email").trim();
  const password = text(formData, "password");
  const values = { email };

  if (!email || !password) {
    return { error: "Escribe tu correo y tu contraseña.", values };
  }

  const result = await login({ email, password });
  if (!result.success) return { error: result.error, values };

  revalidatePath("/", "layout"); // el Navbar cambia según la sesión
  redirect(safeRedirect(formData.get("redirect")));
}

/** Server Action de /registro: crea la cuenta y su perfil de publicador */
export async function registerAction(
  _previous: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const values = {
    first_name: text(formData, "first_name").trim(),
    last_name: text(formData, "last_name").trim(),
    email: text(formData, "email").trim(),
    role: text(formData, "role"),
    phone: text(formData, "phone").trim(),
  };
  const password = text(formData, "password");
  const { first_name, last_name, email, role, phone } = values;

  if (role !== "owner" && role !== "agent") {
    return { error: "Elige si eres propietario o agente.", values };
  }
  if (!first_name || !last_name || !email) {
    return { error: "Completa tu nombre, apellido y correo.", values };
  }
  if (phone && !internationalPhone(phone)) {
    return { error: "Escribe el WhatsApp completo, ej. 809-555-1234.", values };
  }
  if (password.length < 8) {
    return { error: "La contraseña debe tener al menos 8 caracteres.", values };
  }

  const result = await register({ email, password, role });
  if (!result.success) return { error: result.error, values };

  // Sin perfil, el backend no deja publicar propiedades
  const createProfile = role === "agent" ? createAgentProfile : createOwnerProfile;
  const profile = await createProfile({ first_name, last_name, phone });

  revalidatePath("/", "layout");
  redirect(profile.error ? "/dashboard?perfil=pendiente" : "/dashboard");
}

// ─────────────────────────────────────────────
// Renovar y cerrar sesión
// ─────────────────────────────────────────────

/** Renovación manual. Solo desde Server Actions o Route Handlers. */
export async function refreshToken(): Promise<AuthResult> {
  const current = (await cookies()).get(REFRESH_COOKIE)?.value;
  const outcome = current ? await refreshSession(current) : { status: "rejected" as const };

  if (outcome.status === "ok") {
    await saveSession(outcome.tokens);
    return { success: true };
  }
  if (outcome.status === "unavailable") {
    return { success: false, error: "No se pudo conectar con el servidor." };
  }
  await clearSession();
  return { success: false, error: "Sesión expirada. Inicia sesión nuevamente." };
}

/** Revoca la sesión en el backend (si responde) y borra las cookies siempre. */
export async function endSession(): Promise<void> {
  const refresh = (await cookies()).get(REFRESH_COOKIE)?.value;
  await apiFetch("/auth/logout", {
    method: "POST",
    headers: refresh ? { Cookie: `${REFRESH_COOKIE}=${refresh}` } : {},
  });
  await clearSession();
}

export async function logout(): Promise<void> {
  await endSession();
  revalidatePath("/", "layout");
  redirect("/login");
}

// ─────────────────────────────────────────────
// Usuario actual y guards
// ─────────────────────────────────────────────

export async function getMe(): Promise<ApiResponse<UserResponse>> {
  return apiFetch<UserResponse>("/auth/me");
}

/** Devuelve null si no hay sesión. Si la API la rechazó, lleva a cerrarla. */
export async function getCurrentUser(): Promise<UserResponse | null> {
  const { data, status } = await getMe();
  if (status === 401 && (await cookies()).has(ACCESS_COOKIE)) redirect("/api/auth/expired");
  return data;
}

/** Redirige al login si no hay sesión válida. */
export async function requireAuth(): Promise<UserResponse> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Uso: const user = await requireRole("agent") */
export async function requireRole(
  ...allowedRoles: UserRole[]
): Promise<UserResponse> {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) redirect("/unauthorized");
  return user;
}
