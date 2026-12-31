import Link from "next/link";
import JsonLd from "@/components/ui/JsonLd";
import { SITE_URL } from "@/lib/site";

export interface Crumb {
  label: string;
  /** El último no lleva: es la página actual */
  href?: string;
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Ruta" className="mb-4 text-xs text-text-secondary">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map(({ label, href }, index) => (
          <li key={href ?? label} className="flex items-center gap-1.5 min-w-0">
            {index > 0 && <span aria-hidden>/</span>}
            {href ? (
              <Link href={href} className="hover:text-primary transition-colors">{label}</Link>
            ) : (
              <span aria-current="page" className="max-w-[200px] text-text-primary line-clamp-1">{label}</span>
            )}
          </li>
        ))}
      </ol>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map(({ label, href }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: label,
            ...(href && { item: SITE_URL + href }),
          })),
        }}
      />
    </nav>
  );
}
