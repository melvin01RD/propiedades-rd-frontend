/**
 * src/lib/session.ts
 * Cookies de sesión, compartidas entre el middleware (Edge) y los servicios.
 * No importar "next/headers" aquí: el middleware no puede usarlo.
 *
 * El navegador nunca habla con FastAPI, solo con Next.js. Por eso la cookie
 * refresh_token que emite el backend se copia a una cookie propia de Next.js
 * y se le devuelve al backend en /auth/refresh y /auth/logout.
 */

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

/** Igual que REFRESH_TOKEN_EXPIRE_DAYS en el backend */
export const REFRESH_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

/** Renovar un poco antes de vencer, para que no expire a mitad de una petición */
const EXPIRY_MARGIN_SECONDS = 30;

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface SessionTokens {
  accessToken: string;
  refreshToken: string | null;
}

export type RefreshOutcome =
  | { status: "ok"; tokens: SessionTokens }
  | { status: "rejected" } // el backend dice que la sesión terminó
  | { status: "unavailable" }; // no se pudo preguntar: conservar la sesión

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

/** Lee el payload del JWT sin validar la firma: el backend siempre la valida. */
export function decodeJwt(token: string): Record<string, unknown> | null {
  try {
    const part = token.split(".")[1];
    return JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return null;
  }
}

/** Segundos de vida que le quedan al token según su propio `exp` */
export function secondsLeft(token: string): number {
  const exp = decodeJwt(token)?.exp;
  if (typeof exp !== "number") return 0;
  return Math.max(0, Math.floor(exp - Date.now() / 1000));
}

export function isUsable(token: string | undefined): token is string {
  return Boolean(token) && secondsLeft(token as string) > EXPIRY_MARGIN_SECONDS;
}

/** Extrae el refresh_token del Set-Cookie que envía el backend */
export function readRefreshToken(headers: Headers): string | null {
  for (const cookie of headers.getSetCookie()) {
    const [pair] = cookie.split(";");
    const separator = pair.indexOf("=");
    if (pair.slice(0, separator).trim() === REFRESH_COOKIE) {
      return pair.slice(separator + 1).trim().replace(/^"|"$/g, "") || null;
    }
  }
  return null;
}

/** Solo rutas internas: evita que ?redirect= saque al usuario a otro sitio */
export function safeRedirect(target: unknown, fallback = "/dashboard"): string {
  if (typeof target !== "string" || !target.startsWith("/")) return fallback;
  try {
    const base = "http://internal.invalid";
    const url = new URL(target, base);
    if (url.origin !== base) return fallback;
    const path = url.pathname + url.search + url.hash;
    return path.startsWith("//") ? fallback : path;
  } catch {
    return fallback;
  }
}

/**
 * Pasa la IP del visitante al backend, para que el límite de peticiones sea por
 * persona. El backend solo la cree si FRONTEND_SECRET coincide en ambos lados.
 */
export function visitorHeaders(clientIp: string | null | undefined): Record<string, string> {
  const secret = process.env.FRONTEND_SECRET;
  if (!clientIp || !secret) return {};
  return { "X-Forwarded-For": clientIp, "X-Frontend-Secret": secret };
}

async function requestRefresh(
  refreshToken: string,
  clientIp?: string | null
): Promise<RefreshOutcome> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        Cookie: `${REFRESH_COOKIE}=${refreshToken}`,
        ...visitorHeaders(clientIp),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 401) return { status: "rejected" };
    if (!response.ok) return { status: "unavailable" };

    const data = await response.json();
    return {
      status: "ok",
      tokens: {
        accessToken: data.access_token,
        refreshToken: readRefreshToken(response.headers),
      },
    };
  } catch {
    return { status: "unavailable" };
  }
}

/**
 * El refresh token es de un solo uso. Si varias peticiones llegan juntas con
 * el mismo token (pestañas, prefetch), comparten una sola renovación en vez
 * de invalidarse entre ellas.
 */
const inFlight = new Map<string, Promise<RefreshOutcome>>();
const REUSE_WINDOW_MS = 10_000;

export function refreshSession(
  refreshToken: string,
  clientIp?: string | null
): Promise<RefreshOutcome> {
  const current = inFlight.get(refreshToken);
  if (current) return current;

  const request = requestRefresh(refreshToken, clientIp);
  inFlight.set(refreshToken, request);
  request.then((outcome) => {
    const forget = () => inFlight.delete(refreshToken);
    if (outcome.status === "ok") setTimeout(forget, REUSE_WINDOW_MS);
    else forget();
  });
  return request;
}
