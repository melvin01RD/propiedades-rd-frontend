import { describe, expect, it } from "vitest";
import { describeSearch, suggestedName, toAlertFilters } from "./alerts";
import { fromQuery, searchHref } from "./search";

describe("toAlertFilters", () => {
  it("deja la búsqueda y quita lo que es de la lista", () => {
    const filters = fromQuery("operation_type=sale&price_max=200000&currency=USD&amenity_slugs=piscina&amenity_slugs=gimnasio&order_by=price_asc&page=3");
    const alert = JSON.parse(JSON.stringify(toAlertFilters(filters)));
    expect(alert).toEqual({ operation_type: "sale", price_max: 200000, currency: "USD", amenity_slugs: ["piscina", "gimnasio"] });
    // Guardada y vuelta a abrir es la misma búsqueda
    expect(fromQuery(searchHref(alert).split("?")[1])).toEqual({ ...filters, order_by: undefined, page: undefined });
  });
});

describe("describeSearch", () => {
  it("se lee como una frase", () => {
    expect(
      describeSearch(
        { property_type: "apartment", operation_type: "sale", price_max: 200000, bedrooms_min: 2 },
        { province: "Santo Domingo", sector: "Alma Rosa" }
      )
    ).toBe("Apartamento en venta en Alma Rosa, Santo Domingo, hasta US$200,000, 2+ hab.");
    expect(describeSearch({ currency: "DOP", price_min: 1000, price_max: 5000, bbox: "x" })).toBe(
      "Propiedades en una zona del mapa, de RD$1,000 a RD$5,000"
    );
    expect(describeSearch({})).toBe("Propiedades");
  });

  it("el nombre propuesto cabe en la API", () => {
    expect(suggestedName("a".repeat(150))).toHaveLength(100);
  });
});
