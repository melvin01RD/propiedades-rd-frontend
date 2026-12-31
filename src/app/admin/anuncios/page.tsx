import type { Metadata } from "next";
import PropertyModeration from "@/components/admin/PropertyModeration";
import DashboardShell from "@/components/dashboard/DashboardShell";
import Pagination from "@/components/search/Pagination";
import { CONTROL_CLASS } from "@/components/ui/FormField";
import type { PropertyStatus } from "@/lib/api";
import { STATUS_LABELS } from "@/lib/labels";
import { getAdminProperties } from "@/services/admin";
import { requireAuth } from "@/services/auth";

export const metadata: Metadata = { title: "Anuncios | PropiedadesRD" };

interface AdminPropertiesPageProps {
  searchParams: Promise<{ q?: string; estado?: string; page?: string }>;
}

export default async function AdminPropertiesPage({ searchParams }: AdminPropertiesPageProps) {
  const { q: rawQuery, estado, page: rawPage } = await searchParams;
  const q = String(rawQuery ?? "").trim().slice(0, 100);
  const status = estado && estado in STATUS_LABELS ? (estado as PropertyStatus) : undefined;
  const page = Math.max(1, Math.trunc(Number(rawPage)) || 1);
  const [user, { data, error }] = await Promise.all([requireAuth(), getAdminProperties({ q, status, page })]);

  const href = (n: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("estado", status);
    if (n > 1) params.set("page", String(n));
    return `/admin/anuncios?${params}`;
  };

  return (
    <DashboardShell user={user} title="Anuncios" subtitle="Destacar, revisar documentos o suspender.">
      <form action="/admin/anuncios" role="search" className="flex flex-wrap max-w-4xl gap-3">
        <input type="search" name="q" defaultValue={q} maxLength={100} aria-label="Buscar anuncios" placeholder="Título, ciudad o sector" className={`${CONTROL_CLASS} flex-1 basis-56`} />
        <select name="estado" aria-label="Estado" defaultValue={status ?? ""} className={`${CONTROL_CLASS} !w-auto`}>
          <option value="">Todos los estados</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <button type="submit" className="px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors">Buscar</button>
      </form>
      {!data ? (
        <p className="p-8 text-center text-sm text-text-secondary bg-white border border-gray-200 rounded-2xl">No se pudieron cargar los anuncios. {error?.message}</p>
      ) : data.items.length === 0 ? (
        <p className="p-8 text-center text-sm text-text-secondary bg-white border border-gray-200 rounded-2xl">No hay anuncios así.</p>
      ) : (
        <ul className="max-w-4xl space-y-4">
          {data.items.map((property) => (
            <li key={property.id} className="p-5 bg-white border border-brand-100 rounded-2xl"><PropertyModeration property={property} /></li>
          ))}
        </ul>
      )}
      {data && <Pagination hrefFor={href} page={data.page} pages={data.pages} />}
    </DashboardShell>
  );
}
