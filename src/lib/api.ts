/**
 * lib/api.ts
 * Cliente HTTP centralizado para PropiedadesRD
 *
 * HALLAZGOS DEL OPENAPI:
 *  - Las rutas NO tienen prefijo /api/v1 → van directo: /auth/login, /properties, etc.
 *  - El backend soporta /auth/refresh leyendo refresh_token desde cookie HttpOnly
 *  - Roles: "agent" | "owner" | "admin"
 *  - TokenResponse: { access_token: string, token_type: string }
 *  - Autenticación: HTTPBearer → Authorization: Bearer <token>
 *
 * ARQUITECTURA DE TOKENS:
 *  - access_token  → cookie httpOnly "access_token" (corta duración)
 *  - refresh_token → cookie httpOnly "refresh_token" (copia de la que emite el backend)
 *  - NUNCA tokens en localStorage
 *  - El refresco automático lo hace src/proxy.ts (ver src/lib/session.ts)
 */

import { cookies, headers as requestHeaders } from "next/headers";
import { API_BASE_URL, visitorHeaders } from "@/lib/session";

// ─────────────────────────────────────────────
// Configuración base
// ─────────────────────────────────────────────

const DEFAULT_TIMEOUT_MS = 10_000;

// ─────────────────────────────────────────────
// Tipos base del cliente
// ─────────────────────────────────────────────

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
  /** Si true, no adjunta Authorization header (login, registro, catálogos públicos) */
  public?: boolean;
  timeout?: number;
  /** Segundos en caché. Solo para datos públicos que casi no cambian (catálogos) */
  revalidate?: number;
  /** Si true, incluye los headers de la respuesta (para leer Set-Cookie en auth) */
  includeHeaders?: boolean;
}

export interface ApiResponse<T = unknown> {
  data: T | null;
  error: ApiError | null;
  status: number;
  headers?: Headers;
}

export interface ApiError {
  message: string;
  status: number;
  /** Campos rechazados por validación (422), ej: ["email"] */
  fields?: string[];
}

/** Formato de error del backend (src/api/middleware/error_handler.py) */
interface BackendErrorBody {
  error?: {
    code: number;
    message: string;
    details?: { field: string; message: string }[];
  };
}

// ─────────────────────────────────────────────
// Tipos del dominio — extraídos del OpenAPI
// ─────────────────────────────────────────────

export type UserRole = "agent" | "owner" | "admin";
export type OperationType = "sale" | "rent";
export type PropertyType =
  | "apartment" | "house" | "villa" | "penthouse" | "townhouse" | "room"
  | "land" | "farm" | "commercial" | "office" | "warehouse" | "building";
export type PropertyStatus = "draft" | "active" | "inactive" | "sold" | "rented";
export type Currency = "DOP" | "USD";
export type AmenityCategory = "security" | "recreation" | "services" | "exterior";

// Auth
export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface UserResponse {
  id: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  email_verified: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  role: UserRole;
}

// Catálogos
export interface ProvinceResponse {
  id: number;
  name: string;
  code: string;
}

export interface SectorResponse {
  id: number;
  name: string;
  province_id: number;
}

export interface AmenityResponse {
  id: number;
  name: string;
  slug: string;
  category: AmenityCategory;
  icon: string | null;
}

export interface AmenitiesByCategoryResponse {
  category: AmenityCategory;
  items: AmenityResponse[];
}

// Propiedades
export interface PropertyImageEmbed {
  id: string;
  cloudinary_url: string;
  is_cover: boolean;
  sort_order: number;
}

/** Permiso firmado para subir una foto directo a Cloudinary */
export interface ImageTicket {
  upload_url: string;
  fields: Record<string, string>;
}

/** Lo que responde Cloudinary; la API comprueba la firma */
export interface UploadedImage {
  public_id: string;
  version: number;
  signature: string;
}

export interface PropertyListItem {
  id: string;
  title: string;
  property_type: PropertyType;
  operation_type: OperationType;
  price: string;
  currency: Currency;
  bedrooms: number | null;
  bathrooms: number | null;
  area_m2: string | null;
  province: ProvinceResponse;
  sector: SectorResponse | null;
  is_featured: boolean;
  /** La publica su propietario, sin agente */
  is_direct: boolean;
  /** Primera vez que se publicó; null en borradores */
  published_at: string | null;
  documents_reviewed: boolean;
  cover_image: string | null;
}

