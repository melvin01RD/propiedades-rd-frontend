import type { UserResponse } from "@/lib/api";
import VerifyEmailNotice from "@/components/account/VerifyEmailNotice";
import DashboardSidebar from "@/app/dashboard/components/DashboardSidebar";

interface DashboardShellProps {
  user: UserResponse | null;
  title: string;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Marco común del panel: menú lateral, encabezado y contenido.
 * data-panel oculta el pie de página del sitio (ver globals.css).
 */
export default function DashboardShell({
  user,
  title,
  subtitle,
  action,
  children,
}: DashboardShellProps) {
  return (
    <div data-panel className="flex min-h-[calc(100vh-4rem)] bg-surface">
      <DashboardSidebar user={user} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-brand-100 px-6 py-4 flex items-center justify-between gap-4 shrink-0 lg:pl-6 pl-16">
          <div className="min-w-0">
            <h1 className="font-serif text-2xl text-brand-950">{title}</h1>
            {subtitle && <p className="text-sm text-text-secondary mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </header>
        <main className="flex-1 px-4 sm:px-6 py-6 space-y-6 pb-24 lg:pb-6">
          {user && !user.email_verified && user.role !== "admin" && <VerifyEmailNotice email={user.email} />}
          {children}
        </main>
      </div>
    </div>
  );
}
