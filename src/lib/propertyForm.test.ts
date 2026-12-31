import { describe, expect, it } from "vitest";
import { parsePropertyForm } from "@/lib/propertyForm";

const VALID = {
  title: "Apartamento en Naco",
  property_type: "apartment",
  operation_type: "sale",
  price: "150000",
  currency: "USD",
  province_id: "1",
  city: "Santo Domingo",
};

function form(values: Record<string, string>, amenities: string[] = []) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  amenities.forEach((id) => data.append("amenity_ids", id));
  return data;
}

describe("parsePropertyForm", () => {
  it("convierte números y manda null en lo que quedó vacío", () => {
    const { data, errors } = parsePropertyForm(
      form({ ...VALID, bedrooms: "2", bathrooms: "", area_m2: "85.5", sector_id: "" }, ["3", "7"])
    );
    expect(errors).toBeNull();
    expect(data).toMatchObject({
      price: 150000, bedrooms: 2, bathrooms: null, area_m2: 85.5, sector_id: null, amenity_ids: [3, 7],
    });
  });

  it("el pin es opcional y va completo o no va", () => {
    const pin = parsePropertyForm(form({ ...VALID, latitude: "18.4895", longitude: "-69.856" })).data;
    expect(pin).toMatchObject({ latitude: 18.4895, longitude: -69.856 });
    const incomplete: Record<string, string>[] = [{}, { latitude: "", longitude: "" }, { latitude: "18.48" }];
    for (const values of incomplete) {
      expect(parsePropertyForm(form({ ...VALID, ...values })).data).toMatchObject({ latitude: null, longitude: null });
    }
  });

  it("un terreno no lleva habitaciones aunque el formulario las mande", () => {
    const { data } = parsePropertyForm(form({ ...VALID, property_type: "land", bedrooms: "3", furnished: "true", area_m2: "500" }));
    expect(data).toMatchObject({ bedrooms: null, furnished: null, area_m2: 500 });
  });

  it("mantenimiento: incluido, con monto o sin especificar", () => {
    const parse = (values: Record<string, string>) => parsePropertyForm(form({ ...VALID, maintenance_fee: "3500", ...values }));
    expect(parse({ maintenance: "fee" }).data).toMatchObject({ maintenance_fee: 3500, maintenance_included: false, maintenance_currency: "DOP" });
    expect(parse({ maintenance: "included" }).data).toMatchObject({ maintenance_fee: null, maintenance_included: true });
    expect(parse({}).data).toMatchObject({ maintenance_fee: null, maintenance_included: false });
    expect(parse({ maintenance: "fee", maintenance_fee: "" }).errors).toHaveProperty("maintenance_fee");
  });

  it("acepta 0 habitaciones (estudio)", () => {
    expect(parsePropertyForm(form({ ...VALID, bedrooms: "0" })).data?.bedrooms).toBe(0);
  });

  it.each([
    ["title", "Casa"],
    ["price", "0"],
    ["price", "abc"],
    ["price", ""],
    ["province_id", ""],
    ["city", "X"],
    ["property_type", "castillo"],
    ["bedrooms", "2.5"],
    ["year_built", "20155"],
  ])("rechaza %s = %j", (name, value) => {
    const { data, errors } = parsePropertyForm(form({ ...VALID, [name]: value }));
    expect(data).toBeNull();
    expect(Object.keys(errors ?? {})).toEqual([name]);
  });
});