export interface PropertyResponse {
  id: string;
  title: string;
  description: string | null;
  property_type: PropertyType;
  operation_type: OperationType;
  price: string;
  currency: Currency;
  bedrooms: number | null;
  bathrooms: number | null;
  parking_spots: number | null;
  area_m2: string | null;
  floors: number | null;
  year_built: number | null;
  /** null: sin especificar */
  furnished: boolean | null;
  maintenance_included: boolean;
  maintenance_fee: string | null;
  maintenance_currency: Currency;
  is_direct: boolean;
  country: string;
  city: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  province: ProvinceResponse;
  sector: SectorResponse | null;
  status: PropertyStatus;
  is_featured: boolean;
  published_at: string | null;
  documents_reviewed: boolean;
  images: PropertyImageEmbed[];
  amenities: AmenityResponse[];
}

export interface PropertyContact {
  name: string;
  role: "agent" | "owner";
  phone: string | null;
  agency_name: string | null;
  /** Solo los agentes tienen página pública: /agente/{id} */
  agent_id: string | null;
}

/** GET /properties/{id} */
export interface PropertyDetailResponse extends PropertyResponse {
  contact: PropertyContact | null;
  /** true si el usuario de la sesión puede editarla */
  can_edit: boolean;
  /** Suspendida por un administrador. Solo lo recibe quien puede editarla. */
  suspension_reason: string | null;
}

