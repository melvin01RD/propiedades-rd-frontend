/** Textos en español para los valores del backend */
import type { AmenityCategory, OperationType, PropertyStatus, PropertyType, ReportReason } from "@/lib/api";

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  apartment: "Apartamento",
  house: "Casa",
  villa: "Villa",
  penthouse: "Penthouse",
  townhouse: "Townhouse",
  room: "Habitación",
  land: "Terreno",
  farm: "Finca",
  commercial: "Local comercial",
  office: "Oficina",
  warehouse: "Nave industrial",
  building: "Edificio",
};

/** Datos que no aplican a cada tipo. Los mismos de NOT_APPLICABLE en la API. */
const NOT_APPLICABLE: Partial<Record<PropertyType, string[]>> = {
  land: ["bedrooms", "bathrooms", "parking_spots", "floors", "year_built", "furnished"],
  commercial: ["bedrooms"],
  office: ["bedrooms"],
  warehouse: ["bedrooms"],
};

export function appliesTo(field: string, type: PropertyType): boolean {
  return !NOT_APPLICABLE[type]?.includes(field);
}

export const OPERATION_LABELS: Record<OperationType, string> = {
  sale: "Venta",
  rent: "Alquiler",
};

export const STATUS_LABELS: Record<PropertyStatus, string> = {
  draft: "Pendiente",
  active: "Activa",
  inactive: "Pausada",
  sold: "Vendida",
  rented: "Alquilada",
};

export const AMENITY_CATEGORY_LABELS: Record<AmenityCategory, string> = {
  security: "Seguridad",
  recreation: "Recreación",
  services: "Servicios",
  exterior: "Exterior",
};

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  unavailable: "Ya no está disponible",
  wrong_info: "Tiene datos incorrectos",
  duplicate: "Está repetido",
  fake: "Parece falso o una estafa",
  other: "Otro motivo",
};
