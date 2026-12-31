import Link from "next/link";

interface MessagePageProps {
  title: string;
  text: string;
  links: { href: string; label: string }[];
}

/** Página completa con un mensaje y a dónde ir después; el primer enlace es el principal */
export default function MessagePage({ title, text, links }: MessagePageProps) {
  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="font-serif text-3xl text-brand-950">{title}</h1>
      <p className="mt-2 mb-6 max-w-md text-sm text-text-secondary">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {links.map((link, index) => (
          <Link
            key={link.href}
            href={link.href}
            className={`px-6 py-2.5 text-sm font-semibold rounded-xl border border-primary transition-colors ${
              index === 0 ? "bg-primary text-white hover:bg-primary-dark" : "bg-white text-primary hover:bg-brand-50"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </main>
  );
}