export interface PropertyPageResponse {
  items: PropertyListItem[];
  total: number;
  page: number;
  limit: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface PropertyMapPoint {
  id: string;
  title: string;
  property_type: PropertyType;
  operation_type: OperationType;
  price: string;
  currency: Currency;
  latitude: number;
  longitude: number;
  cover_image: string | null;
}

/** GET /properties/map */
export interface PropertyMapResponse {
  /** Hasta 500; total puede ser mayor */
  items: PropertyMapPoint[];
  total: number;
  without_location: number;
}

/** Listado enriquecido para el dashboard del agente (incluye status y fecha) */
export interface MyPropertyListItem extends PropertyListItem {
  status: PropertyStatus;
  created_at: string;
  suspension_reason: string | null;
}

export interface MyPropertyPageResponse extends Omit<PropertyPageResponse, "items"> {
  items: MyPropertyListItem[];
  /** Conteo sobre todas las propiedades del usuario, no solo la página */
  status_counts: Record<PropertyStatus, number>;
}

export interface PropertyCreate {
  title: string;
  description?: string | null;
  property_type: PropertyType;
  operation_type: OperationType;
  price: number;
  currency?: Currency;
  bedrooms?: number | null;
  bathrooms?: number | null;
  parking_spots?: number | null;
  area_m2?: number | null;
  floors?: number | null;
  year_built?: number | null;
  furnished?: boolean | null;
  /** Incluido o con monto, no los dos */
  maintenance_included?: boolean;
  maintenance_fee?: number | null;
  maintenance_currency?: Currency;
  province_id: number;
  sector_id?: number | null;
  city: string;
  address?: string | null;
  /** Punto en el mapa: van las dos o ninguna */
  latitude?: number | null;
  longitude?: number | null;
  amenity_ids?: number[];
  /** Por defecto queda como borrador */
  status?: PropertyStatus;
}

export interface PropertyUpdate extends Partial<PropertyCreate> {
  is_featured?: boolean | null;
}

export interface PropertyFilters {
  /** Texto libre: ciudad, sector, título… */
  q?: string;
  operation_type?: OperationType;
  property_type?: PropertyType;
  price_min?: number;
  price_max?: number;
  currency?: Currency;
  province_id?: number;
  sector_id?: number;
  /** Zona del mapa: "oeste,sur,este,norte" */
  bbox?: string;
  bedrooms_min?: number;
  bathrooms_min?: number;
  parking_spots_min?: number;
  area_min?: number;
  area_max?: number;
  is_featured?: boolean;
  agent_id?: string;
  furnished?: boolean;
  maintenance_included?: boolean;
  /** Solo las que publica su propietario */
  direct?: boolean;
  page?: number;
  limit?: number;
  order_by?: string;
  /** Debe tenerlas todas */
  amenity_slugs?: string[];
}

/** GET /properties/zones: anuncios activos de cada combinación */
export interface ZoneCount {
  province_id: number;
  /** null: no indicaron sector */
  sector_id: number | null;
  property_type: PropertyType;
  operation_type: OperationType;
  count: number;
}

export interface SitemapData {
  properties: { id: string; updated_at: string }[];
  agents: string[];
}

export interface PublicAgent {
  id: string;
  name: string;
  agency_name: string | null;
  license_number: string | null;
  bio: string | null;
  phone: string | null;
  avatar_url: string | null;
}

// Reportes
export type ReportReason = "duplicate" | "fake" | "wrong_info" | "unavailable" | "other";

export interface ReportCreate {
  reason: ReportReason;
  /** Obligatorio con "other" */
  details?: string | null;
}

// Administración
export type ReportStatus = "open" | "resolved" | "dismissed";

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface AdminProperty {
  id: string;
  title: string;
  status: PropertyStatus;
  price: string;
  currency: Currency;
  operation_type: OperationType;
  is_featured: boolean;
  documents_reviewed: boolean;
  suspension_reason: string | null;
  publisher_name: string;
  publisher_phone: string | null;
  publisher_email: string;
  open_reports: number;
  created_at: string;
}

export interface AdminPropertyUpdate {
  is_featured?: boolean;
  documents_reviewed?: boolean;
  /** Con motivo se suspende; null levanta la suspensión */
  suspension_reason?: string | null;
}

export interface AdminReport {
  id: string;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  created_at: string;
  property: AdminProperty;
}

// Favoritos
export interface FavoriteResponse {
  id: string;
  user_id: string;
  property_id: string;
  property: PropertyListItem;
  created_at: string;
}

// Alertas
/** Los filtros de búsqueda, sin orden ni página */
export type AlertFilters = Omit<
  PropertyFilters,
  "page" | "limit" | "order_by" | "is_featured" | "parking_spots_min" | "agent_id"
>;

export interface AlertResponse {
  id: string;
  name: string | null;
  filters: AlertFilters;
  is_active: boolean;
  last_triggered_at: string | null;
  created_at: string;
}

export interface AlertCreate {
  name?: string | null;
  filters: AlertFilters;
}

export interface AlertUpdate {
  name?: string | null;
  is_active?: boolean | null;
  filters?: AlertFilters | null;
}

// Agentes
export interface AgentProfileResponse {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  license_number: string | null;
  agency_name: string | null;
  bio: string | null;
  avatar_url: string | null;
}

export interface AgentProfileCreate {
  first_name: string;
  last_name: string;
  phone?: string | null;
  license_number?: string | null;
  agency_name?: string | null;
  bio?: string | null;
}

export type AgentProfileUpdate = Partial<AgentProfileCreate>;

// Propietarios
export interface OwnerProfileResponse {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  avatar_url: string | null;
}

export interface OwnerProfileCreate {
  first_name: string;
  last_name: string;
  phone?: string | null;
}

export type OwnerProfileUpdate = Partial<OwnerProfileCreate>;

// ─────────────────────────────────────────────
// Helper: leer access_token desde cookie httpOnly
// Solo disponible en Server Components / Route Handlers / Server Actions
// ─────────────────────────────────────────────

async function getServerToken(): Promise<string | undefined> {
  try {
    const cookieStore = await cookies();
    return cookieStore.get("access_token")?.value;
  } catch {
    // Client Component — la cookie viaja automáticamente en el header HTTP
    return undefined;
  }
}

/**
 * IP del visitante. Sin esto el backend ve todas las peticiones con la IP de
 * Next.js y el rate limit se comparte entre todos los usuarios.
 */
async function getClientIp(): Promise<string | null> {
  try {
    return (await requestHeaders()).get("x-forwarded-for");
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────
// Helper: normalizar errores del backend
// { error: { code, message, details? } }
// ─────────────────────────────────────────────

export async function parseError(response: Response): Promise<ApiError> {
  const status = response.status;

  const defaultMessages: Record<number, string> = {
    400: "Solicitud inválida.",
    401: "No autorizado. Por favor inicia sesión.",
    403: "No tienes permiso para realizar esta acción.",
    404: "El recurso solicitado no fue encontrado.",
    409: "Ya existe un registro con esos datos.",
    422: "Los datos enviados no son válidos.",
    429: "Demasiadas solicitudes. Intenta más tarde.",
    500: "Error interno del servidor.",
    503: "Servicio no disponible temporalmente.",
  };

  const fallback = defaultMessages[status] ?? "Ocurrió un error inesperado.";
  const body: BackendErrorBody | null = await response.json().catch(() => null);
  const fields = body?.error?.details?.map((d) => d.field);

  // En estos casos el backend responde con texto genérico en inglés
  const useFallback = status === 422 || status === 429 || status >= 500;
  const message = (!useFallback && body?.error?.message) || fallback;

  return { message, status, ...(fields?.length ? { fields } : {}) };
}

// ─────────────────────────────────────────────
// apiFetch — función central
// ─────────────────────────────────────────────

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const {
    method = "GET",
    body,
    headers: extraHeaders = {},
    includeHeaders = false,
    revalidate,
    public: isPublic = false,
    timeout = DEFAULT_TIMEOUT_MS,
  } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...extraHeaders,
  };

  if (!isPublic) {
    const token = await getServerToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  // La IP haría una entrada de caché distinta por visitante
  if (!revalidate) Object.assign(headers, visitorHeaders(await getClientIp()));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      ...(revalidate && isPublic && method === "GET"
        ? { next: { revalidate } }
        : { cache: "no-store" as const }),
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const extra = includeHeaders ? { headers: response.headers } : {};
      if (response.status === 204) {
        return { data: null, error: null, status: 204, ...extra };
      }
      try {
        const data: T = await response.json();
        return { data, error: null, status: response.status, ...extra };
      } catch {
        return { data: null, error: null, status: response.status };
      }
    }

    const error = await parseError(response);
    return { data: null, error, status: response.status };
  } catch (err) {
    clearTimeout(timeoutId);

    if (err instanceof DOMException && err.name === "AbortError") {
      return {
        data: null,
        error: { message: "La solicitud tardó demasiado. Verifica tu conexión.", status: 408 },
        status: 408,
      };
    }

    return {
      data: null,
      error: { message: "No se pudo conectar con el servidor.", status: 0 },
      status: 0,
    };
  }
}

