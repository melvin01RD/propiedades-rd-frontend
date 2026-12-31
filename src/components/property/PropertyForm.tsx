"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import LocationField from "@/components/map/LocationField";
import type { Currency, OperationType, PropertyType } from "@/lib/api";
import type { MapPosition } from "@/lib/map";
import { getSectorsAction, savePropertyAction } from "@/actions/properties";
import { useFormAction } from "@/hooks/useFormAction";
import FormError from "@/components/auth/FormError";
import FormField, { CONTROL_CLASS } from "@/components/ui/FormField";
import { priceWarning } from "@/lib/format";
import { AMENITY_CATEGORY_LABELS, OPERATION_LABELS, PROPERTY_TYPE_LABELS, appliesTo } from "@/lib/labels";
import type {
  AmenitiesByCategoryResponse,
  PropertyResponse,
  ProvinceResponse,
  SectorResponse,
} from "@/lib/api";

interface PropertyFormProps {
  provinces: ProvinceResponse[];
  amenities: AmenitiesByCategoryResponse[];
  /** Sectores de la provincia ya guardada (al editar) */
  initialSectors?: SectorResponse[];
  property?: PropertyResponse;
}

const DETAILS = [
  { name: "bedrooms", label: "Habitaciones", min: 0, max: 50, step: 1 },
  { name: "bathrooms", label: "Baños", min: 0, max: 50, step: 1 },
  { name: "parking_spots", label: "Parqueos", min: 0, max: 50, step: 1 },
  { name: "area_m2", label: "Área (m²)", min: 0.01, max: 99999999, step: 0.01 },
  { name: "floors", label: "Niveles", min: 1, max: 200, step: 1 },
  { name: "year_built", label: "Año de construcción", min: 1800, max: 2100, step: 1 },
] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
      <h2 className="font-serif text-xl text-brand-950 mb-4">{title}</h2>
      {children}
    </section>
  );
}

const PRIMARY_BUTTON =
  "px-6 py-3 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dark transition-colors disabled:opacity-60 disabled:cursor-wait";
const SECONDARY_BUTTON =
  "px-6 py-3 bg-white border border-primary text-primary text-sm font-semibold rounded-xl hover:bg-brand-50 transition-colors disabled:opacity-60 disabled:cursor-wait";

interface ButtonsProps {
  mode: "new" | "unpublished" | "published";
  pending: boolean;
}

function Buttons({ mode, pending }: ButtonsProps) {
  const primary = {
    new: { intent: "photos", label: "Continuar con las fotos" },
    unpublished: { intent: "publish", label: "Publicar" },
    published: { intent: "save", label: "Guardar cambios" },
  }[mode];
  return (
    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
      {mode !== "published" && (
        <button type="submit" name="intent" value="save" disabled={pending} className={SECONDARY_BUTTON}>
          Guardar sin publicar
        </button>
      )}
      <button type="submit" name="intent" value={primary.intent} disabled={pending} className={PRIMARY_BUTTON}>
        {pending ? "Guardando…" : primary.label}
      </button>
    </div>
  );
}

