import { expect, it } from "vitest";
import { internationalPhone } from "@/lib/phone";

it.each([
  ["809-555-1234", "18095551234"],
  ["+1 (829) 555-1234", "18295551234"],
  ["+34 612 345 678", "34612345678"],
  ["555-1234", null],
  ["", null],
  [null, null],
])("%j → %j", (input, expected) => {
  expect(internationalPhone(input)).toBe(expected);
});
