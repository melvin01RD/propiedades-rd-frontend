/**
 * middleware.ts  (raíz del proyecto Next.js)
 * Protección de rutas para PropiedadesRD
 *
 * RUTAS PROTEGIDAS (requieren auth):
 *  /dashboard      → agente/propietario
 *  /perfil         → cualquier usuario autenticado
 *  /propiedades/nueva → solo agente/propietario (no guest)
 *  /alertas        → cualquier usuario autenticado
 *  /favoritos      → cualquier usuario autenticado
 *  /admin          → solo administradores
 *  /publicar       → redirige a /propiedades/nueva
 *  /propiedad/{id}/editar y /fotos → cualquier usuario autenticado
 *
 * ROLES DEL SISTEMA (del OpenAPI):
 *  "agent"  → puede crear/editar propiedades, tiene perfil de agente
 *  "owner"  → puede crear/editar propiedades, tiene perfil de propietario
 *  "admin"  → acceso total
 *
 * SESIÓN:
 *  Si el access_token venció y hay refresh_token, se renueva aquí antes de
 *  seguir: es el único punto que puede escribir cookies al cargar una página.
 *
 * FLUJO:
 *  1. Ruta pública → pasar siempre
 *  2. Ruta protegida sin token válido → /login?redirect=<ruta>
 *  3. Ruta protegida con token pero rol insuficiente → /unauthorized
 *  4. /login o /registro con token válido → /dashboard
 *  5. Resto → pasar
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { UserRole } from "@/lib/api";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE_SECONDS,
  cookieOptions,
  decodeJwt,
  isUsable,
  refreshSession,
  secondsLeft,
} from "@/lib/session";
import type { SessionTokens } from "@/lib/session";

// ─────────────────────────────────────────────
// Configuración de rutas protegidas
// ─────────────────────────────────────────────

interface ProtectedRoute {
  /** Prefijo de ruta a proteger */
  path: string;
  /** Roles permitidos. Si está vacío = cualquier rol autenticado */
  roles?: UserRole[];
}

const PROTECTED_ROUTES: ProtectedRoute[] = [
  { path: "/dashboard" },                                              // cualquier usuario autenticado
  { path: "/perfil" },                                                 // cualquier usuario autenticado
  { path: "/alertas" },                                                // cualquier usuario autenticado
  { path: "/favoritos" },                                              // cualquier usuario autenticado
  { path: "/admin", roles: ["admin"] },
  { path: "/propiedades/nueva", roles: ["agent", "owner", "admin"] }, // solo pueden publicar
];

/** /propiedad/{id}/editar y /fotos: el dueño lo verifica el backend (can_edit) */
const EDIT_ROUTE = /^\/propiedad\/[^/]+\/(editar|fotos)\/?$/;

/** Rutas de auth — redirigir a /dashboard si ya hay sesión */
const AUTH_ROUTES = ["/login", "/registro"];

/** Prefijos que el middleware NUNCA debe interceptar */
const SKIP_PREFIXES = ["/_next", "/favicon", "/public/", "/api/"];

// ─────────────────────────────────────────────
// Helper: verificar si la ruta coincide con un patrón
// ─────────────────────────────────────────────

function matchesPath(pathname: string, pattern: string): boolean {
  return pathname === pattern || pathname.startsWith(`${pattern}/`);
}

// ─────────────────────────────────────────────
// Middleware principal
// ─────────────────────────────────────────────

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. Saltar archivos estáticos y rutas internas de Next.js
  if (SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }

  // 2. Leer la sesión y, si el access_token venció, renovarla
  let accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  let renewed: SessionTokens | null = null;
  let sessionEnded = false;

  if (!isUsable(accessToken) && refreshToken) {
    const outcome = await refreshSession(
      refreshToken,
      request.headers.get("x-forwarded-for")
    );
    if (outcome.status === "ok") {
      renewed = outcome.tokens;
      accessToken = renewed.accessToken;
      // Para que los Server Components de esta misma petición vean el token nuevo
      request.cookies.set(ACCESS_COOKIE, renewed.accessToken);
      if (renewed.refreshToken) {
        request.cookies.set(REFRESH_COOKIE, renewed.refreshToken);
      }
    } else if (outcome.status === "rejected") {
      sessionEnded = true;
      request.cookies.delete(ACCESS_COOKIE);
      request.cookies.delete(REFRESH_COOKIE);
    }
  }

  /** Toda respuesta debe llevar al navegador los cambios de sesión */
  const withSession = (response: NextResponse) => {
    if (renewed) {
      response.cookies.set(
        ACCESS_COOKIE,
        renewed.accessToken,
        cookieOptions(secondsLeft(renewed.accessToken))
      );
      if (renewed.refreshToken) {
        response.cookies.set(
          REFRESH_COOKIE,
          renewed.refreshToken,
          cookieOptions(REFRESH_MAX_AGE_SECONDS)
        );
      }
    } else if (sessionEnded) {
      response.cookies.delete(ACCESS_COOKIE);
      response.cookies.delete(REFRESH_COOKIE);
    }
    return response;
  };

  const hasValidToken = Boolean(accessToken && secondsLeft(accessToken) > 0);
  const userRole = hasValidToken
    ? ((decodeJwt(accessToken as string)?.role as UserRole | undefined) ?? null)
    : null;

  // 3. Verificar si la ruta está protegida
  const matchedRoute = EDIT_ROUTE.test(pathname)
    ? { path: pathname, roles: undefined }
    : PROTECTED_ROUTES.find((route) => matchesPath(pathname, route.path));

  if (matchedRoute) {
    // Sin sesión → login, guardando la ruta de destino
    if (!hasValidToken) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname + search);
      return withSession(NextResponse.redirect(loginUrl));
    }

    // Con sesión pero rol insuficiente → página de no autorizado
    if (matchedRoute.roles?.length && (!userRole || !matchedRoute.roles.includes(userRole))) {
      return withSession(NextResponse.redirect(new URL("/unauthorized", request.url)));
    }
  }

  // 4. Ruta de auth con sesión activa → dashboard
  if (AUTH_ROUTES.some((r) => matchesPath(pathname, r)) && hasValidToken) {
    return withSession(NextResponse.redirect(new URL("/dashboard", request.url)));
  }

  // 5. Pasar en todos los demás casos
  return withSession(NextResponse.next({ request: { headers: request.headers } }));
}

// ─────────────────────────────────────────────
// Matcher: rutas donde se ejecuta el middleware
// Excluye archivos estáticos con extensión
// ─────────────────────────────────────────────

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|otf|js|css|map)).*)",
  ],
};
