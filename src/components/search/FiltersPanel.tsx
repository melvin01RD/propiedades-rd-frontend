"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getSectorsAction } from "@/actions/properties";
import { AMENITY_CATEGORY_LABELS, OPERATION_LABELS, PROPERTY_TYPE_LABELS } from "@/lib/labels";
import { countFilters, filtersFromForm, searchHref } from "@/lib/search";
import type {
  AmenitiesByCategoryResponse,
  PropertyFilters,
  ProvinceResponse,
  SectorResponse,
} from "@/lib/api";

interface FiltersPanelProps {
  filters: PropertyFilters;
  provinces: ProvinceResponse[];
  /** Sectores de la provincia ya elegida */
  initialSectors: SectorResponse[];
  amenities: AmenitiesByCategoryResponse[];
}

const INPUT_CLASS =
  "w-full px-3 py-2 text-base lg:text-sm text-text-primary bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:bg-gray-50 disabled:text-text-secondary";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-brand-100 pt-4">
      <legend className="float-left w-full mb-2.5 text-sm font-semibold text-text-primary">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

interface ChoicesProps {
  name: string;
  options: { value: string; label: string }[];
  selected: string;
}

function Choices({ name, options, selected }: ChoicesProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(({ value, label }) => (
        <label
          key={value}
          className="px-3 py-1.5 text-sm text-text-secondary border border-gray-300 rounded-lg cursor-pointer transition-colors hover:border-primary has-[:checked]:bg-primary has-[:checked]:border-primary has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-1"
        >
          <input type="radio" name={name} value={value} defaultChecked={selected === value} className="sr-only" />
          {label}
        </label>
      ))}
    </div>
  );
}

interface RangeProps {
  name: string;
  label: string;
  min?: number;
  max?: number;
}

function Range({ name, label, min, max }: RangeProps) {
  return (
    <div className="flex items-center gap-2">
      <input type="number" inputMode="decimal" min={0} step="any" name={`${name}_min`} aria-label={`${label} mínimo`} placeholder="Mín." defaultValue={min} className={INPUT_CLASS} />
      <span aria-hidden className="text-text-secondary">–</span>
      <input type="number" inputMode="decimal" min={0} step="any" name={`${name}_max`} aria-label={`${label} máximo`} placeholder="Máx." defaultValue={max} className={INPUT_CLASS} />
    </div>
  );
}

const toOptions = (labels: Record<string, string>, all: string) => [
  { value: "", label: all },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
];

const atLeast = (numbers: number[]) => [
  { value: "", label: "Cualquiera" },
  ...numbers.map((n) => ({ value: String(n), label: `${n}+` })),
];

const CONDITIONS = [
  { name: "direct", label: "Trato directo con el propietario" },
  { name: "furnished", label: "Amueblado" },
  { name: "maintenance_included", label: "Mantenimiento incluido" },
] as const;

