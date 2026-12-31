/**
 * Convierte y valida el formulario de propiedad.
 * Los límites son los mismos de PropertyCreate en el backend.
 */
import { OPERATION_LABELS, PROPERTY_TYPE_LABELS, appliesTo } from "@/lib/labels";
import type { Currency, OperationType, PropertyCreate, PropertyType } from "@/lib/api";

export type FieldErrors = Record<string, string>;

export type ParsedPropertyForm =
  | { data: PropertyCreate; errors: null }
  | { data: null; errors: FieldErrors };

interface NumberRule {
  min: number;
  max: number;
  integer?: boolean;
  message: string;
}

const OPTIONAL_NUMBERS: Record<string, NumberRule> = {
  bedrooms: { min: 0, max: 50, integer: true, message: "Debe ser un número entre 0 y 50." },
  bathrooms: { min: 0, max: 50, integer: true, message: "Debe ser un número entre 0 y 50." },
  parking_spots: { min: 0, max: 50, integer: true, message: "Debe ser un número entre 0 y 50." },
  area_m2: { min: 0.01, max: 99_999_999, message: "Escribe un área mayor que 0." },
  floors: { min: 1, max: 200, integer: true, message: "Debe ser un número entre 1 y 200." },
  year_built: { min: 1800, max: 2100, integer: true, message: "Escribe un año válido, ej. 2015." },
};

const PRICE_RULE: NumberRule = {
  min: 0.01,
  max: 9_999_999_999_999,
  message: "Escribe un precio mayor que 0.",
};

function readNumber(raw: string, rule: NumberRule): number | null {
  const value = Number(raw);
  const valid =
    raw !== "" &&
    Number.isFinite(value) &&
    value >= rule.min &&
    value <= rule.max &&
    (!rule.integer || Number.isInteger(value));
  return valid ? value : null;
}

export function parsePropertyForm(form: FormData): ParsedPropertyForm {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const errors: FieldErrors = {};

  const title = text("title");
  if (title.length < 5 || title.length > 200) {
    errors.title = "El título debe tener entre 5 y 200 caracteres.";
  }

  const propertyType = text("property_type");
  if (!(propertyType in PROPERTY_TYPE_LABELS)) errors.property_type = "Elige el tipo de propiedad.";

  const operationType = text("operation_type");
  if (!(operationType in OPERATION_LABELS)) errors.operation_type = "Elige venta o alquiler.";

  const currency = text("currency");
  if (currency !== "DOP" && currency !== "USD") errors.currency = "Elige la moneda.";

  const price = readNumber(text("price"), PRICE_RULE);
  if (price === null) errors.price = PRICE_RULE.message;

  const provinceId = Number(text("province_id"));
  if (!Number.isInteger(provinceId) || provinceId < 1) errors.province_id = "Elige la provincia.";

  const city = text("city");
  if (city.length < 2 || city.length > 100) errors.city = "Escribe la ciudad o municipio.";

  const address = text("address");
  if (address.length > 255) errors.address = "La dirección es demasiado larga.";

  const numbers: Record<string, number | null> = {};
  for (const [name, rule] of Object.entries(OPTIONAL_NUMBERS)) {
    const raw = appliesTo(name, propertyType as PropertyType) ? text(name) : "";
    numbers[name] = raw === "" ? null : readNumber(raw, rule);
    if (raw !== "" && numbers[name] === null) errors[name] = rule.message;
  }

  const maintenance = text("maintenance"); // "", "included" o "fee"
  const fee = maintenance === "fee" ? readNumber(text("maintenance_fee"), PRICE_RULE) : null;
  if (maintenance === "fee" && fee === null) errors.maintenance_fee = "Escribe cuánto se paga al mes.";
  const furnished = appliesTo("furnished", propertyType as PropertyType) ? text("furnished") : "";

  // Sin pin llegan vacíos. La API valida que el punto esté en el país.
  const latitude = text("latitude");
  const longitude = text("longitude");
  const hasPin = latitude !== "" && longitude !== "";

  if (Object.keys(errors).length > 0) return { data: null, errors };

  return {
    errors: null,
    data: {
      title,
      description: text("description") || null,
      property_type: propertyType as PropertyType,
      operation_type: operationType as OperationType,
      price: price as number,
      currency: currency as Currency,
      ...numbers,
      furnished: furnished === "" ? null : furnished === "true",
      maintenance_included: maintenance === "included",
      maintenance_fee: fee,
      maintenance_currency: text("maintenance_currency") === "USD" ? "USD" : "DOP",
      province_id: provinceId,
      sector_id: Number(text("sector_id")) || null,
      city,
      address: address || null,
      latitude: hasPin ? Number(latitude) : null,
      longitude: hasPin ? Number(longitude) : null,
      amenity_ids: form.getAll("amenity_ids").map(Number).filter(Number.isInteger),
    },
  };
}
