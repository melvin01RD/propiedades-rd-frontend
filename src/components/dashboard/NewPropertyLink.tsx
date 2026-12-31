import Link from "next/link";

export default function NewPropertyLink() {
  return (
    <Link
      href="/propiedades/nueva"
      className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-accent text-brand-950 text-sm font-semibold rounded-xl hover:brightness-95 transition-all shadow-sm"
    >
      <span aria-hidden>+</span>
      <span className="sm:hidden">Nueva</span>
      <span className="hidden sm:inline">Nueva propiedad</span>
    </Link>
  );
}
