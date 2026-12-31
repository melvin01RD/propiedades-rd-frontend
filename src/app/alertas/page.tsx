import type { Metadata } from "next";
import Link from "next/link";
import { toggleAlertAction } from "@/actions/alerts";
import DeleteAlertButton from "@/components/alerts/DeleteAlertButton";
import DashboardShell from "@/components/dashboard/DashboardShell";
import type { PropertyFilters } from "@/lib/api";
import { searchHref } from "@/lib/search";
import { getAlerts } from "@/services/alerts";
import { requireAuth } from "@/services/auth";

export const metadata: Metadata = { title: "Mis alertas | PropiedadesRD" };

interface AlertsPageProps {
  searchParams: Promise<{ creada?: string }>;
}

const DATE = new Intl.DateTimeFormat("es-DO", { day: "numeric", month: "long", timeZone: "America/Santo_Domingo" });

export default async function AlertsPage({ searchParams }: AlertsPageProps) {
  const [user, { data: alerts, error }, { creada }] = await Promise.all([requireAuth(), getAlerts(), searchParams]);

  return (
    <DashboardShell
      user={user}
      title="Mis alertas"
      subtitle="Un correo al día, solo si hay propiedades nuevas."
      action={
        <Link href="/propiedades" className="shrink-0 px-4 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors">
          Nueva alerta
        </Link>
      }
    >
      {creada && (
        <p role="status" className="px-4 py-3 text-sm text-green-900 bg-green-50 border border-green-200 rounded-xl">
          Alerta creada. Te avisaremos de lo que se publique a partir de ahora.
        </p>
      )}
      {error ? (
        <p className="p-8 text-center text-sm text-text-secondary bg-white border border-gray-200 rounded-2xl">
          No se pudieron cargar tus alertas. {error.message}
        </p>
      ) : alerts?.length ? (
        <ul className="max-w-3xl space-y-3">
          {alerts.map((alert) => {
            const name = alert.name ?? "Alerta sin nombre";
            return (
              <li key={alert.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 bg-white border border-brand-100 rounded-2xl">
                <div className="min-w-0 flex-1 basis-64">
                  <h2 className="font-semibold text-text-primary break-words">{name}</h2>
                  <p className="mt-0.5 text-sm text-text-secondary">
                    {alert.is_active ? "Activa" : "Pausada"}
                    {" · "}
                    {alert.last_triggered_at
                      ? `Último aviso: ${DATE.format(new Date(alert.last_triggered_at))}`
                      : "Todavía no hay novedades"}
                  </p>
                </div>
                <div className="flex items-center gap-5 text-sm font-medium text-primary">
                  <Link href={searchHref(alert.filters as PropertyFilters)} className="py-1 hover:text-primary-dark">Ver búsqueda</Link>
                  <form action={toggleAlertAction}>
                    <input type="hidden" name="id" value={alert.id} />
                    <input type="hidden" name="active" value={String(!alert.is_active)} />
                    <button type="submit" aria-label={`${alert.is_active ? "Pausar" : "Activar"} la alerta ${name}`} className="py-1 hover:text-primary-dark">
                      {alert.is_active ? "Pausar" : "Activar"}
                    </button>
                  </form>
                  <DeleteAlertButton id={alert.id} name={name} />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="px-6 py-16 text-center bg-white border border-gray-200 rounded-2xl">
          <h2 className="font-serif text-xl text-brand-950 mb-2">Todavía no tienes alertas</h2>
          <p className="max-w-sm mx-auto mb-6 text-sm text-text-secondary">
            Busca lo que te interesa, pulsa “Crear alerta” y te escribimos cuando se publique algo así.
          </p>
          <Link href="/propiedades" className="inline-block px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors">
            Buscar propiedades
          </Link>
        </div>
      )}
    </DashboardShell>
  );
}
