import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import PropertyGrid from "@/components/property/PropertyGrid";
import Pagination from "@/components/search/Pagination";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { internationalPhone } from "@/lib/phone";
import { findAgent } from "@/services/agents";
import { getProperties } from "@/services/properties";

interface AgentPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: AgentPageProps): Promise<Metadata> {
  const agent = await findAgent((await params).id);
  if (!agent) return { title: "Página no encontrada | PropiedadesRD" };
  const title = agent.agency_name ? `${agent.name}, ${agent.agency_name}` : agent.name;
  const description = agent.bio?.slice(0, 160) || `Propiedades publicadas por ${agent.name} en PropiedadesRD.`;
  return {
    title: `${title} | PropiedadesRD`,
    description,
    alternates: { canonical: `/agente/${agent.id}` },
    openGraph: { type: "profile", locale: "es_DO", siteName: "PropiedadesRD", title, description },
  };
}

export default async function AgentPage({ params, searchParams }: AgentPageProps) {
  const agent = await findAgent((await params).id);
  if (!agent) notFound();
  const page = Math.max(1, Math.trunc(Number((await searchParams).page)) || 1);
  const { data, error } = await getProperties({ agent_id: agent.id, page, limit: 24 });
  const phone = internationalPhone(agent.phone);
  const initials = agent.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

  return (
    <main className="bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-16">
        <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: agent.name }]} />
        <section className="flex flex-wrap items-start gap-5 p-6 mb-8 bg-white border border-brand-100 rounded-2xl">
          {agent.avatar_url ? (
            <Image src={agent.avatar_url} alt="" width={80} height={80} className="w-20 h-20 rounded-full object-cover" />
          ) : (
            <span aria-hidden className="flex items-center justify-center w-20 h-20 text-2xl font-semibold text-white bg-primary rounded-full">{initials}</span>
          )}
          <div className="flex-1 min-w-0 basis-64">
            <h1 className="font-serif text-3xl text-brand-950 break-words">{agent.name}</h1>
            <p className="mt-1 text-sm text-text-secondary">
              {["Agente", agent.agency_name, agent.license_number && `Licencia ${agent.license_number}`].filter(Boolean).join(" · ")}
            </p>
            {agent.bio && <p className="max-w-2xl mt-4 text-sm leading-relaxed text-text-primary whitespace-pre-line break-words">{agent.bio}</p>}
          </div>
          {phone && (
            <a
              href={`https://wa.me/${phone}?text=${encodeURIComponent("Hola, vi tu perfil en PropiedadesRD.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 text-sm font-semibold text-white bg-[#128C7E] rounded-xl hover:bg-[#0E6F64] transition-colors"
            >
              Escribir por WhatsApp
            </a>
          )}
        </section>

        <h2 className="mb-5 font-serif text-2xl text-brand-950">
          {data ? `${data.total} ${data.total === 1 ? "propiedad" : "propiedades"}` : "Propiedades"}
        </h2>
        {error ? (
          <p className="py-10 text-center text-sm text-text-secondary">No pudimos cargar sus anuncios. {error.message}</p>
        ) : (
          <>
            <PropertyGrid properties={data!.items} />
            <Pagination hrefFor={(n) => `/agente/${agent.id}${n > 1 ? `?page=${n}` : ""}`} page={data!.page} pages={data!.pages} />
          </>
        )}
      </div>
    </main>
  );
}