export default function PropertyForm({
  provinces,
  amenities,
  initialSectors = [],
  property,
}: PropertyFormProps) {
  const { state, pending, formProps } = useFormAction(savePropertyAction, {});
  const [sectors, setSectors] = useState(initialSectors);
  const [sectorId, setSectorId] = useState(String(property?.sector?.id ?? ""));
  const [type, setType] = useState<PropertyType>(property?.property_type ?? "apartment");
  const [maintenance, setMaintenance] = useState(
    property?.maintenance_included ? "included" : property?.maintenance_fee ? "fee" : ""
  );
  const [oddPrice, setOddPrice] = useState<string | null>(null);
  const [provinceId, setProvinceId] = useState(property?.province.id ?? 0);
  const [position, setPosition] = useState<MapPosition | null>(
    property?.latitude != null && property.longitude != null
      ? { latitude: property.latitude, longitude: property.longitude }
      : null
  );
  const [loadingSectors, startLoading] = useTransition();
  const latestProvince = useRef(property?.province.id ?? 0);
  const formRef = useRef<HTMLFormElement>(null);
  const errors = state.fieldErrors ?? {};

  // Llevar al primer campo con error; el formulario es largo
  useEffect(() => {
    if (!state.error) return;
    const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    const target = invalid ?? formRef.current?.querySelector<HTMLElement>("[role=alert]");
    target?.scrollIntoView({ block: "center" });
    invalid?.focus({ preventScroll: true });
  }, [state]);

  function checkPrice(event: React.FormEvent<HTMLFormElement>) {
    const form = new FormData(event.currentTarget);
    setOddPrice(
      priceWarning(Number(form.get("price")), form.get("currency") as Currency, form.get("operation_type") as OperationType)
    );
  }

  function handleProvince(id: number) {
    latestProvince.current = id;
    setProvinceId(id);
    setPosition(null); // el pin era de la provincia anterior
    setSectorId("");
    setSectors([]);
    if (!id) return;
    startLoading(async () => {
      const result = await getSectorsAction(id);
      // Si cambió de provincia mientras cargaba, descartar esta respuesta
      if (latestProvince.current === id) setSectors(result);
    });
  }

  const control = (name: string) => ({
    id: name,
    name,
    className: CONTROL_CLASS,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": `${name}-note`,
  });

  const selected = new Set(property?.amenities.map((a) => a.id));
  const hidden = property?.status === "draft" || property?.status === "inactive";

  return (
    <form ref={formRef} {...formProps} onChange={checkPrice} className="max-w-3xl flex flex-col gap-6">
      {property && <input type="hidden" name="property_id" value={property.id} />}
      <FormError message={state.error} />

      <Section title="Lo básico">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="title" label="Título" required error={errors.title} hint="Ej. Apartamento de 2 habitaciones en Naco" className="sm:col-span-2">
            <input {...control("title")} required minLength={5} maxLength={200} defaultValue={property?.title} />
          </FormField>
          <FormField id="operation_type" label="Operación" required error={errors.operation_type}>
            <select {...control("operation_type")} required defaultValue={property?.operation_type ?? "sale"}>
              {Object.entries(OPERATION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </FormField>
          <FormField id="property_type" label="Tipo de propiedad" required error={errors.property_type}>
            <select {...control("property_type")} required value={type} onChange={(e) => setType(e.target.value as PropertyType)}>
              {Object.entries(PROPERTY_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </FormField>
          <FormField id="price" label="Precio" required error={errors.price} hint="Sin comas. Si es alquiler, el precio por mes." warning={oddPrice}>
            <input {...control("price")} type="number" inputMode="decimal" required min={0.01} max={9999999999999} step={0.01} defaultValue={property ? Number(property.price) : undefined} />
          </FormField>
          <FormField id="currency" label="Moneda" required error={errors.currency}>
            <select {...control("currency")} required defaultValue={property?.currency ?? "USD"}>
              <option value="USD">Dólares (US$)</option>
              <option value="DOP">Pesos dominicanos (RD$)</option>
            </select>
          </FormField>
          <FormField id="description" label="Descripción" className="sm:col-span-2">
            <textarea {...control("description")} rows={5} maxLength={10000} defaultValue={property?.description ?? ""} />
          </FormField>
        </div>
      </Section>

      <Section title="Ubicación">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="province_id" label="Provincia" required error={errors.province_id}>
            <select {...control("province_id")} required defaultValue={property?.province.id ?? ""} onChange={(e) => handleProvince(Number(e.target.value))}>
              <option value="">Elige una provincia</option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </FormField>
          <FormField id="sector_id" label="Sector">
            <select {...control("sector_id")} value={sectorId} onChange={(e) => setSectorId(e.target.value)} disabled={sectors.length === 0}>
              <option value="">
                {!provinceId
                  ? "Elige la provincia primero"
                  : loadingSectors
                    ? "Cargando sectores…"
                    : sectors.length
                      ? "Sin especificar"
                      : "Sin sectores registrados"}
              </option>
              {sectors.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </FormField>
          <FormField id="city" label="Ciudad o municipio" required error={errors.city}>
            <input {...control("city")} required minLength={2} maxLength={100} defaultValue={property?.city} />
          </FormField>
          <FormField id="address" label="Dirección" error={errors.address} hint="Se muestra en el anuncio.">
            <input {...control("address")} maxLength={255} defaultValue={property?.address ?? ""} />
          </FormField>
          <LocationField
            zone={{
              province: provinces.find((p) => p.id === provinceId),
              sector: sectors.find((s) => String(s.id) === sectorId)?.name,
            }}
            value={position}
            onChange={setPosition}
          />
        </div>
      </Section>

      <Section title="Características">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {DETAILS.filter(({ name }) => appliesTo(name, type)).map(({ name, label, min, max, step }) => (
            <FormField key={name} id={name} label={label} error={errors[name]}>
              <input {...control(name)} type="number" inputMode="decimal" min={min} max={max} step={step} defaultValue={property?.[name] != null ? Number(property[name]) : undefined} />
            </FormField>
          ))}
          {appliesTo("furnished", type) && (
            <FormField id="furnished" label="Amueblado">
              <select {...control("furnished")} defaultValue={property?.furnished == null ? "" : String(property.furnished)}>
                <option value="">Sin especificar</option>
                <option value="true">Sí</option>
                <option value="false">No</option>
              </select>
            </FormField>
          )}
          <FormField id="maintenance" label="Mantenimiento">
            <select {...control("maintenance")} value={maintenance} onChange={(e) => setMaintenance(e.target.value)}>
              <option value="">Sin especificar</option>
              <option value="included">Incluido en el precio</option>
              <option value="fee">Se paga aparte</option>
            </select>
          </FormField>
          {maintenance === "fee" && (
            <>
              <FormField id="maintenance_fee" label="Mantenimiento al mes" required error={errors.maintenance_fee}>
                <input {...control("maintenance_fee")} type="number" inputMode="decimal" required min={0.01} step={0.01} defaultValue={property?.maintenance_fee ? Number(property.maintenance_fee) : undefined} />
              </FormField>
              <FormField id="maintenance_currency" label="Moneda del mantenimiento" required>
                <select {...control("maintenance_currency")} defaultValue={property?.maintenance_currency ?? "DOP"}>
                  <option value="DOP">Pesos (RD$)</option>
                  <option value="USD">Dólares (US$)</option>
                </select>
              </FormField>
            </>
          )}
        </div>
      </Section>

      {amenities.length > 0 && (
        <Section title="Amenidades">
          <div className="space-y-5">
            {amenities.map(({ category, items }) => (
              <fieldset key={category}>
                <legend className="text-sm font-medium text-text-primary mb-2">
                  {AMENITY_CATEGORY_LABELS[category]}
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                  {items.map((amenity) => (
                    <label key={amenity.id} className="flex items-center gap-2.5 py-1.5 text-sm text-text-primary cursor-pointer">
                      <input type="checkbox" name="amenity_ids" value={amenity.id} defaultChecked={selected.has(amenity.id)} className="w-4 h-4 accent-primary" />
                      {amenity.name}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        </Section>
      )}

      <Buttons mode={!property ? "new" : hidden ? "unpublished" : "published"} pending={pending} />
    </form>
  );
}
