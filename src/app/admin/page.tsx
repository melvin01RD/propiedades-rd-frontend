import type { Metadata } from "next";
import Link from "next/link";
import PropertyModeration from "@/components/admin/PropertyModeration";
import ReviewReport from "@/components/admin/ReviewReport";
import DashboardShell from "@/components/dashboard/DashboardShell";
import Pagination from "@/components/search/Pagination";
import type { ReportStatus } from "@/lib/api";
import { daysAgo } from "@/lib/format";
import { REPORT_REASON_LABELS } from "@/lib/labels";
import { getAdminReports } from "@/services/admin";
import { requireAuth } from "@/services/auth";

export const metadata: Metadata = { title: "Reportes | PropiedadesRD" };

const TABS: { status: ReportStatus; label: string }[] = [
  { status: "open", label: "Pendientes" },
  { status: "resolved", label: "Resueltos" },
  { status: "dismissed", label: "Sin problema" },
];

interface ReportsPageProps {
  searchParams: Promise<{ estado?: string; page?: string }>;
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const { estado, page: rawPage } = await searchParams;
  const status = TABS.find((tab) => tab.status === estado)?.status ?? "open";
  const page = Math.max(1, Math.trunc(Number(rawPage)) || 1);
  const [user, { data, error }] = await Promise.all([requireAuth(), getAdminReports({ status, page })]);
  const href = (s: ReportStatus, n = 1) => `/admin?estado=${s}${n > 1 ? `&page=${n}` : ""}`;

  return (
    <DashboardShell user={user} title="Reportes" subtitle="Lo que la gente avisa sobre los anuncios.">
      <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.status}
            href={href(tab.status)}
            aria-current={tab.status === status ? "page" : undefined}
            className={`px-3.5 py-1.5 text-sm rounded-full border transition-colors ${tab.status === status ? "bg-primary border-primary text-white" : "bg-white border-gray-300 text-text-secondary hover:border-primary hover:text-primary"}`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      {!data ? (
        <p className="p-8 text-center text-sm text-text-secondary bg-white border border-gray-200 rounded-2xl">No se pudieron cargar los reportes. {error?.message}</p>
      ) : data.items.length === 0 ? (
        <p className="p-8 text-center text-sm text-text-secondary bg-white border border-gray-200 rounded-2xl">
          {status === "open" ? "No hay reportes pendientes." : "No hay reportes aquí."}
        </p>
      ) : (
        <ul className="max-w-4xl space-y-4">
          {data.items.map((report) => (
            <li key={report.id} className="p-5 space-y-4 bg-white border border-brand-100 rounded-2xl">
              <div>
                <h2 className="font-semibold text-red-800">{REPORT_REASON_LABELS[report.reason]}</h2>
                {report.details && <p className="mt-1 text-sm text-text-primary whitespace-pre-line break-words">{report.details}</p>}
                <p className="mt-1 text-xs text-text-secondary">Reportado {daysAgo(report.created_at)}</p>
              </div>
              <div className="pt-4 border-t border-brand-100"><PropertyModeration property={report.property} /></div>
              {status === "open" && <ReviewReport id={report.id} />}
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination hrefFor={(n) => href(status, n)} page={data.page} pages={data.pages} />}
    </DashboardShell>
  );
}