// ─────────────────────────────────────────────
// Sugar functions — evitan repetir method en cada llamada
// ─────────────────────────────────────────────

export const api = {
  get: <T>(endpoint: string, opts?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiFetch<T>(endpoint, { ...opts, method: "GET" }),

  post: <T>(endpoint: string, body: unknown, opts?: Omit<ApiRequestOptions, "method">) =>
    apiFetch<T>(endpoint, { ...opts, method: "POST", body }),

  put: <T>(endpoint: string, body: unknown, opts?: Omit<ApiRequestOptions, "method">) =>
    apiFetch<T>(endpoint, { ...opts, method: "PUT", body }),

  patch: <T>(endpoint: string, body: unknown, opts?: Omit<ApiRequestOptions, "method">) =>
    apiFetch<T>(endpoint, { ...opts, method: "PATCH", body }),

  delete: <T>(endpoint: string, opts?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiFetch<T>(endpoint, { ...opts, method: "DELETE" }),
};

// ─────────────────────────────────────────────
// Guards utilitarios para componentes
// ─────────────────────────────────────────────

export const isAuthError = (e: ApiError | null) => e?.status === 401 || e?.status === 403;
export const isNotFound = (e: ApiError | null) => e?.status === 404;
export const isValidationError = (e: ApiError | null) => e?.status === 422;
export const isServerError = (e: ApiError | null) => (e?.status ?? 0) >= 500;
