import Link from "next/link";
import { cookies } from "next/headers";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/session";

const NAV_LINKS = [
  { href: "/propiedades", label: "Propiedades" },
  { href: "/propiedades?operation_type=sale", label: "En venta" },
  { href: "/propiedades?operation_type=rent", label: "En alquiler" },
];

export default async function Navbar() {
  // Solo decide qué botón mostrar; el acceso lo controla el middleware
  const store = await cookies();
  const hasSession = store.has(ACCESS_COOKIE) || store.has(REFRESH_COOKIE);

  return (
    <header className="bg-white border-b border-brand-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[calc(4rem-1px)] flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline text-2xl">🏠</span>
          <span className="font-serif text-xl text-brand-950">
            Propiedades<span className="text-primary-light">RD</span>
          </span>
        </Link>

        {/* Nav links — hidden on mobile */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link
            href={hasSession ? "/dashboard" : "/login"}
            className="inline-flex items-center whitespace-nowrap px-3 sm:px-4 py-2 text-sm font-medium text-primary border border-primary rounded-lg hover:bg-brand-50 transition-colors"
          >
            {hasSession ? "Mi panel" : "Entrar"}
          </Link>
          <Link
            href="/propiedades/nueva"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
          >
            <span aria-hidden>+</span>
            Publicar
          </Link>
        </div>
      </div>
    </header>
  );
}
