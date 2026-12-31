import { describe, expect, it } from "vitest";
import { COUNTRY_BOUNDS } from "@/lib/map";
import { pickSector, provinceBounds } from "./zones";

const DN = provinceBounds("DN");
const place = (name: string, lng: number, lat: number) => ({
  geometry: { coordinates: [lng, lat] as [number, number] },
  properties: { name },
});

describe("pickSector", () => {
  it("ignora acentos y salta lo que queda fuera de la provincia", () => {
    const bounds = pickSector([place("Paraiso", -71.16, 17.99), place("Ensanche Paraíso", -69.94, 18.48)], "Paraíso", DN)!;
    expect(bounds[0]).toBeCloseTo(-69.952);
  });

  it("no acepta un lugar con otro nombre", () => {
    expect(pickSector([place("Gazcue", -69.9, 18.47)], "Naco", DN)).toBeNull();
  });
});

it("una provincia desconocida muestra el país", () => {
  expect(provinceBounds("XX")).toEqual(COUNTRY_BOUNDS);
});
