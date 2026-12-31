import Link from "next/link";
import { pageNumbers, searchHref } from "@/lib/search";
import type { PropertyFilters } from "@/lib/api";

interface PaginationProps {
  filters: PropertyFilters;
  page: number;
  pages: number;
}

const STEP_CLASS =
  "px-3 sm:px-4 py-2 text-sm text-text-primary bg-white border border-brand-100 rounded-lg hover:border-primary transition-colors";

export default function Pagination({ filters, page, pages }: PaginationProps) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Páginas" className="flex flex-wrap items-center justify-center gap-1.5 mt-10">
      {page > 1 && <Link href={searchHref(filters, { page: page - 1 })} className={STEP_CLASS}>Anterior</Link>}
      {pageNumbers(page, pages).map((number, index) =>
        number === null ? (
          <span key={`salto-${index}`} className="px-1 text-text-secondary">…</span>
        ) : (
          <Link
            key={number}
            href={searchHref(filters, { page: number })}
            aria-current={number === page ? "page" : undefined}
            className={`min-w-9 h-9 px-2 flex items-center justify-center text-sm rounded-lg transition-colors ${
              number === page
                ? "bg-primary text-white"
                : "text-text-primary bg-white border border-brand-100 hover:border-primary"
            }`}
          >
            {number}
          </Link>
        )
      )}
      {page < pages && <Link href={searchHref(filters, { page: page + 1 })} className={STEP_CLASS}>Siguiente</Link>}
    </nav>
  );
}
