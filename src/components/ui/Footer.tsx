import Link from "next/link";

// Solo páginas que existen. Agregar las demás cuando se construyan.
const COLUMNS = [
  {
    title: "Explorar",
    links: [
      { label: "Todas las propiedades", href: "/propiedades" },
      { label: "Comprar por zona", href: "/comprar" },
      { label: "Alquilar por zona", href: "/alquilar" },
      { label: "Calculadora de préstamo", href: "/calculadora" },
    ],
  },
  {
    title: "Publicar",
    links: [
      { label: "Nueva propiedad", href: "/propiedades/nueva" },
      { label: "Mis propiedades", href: "/dashboard/propiedades" },
      { label: "Favoritos", href: "/favoritos" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-primary-dark text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-10">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🏠</span>
            <span className="font-serif text-xl">
              Propiedades<span className="text-primary-light">RD</span>
            </span>
          </div>
          <p className="text-sm text-brand-100/70 leading-relaxed max-w-sm">
            Encuentra, publica y administra propiedades en República Dominicana.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h3 className="text-sm font-semibold text-white mb-4">{column.title}</h3>
            <ul className="space-y-3">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-brand-100/70 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t border-white/10 max-w-7xl mx-auto px-4 sm:px-6 py-5 text-xs text-brand-100/70">
        © 2026 PropiedadesRD
      </p>
    </footer>
  );
}
