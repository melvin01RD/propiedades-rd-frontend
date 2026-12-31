import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/services/auth";
import { getMyProperties } from "@/services/properties";
import DashboardShell from "@/components/dashboard/DashboardShell";
import NewPropertyLink from "@/components/dashboard/NewPropertyLink";
import KPICard from "./components/KPICard";
import PropertyTable from "./components/PropertyTable";

interface DashboardPageProps {
  searchParams: Promise<{ perfil?: string }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const { perfil } = await searchParams;
  // Parallel fetch: user data + property listing
  const [user, propertiesResult] = await Promise.all([
    getCurrentUser(),
    getMyProperties(),
  ]);

  if (user?.role === "admin") redirect("/admin");

  const propertyData = propertiesResult.data;
  const items = propertyData?.items ?? [];

  // KPI counts — sobre todas las propiedades, no solo la página actual
  const counts = propertyData?.status_counts;
  const kpi = {
    total: propertyData?.total ?? 0,
    active: counts?.active ?? 0,
    paused: counts?.inactive ?? 0,
    pending: counts?.draft ?? 0,
  };

  const greeting = user?.email
    ? user.email.split("@")[0]
    : "Agente";

  return (
    <DashboardShell
      user={user}
      title="Dashboard"
      subtitle={
        <>
          Bienvenido de vuelta,{" "}
          <span className="font-medium text-text-primary">{greeting}</span>
        </>
      }
      action={<NewPropertyLink />}
    >
      {perfil === "pendiente" && (
        <p
          role="alert"
          className="bg-amber-50 border border-amber-200 text-amber-900 text-sm rounded-xl px-4 py-3"
        >
          Tu cuenta está lista, pero no pudimos guardar tu nombre. Sin ese
          dato todavía no podrás publicar propiedades.{" "}
          <Link href="/perfil" className="font-medium underline">Completar perfil</Link>
        </p>
      )}

      {/* A. KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Total publicaciones"
          value={kpi.total}
          description="Todas las propiedades"
        />
        <KPICard
          label="Activas"
          value={kpi.active}
          description="Visibles al público"
        />
        <KPICard
          label="Pausadas"
          value={kpi.paused}
          description="Temporalmente ocultas"
        />
        <KPICard
          label="Pendientes"
          value={kpi.pending}
          description="En revisión o borrador"
        />
      </div>

      {/* B. Property table */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl text-brand-950">
            Mis propiedades
          </h2>
          {items.length > 0 && (
            <Link href="/dashboard/propiedades" className="text-sm font-medium text-primary hover:text-primary-dark">
              Ver todas
            </Link>
          )}
        </div>

        {propertiesResult.error ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
            <p className="text-sm text-text-secondary">
              No se pudo cargar la lista de propiedades.{" "}
              <span className="text-red-500">
                {propertiesResult.error.message}
              </span>
            </p>
          </div>
        ) : (
          <PropertyTable items={items} />
        )}
      </section>
    </DashboardShell>
  );
}
