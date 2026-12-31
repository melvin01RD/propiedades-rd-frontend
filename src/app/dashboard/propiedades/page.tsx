import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import NewPropertyLink from "@/components/dashboard/NewPropertyLink";
import { STATUS_LABELS } from "@/lib/labels";
import type { PropertyStatus } from "@/lib/api";
import { getCurrentUser } from "@/services/auth";
import { getMyProperties } from "@/services/properties";
import PropertyTable from "../components/PropertyTable";

export const metadata: Metadata = { title: "Mis propiedades | PropiedadesRD" };

const SAVED_MESSAGES: Record<string, string> = {
  publicada: "Tu propiedad está publicada.",
  guardada: "Cambios guardados.",
};

interface MyPropertiesPageProps {
  searchParams: Promise<{ estado?: string; page?: string; guardada?: string; error?: string }>;
}

function pageHref(status: PropertyStatus | undefined, page = 1): string {
  const params = new URLSearchParams();
  if (status) params.set("estado", status);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return `/dashboard/propiedades${query ? `?${query}` : ""}`;
}

export default async function MyPropertiesPage({ searchParams }: MyPropertiesPageProps) {
  const { estado, guardada, error: failed, page: rawPage } = await searchParams;
  const status = estado && estado in STATUS_LABELS ? (estado as PropertyStatus) : undefined;
  const page = Math.max(1, Math.trunc(Number(rawPage)) || 1);

  const [user, { data, error }] = await Promise.all([
    getCurrentUser(),
    getMyProperties({ status, page }),
  ]);

  // Al pausar la última de una página, esa página deja de existir
  if (data && page > data.pages) redirect(pageHref(status, data.pages));

  const counts = data?.status_counts;
  const total = counts ? Object.values(counts).reduce((sum, n) => sum + n, 0) : 0;
  const tabs = [
    { status: undefined, label: "Todas", count: total },
    ...(Object.keys(STATUS_LABELS) as PropertyStatus[]).map((s) => ({
      status: s,
      label: STATUS_LABELS[s],
      count: counts?.[s] ?? 0,
    })),
  ].filter((tab) => !tab.status || tab.count > 0 || tab.status === status);

  return (
    <DashboardShell user={user} title="Mis propiedades" action={<NewPropertyLink />}>
      {guardada && SAVED_MESSAGES[guardada] && (
        <p role="status" className="bg-green-50 border border-green-200 text-green-800 text-sm rounded-xl px-4 py-3">
          {SAVED_MESSAGES[guardada]}
        </p>
      )}

      {failed && (
        <p role="alert" className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {failed === "whatsapp" ? (
            <>Para publicar necesitas agregar tu WhatsApp. <Link href="/perfil" className="font-medium underline">Agregar WhatsApp</Link></>
          ) : (
            "No se pudo cambiar el estado. Intenta de nuevo en unos segundos."
          )}
        </p>
      )}

      {error || !data ? (
        <p className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-text-secondary">
          No se pudo cargar la lista. {error?.message}
        </p>
      ) : (
        <>
          {total > 0 && (
            <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
              {tabs.map((tab) => {
                const current = tab.status === status;
                return (
                  <Link
                    key={tab.label}
                    href={pageHref(tab.status)}
                    aria-current={current ? "page" : undefined}
                    className={`px-3.5 py-1.5 text-sm rounded-full border transition-colors ${
                      current
                        ? "bg-primary border-primary text-white"
                        : "bg-white border-gray-300 text-text-secondary hover:border-primary hover:text-primary"
                    }`}
                  >
                    {tab.label} {tab.count}
                  </Link>
                );
              })}
            </nav>
          )}

          {total > 0 && data.items.length === 0 ? (
            <p className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-text-secondary">
              No tienes propiedades en este estado.
            </p>
          ) : (
            <PropertyTable items={data.items} />
          )}

          {data.pages > 1 && (
            <nav aria-label="Páginas" className="flex items-center justify-between text-sm">
              {data.has_prev ? (
                <Link href={pageHref(status, page - 1)} className="font-medium text-primary hover:text-primary-dark">← Anterior</Link>
              ) : <span />}
              <span className="text-text-secondary">Página {data.page} de {data.pages}</span>
              {data.has_next ? (
                <Link href={pageHref(status, page + 1)} className="font-medium text-primary hover:text-primary-dark">Siguiente →</Link>
              ) : <span />}
            </nav>
          )}
        </>
      )}
    </DashboardShell>
  );
}
