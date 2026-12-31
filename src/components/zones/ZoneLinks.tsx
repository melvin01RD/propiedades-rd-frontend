import Link from "next/link";
import type { ZoneLink } from "@/lib/zonePages";

export default function ZoneLinks({ title, links }: { title: string; links: ZoneLink[] }) {
  if (links.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 font-serif text-xl text-brand-950">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {links.map(({ label, href, count }) => (
          <li key={href}>
            <Link href={href} className="inline-flex items-center gap-2 px-4 py-2 text-sm text-text-primary bg-white border border-brand-100 rounded-full hover:border-primary hover:text-primary transition-colors">
              {label}
              <span className="text-xs text-text-secondary">{count.toLocaleString("es-DO")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
