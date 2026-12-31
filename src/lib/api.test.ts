import { describe, expect, it } from "vitest";
import { parseError } from "@/lib/api";

const respond = (status: number, body: unknown) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status });

describe("parseError", () => {
  it("lee error.message del backend", async () => {
    const error = await parseError(respond(404, { error: { code: 404, message: "Propiedad no encontrada" } }));
    expect(error).toEqual({ status: 404, message: "Propiedad no encontrada" });
  });

  it("expone los campos rechazados en un 422", async () => {
    const error = await parseError(
      respond(422, {
        error: { code: 422, message: "Validation failed", details: [{ field: "email", message: "invalid" }] },
      })
    );
    expect(error).toEqual({ status: 422, message: "Los datos enviados no son válidos.", fields: ["email"] });
  });

  it("usa un mensaje propio si la respuesta no es JSON", async () => {
    expect((await parseError(respond(502, "<html>"))).message).toBe("Ocurrió un error inesperado.");
  });
});
