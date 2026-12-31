import { describe, expect, it } from "vitest";
import { countIn, linksFor, resolveZone, slugify, zonePath, zoneTitle } from "./zonePages";
import type { ZoneCount } from "./api";

const SD = { id: 31, name: "Santo Domingo", code: "SD" };
const ES = { id: 7, name: "Elías Piña", code: "EP" };
const ALMA = { id: 25, name: "Alma Rosa", province_id: 31 };
const resolve = (...segments: string[]) => resolveZone("sale", segments, [SD, ES], async (id) => (id === 31 ? [ALMA] : []));

describe("resolveZone", () => {
  it("entiende cada combinación, y zonePath la devuelve igual", async () => {
    for (const segments of [[], ["santo-domingo"], ["elias-pina", "casas"], ["santo-domingo", "alma-rosa"], ["santo-domingo", "alma-rosa", "locales-comerciales"], ["terrenos"]]) {
      const page = await resolve(...segments);
      expect(page, segments.join("/")).not.toBeNull();
      expect(zonePath(page!)).toBe(["/comprar", ...segments].join("/"));
    }
  });

  it.each([["narnia"], ["santo-domingo", "narnia"], ["alma-rosa"], ["santo-domingo", "alma-rosa", "x"], ["casas", "santo-domingo"], ["santo-domingo", "alma-rosa", "x", "casas"]])(
    "no existe %j",
    async (...segments) => expect(await resolve(...segments)).toBeNull()
  );
});

it("títulos", () => {
  expect(zoneTitle({ operation: "sale", province: SD, sector: ALMA, type: "apartment" })).toBe("Apartamentos en venta en Alma Rosa, Santo Domingo");
  expect(zoneTitle({ operation: "rent" })).toBe("Propiedades en alquiler en República Dominicana");
  expect(slugify("  San José de Ocoa ")).toBe("san-jose-de-ocoa");
});

it("cuenta y enlaza solo lo que tiene anuncios", () => {
  const row = { property_type: "house", operation_type: "sale" } as const;
  const zones: ZoneCount[] = [
    { ...row, province_id: 31, sector_id: 25, count: 2 },
    { ...row, province_id: 31, sector_id: null, count: 3 },
    { ...row, province_id: 7, sector_id: null, operation_type: "rent", count: 9 },
  ];
  expect(countIn(zones, { province: SD })).toBe(5);
  expect(countIn(zones, { province: SD, sector: ALMA })).toBe(2);
  expect(linksFor([ES, SD], zones, (province) => ({ operation: "sale", province }), (p) => p.name)).toEqual([
    { label: "Santo Domingo", href: "/comprar/santo-domingo", count: 5 },
  ]);
});
