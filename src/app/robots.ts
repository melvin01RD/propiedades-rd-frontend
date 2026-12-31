import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Páginas personales, y las infinitas combinaciones de filtros del buscador
      disallow: ["/api/", "/dashboard", "/admin", "/perfil", "/alertas", "/favoritos", "/restablecer", "/verificar", "/baja-alertas", "/propiedades?"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
