import { describe, expect, it } from "vitest";
import { countFilters, filtersFromForm, pageNumbers, parseFilters, searchHref } from "@/lib/search";

describe("parseFilters", () => {
  it("ignora valores dañados en vez de fallar", () => {
    const filters = parseFilters({
      q: "  ", operation_type: "robar", province_id: "abc", bedrooms_min: "-2", page: "1.5", order_by: "x", currency: "EUR",
    });
    expect(countFilters(filters)).toBe(0);
    expect(filters.page).toBeUndefined();
    expect(filters.order_by).toBeUndefined();
  });

  it("descarta el sector si no hay provincia", () => {
    expect(parseFilters({ sector_id: "3" }).sector_id).toBeUndefined();
    expect(parseFilters({ sector_id: "3", province_id: "1" }).sector_id).toBe(3);
  });
});

describe("searchHref", () => {
  const filters = parseFilters({ q: "naco & más", amenity_slugs: ["piscina", "gimnasio"], page: "4" });

  it("se puede volver a leer sin perder nada", () => {
    const params = new URL(searchHref(filters, { page: 4 }), "http://x").searchParams;
    expect(parseFilters({ q: params.get("q")!, amenity_slugs: params.getAll("amenity_slugs"), page: params.get("page")! })).toEqual(filters);
  });

  it("vuelve a la página 1 al cambiar el orden", () => {
    expect(searchHref(filters, { order_by: "price_asc" })).not.toContain("page");
  });

  it("no ensucia la URL con valores por defecto", () => {
    expect(searchHref({}, { page: 1, order_by: "created_at_desc" })).toBe("/propiedades");
  });
});

it("la moneda solo se envía junto a un precio", () => {
  const form = new FormData();
  form.set("currency", "DOP");
  form.set("price_max", "");
  expect(filtersFromForm(form).currency).toBeUndefined();
  form.set("price_max", "5000000");
  expect(filtersFromForm(form)).toMatchObject({ currency: "DOP", price_max: 5_000_000 });
});

it.each([
  [1, 1, [1]],
  [1, 5, [1, 2, null, 5]],
  [3, 5, [1, 2, 3, 4, 5]],
  [6, 12, [1, null, 5, 6, 7, null, 12]],
])("pageNumbers(%i, %i)", (current, total, expected) => {
  expect(pageNumbers(current, total)).toEqual(expected);
});

describe("zona del mapa", () => {
  it("se conserva en la URL y cede ante la provincia", () => {
    const bbox = "-70.0500,18.4000,-69.7500,18.6000";
    expect(parseFilters({ bbox }).bbox).toBe(bbox);
    expect(countFilters(parseFilters({ bbox }))).toBe(1);
    expect(new URL(searchHref({ bbox }), "http://x").searchParams.get("bbox")).toBe(bbox);
    expect(parseFilters({ bbox, province_id: "1" }).bbox).toBeUndefined();
    expect(parseFilters({ bbox: "x" }).bbox).toBeUndefined();
  });
});
