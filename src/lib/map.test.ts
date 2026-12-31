import { describe, expect, it } from "vitest";
import provinces from "./geo/provinces.json";
import { COUNTRY_BOUNDS, boundsOf, formatBbox, parseBbox } from "./map";

describe("parseBbox", () => {
  it("lee lo que escribe formatBbox", () => {
    expect(parseBbox(formatBbox([-70.05, 18.4, -69.75, 18.6]))).toEqual([-70.05, 18.4, -69.75, 18.6]);
  });

  it.each(["", "1,2,3", "a,b,c,d", ",,,", "-69,18,-70,19", "-70,19,-69,18", "-70,18,Infinity,19", "-200,18,-69,19"])(
    "ignora %j",
    (value) => expect(parseBbox(value)).toBeUndefined()
  );
});

describe("boundsOf", () => {
  it("contiene todos los puntos", () => {
    expect(boundsOf([{ latitude: 18.4, longitude: -69.9 }, { latitude: 19.4, longitude: -70.7 }])).toEqual([-70.7, 18.4, -69.9, 19.4]);
    expect(boundsOf([])).toBeNull();
  });

  it("un solo punto deja espacio alrededor", () => {
    const [west, south, east, north] = boundsOf([{ latitude: 18.4, longitude: -69.9 }])!;
    expect(west < east && south < north).toBe(true);
  });
});

describe("límites de provincias", () => {
  it("están las 32, cada una dentro del país", () => {
    expect(new Set(provinces.features.map((f) => f.properties.code)).size).toBe(32);
    for (const { properties } of provinces.features) {
      const [west, south, east, north] = properties.bounds;
      expect(west >= COUNTRY_BOUNDS[0] && south >= COUNTRY_BOUNDS[1] && east <= COUNTRY_BOUNDS[2] && north <= COUNTRY_BOUNDS[3], properties.code).toBe(true);
    }
  });
});
