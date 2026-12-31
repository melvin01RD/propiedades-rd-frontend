/** Textos en español para los valores del backend */
import type { AmenityCategory, OperationType, PropertyStatus, PropertyType } from "@/lib/api";

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  apartment: "Apartamento",
  house: "Casa",
  villa: "Villa",
  commercial: "Comercial",
};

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