/** El padre le pone una `key` con los filtros: al navegar, el formulario se reinicia. */
export default function FiltersPanel({ filters, provinces, initialSectors, amenities }: FiltersPanelProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false); // solo en móvil
  const [sectors, setSectors] = useState(initialSectors);
  const [sectorId, setSectorId] = useState(String(filters.sector_id ?? ""));
  const [provinceId, setProvinceId] = useState(filters.province_id ?? 0);
  const [loadingSectors, startLoading] = useTransition();
  const [searching, startSearch] = useTransition();
  const latestProvince = useRef(provinceId);
  const active = countFilters(filters);

  function handleProvince(id: number) {
    latestProvince.current = id;
    setProvinceId(id);
    setSectorId("");
    setSectors([]);
    if (!id) return;
    startLoading(async () => {
      const result = await getSectorsAction(id);
      if (latestProvince.current === id) setSectors(result);
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = filtersFromForm(new FormData(event.currentTarget));
    startSearch(() => router.push(searchHref({ ...next, order_by: filters.order_by })));
    setOpen(false);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="filtros"
        className="lg:hidden w-full py-2.5 text-sm font-semibold text-primary bg-white border border-primary rounded-xl"
      >
        {open ? "Ocultar filtros" : active > 0 ? `Buscar y filtrar (${active})` : "Buscar y filtrar"}
      </button>

      <form
        id="filtros"
        onSubmit={handleSubmit}
        className={`${open ? "block mt-4" : "hidden"} lg:block space-y-5`}
      >
        <div>
          <label htmlFor="q" className="block mb-1.5 text-sm font-semibold text-text-primary">Buscar</label>
          <input id="q" name="q" type="search" maxLength={100} placeholder="Ciudad, sector o palabra" defaultValue={filters.q} className={INPUT_CLASS} />
        </div>

        <Section title="Operación">
          <Choices name="operation_type" options={toOptions(OPERATION_LABELS, "Todas")} selected={filters.operation_type ?? ""} />
        </Section>

        <Section title="Tipo de propiedad">
          <select name="property_type" aria-label="Tipo de propiedad" defaultValue={filters.property_type ?? ""} className={INPUT_CLASS}>
            {toOptions(PROPERTY_TYPE_LABELS, "Todos los tipos").map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Section>

        <Section title="Ubicación">
          <div className="space-y-2">
            <select name="province_id" aria-label="Provincia" value={provinceId || ""} onChange={(e) => handleProvince(Number(e.target.value))} className={INPUT_CLASS}>
              <option value="">Todas las provincias</option>
              {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select name="sector_id" aria-label="Sector" value={sectorId} onChange={(e) => setSectorId(e.target.value)} disabled={sectors.length === 0} className={INPUT_CLASS}>
              <option value="">
                {!provinceId
                  ? "Elige la provincia primero"
                  : loadingSectors
                    ? "Cargando sectores…"
                    : sectors.length
                      ? "Todos los sectores"
                      : "Sin sectores registrados"}
              </option>
              {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {filters.bbox && !provinceId && (
              <p className="flex items-center justify-between gap-2 px-3 py-2 text-sm text-text-primary bg-brand-50 rounded-lg">
                <input type="hidden" name="bbox" value={filters.bbox} />
                Zona elegida en el mapa
                <button type="button" onClick={() => startSearch(() => router.push(searchHref(filters, { bbox: undefined })))} className="font-medium text-primary hover:text-primary-dark">
                  Quitar
                </button>
              </p>
            )}
          </div>
        </Section>

        <Section title="Precio">
          <div className="space-y-2">
            <select name="currency" aria-label="Moneda del precio" defaultValue={filters.currency ?? "USD"} className={INPUT_CLASS}>
              <option value="USD">En dólares (US$)</option>
              <option value="DOP">En pesos (RD$)</option>
            </select>
            <Range name="price" label="Precio" min={filters.price_min} max={filters.price_max} />
          </div>
        </Section>

        <Section title="Habitaciones">
          <Choices name="bedrooms_min" options={atLeast([1, 2, 3, 4])} selected={String(filters.bedrooms_min ?? "")} />
        </Section>

        <Section title="Baños">
          <Choices name="bathrooms_min" options={atLeast([1, 2, 3])} selected={String(filters.bathrooms_min ?? "")} />
        </Section>

        <Section title="Área (m²)">
          <Range name="area" label="Área" min={filters.area_min} max={filters.area_max} />
        </Section>

        <Section title="Condiciones">
          {CONDITIONS.map(({ name, label }) => (
            <label key={name} className="flex items-center gap-2.5 py-1 text-sm text-text-primary cursor-pointer">
              <input type="checkbox" name={name} value="true" defaultChecked={filters[name]} className="w-4 h-4 accent-primary" />
              {label}
            </label>
          ))}
        </Section>

        {amenities.length > 0 && (
          <details open={Boolean(filters.amenity_slugs?.length)} className="border-t border-brand-100 pt-4">
            <summary className="text-sm font-semibold text-text-primary cursor-pointer">Amenidades</summary>
            <div className="mt-3 space-y-4">
              {amenities.map(({ category, items }) => (
                <fieldset key={category}>
                  <legend className="mb-1 text-xs font-medium text-text-secondary">{AMENITY_CATEGORY_LABELS[category]}</legend>
                  {items.map((amenity) => (
                    <label key={amenity.id} className="flex items-center gap-2.5 py-1 text-sm text-text-primary cursor-pointer">
                      <input type="checkbox" name="amenity_slugs" value={amenity.slug} defaultChecked={filters.amenity_slugs?.includes(amenity.slug)} className="w-4 h-4 accent-primary" />
                      {amenity.name}
                    </label>
                  ))}
                </fieldset>
              ))}
            </div>
          </details>
        )}

        <div className="flex gap-2 lg:sticky lg:bottom-0 lg:py-4 lg:bg-white">
          <button type="submit" disabled={searching} className="flex-1 py-2.5 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-60">
            {searching ? "Buscando…" : "Buscar"}
          </button>
          {active > 0 && (
            <button type="button" onClick={() => startSearch(() => router.push("/propiedades"))} className="px-4 py-2.5 text-sm font-medium text-primary border border-primary rounded-lg hover:bg-brand-50 transition-colors">
              Limpiar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
