import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
const jwt = (secondsFromNow: number, role = "owner") =>
  `${encode({ alg: "none" })}.${encode({ exp: Math.floor(Date.now() / 1000) + secondsFromNow, role })}.x`;

function visit(path: string, cookies: Record<string, string> = {}) {
  const cookie = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join("; ");
  return middleware(new NextRequest(`http://localhost:3000${path}`, { headers: { cookie } }));
}

function backendRenews(accessToken: string, refreshToken: string) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
    Response.json(
      { access_token: accessToken },
      { headers: { "set-cookie": `refresh_token=${refreshToken}; HttpOnly; Path=/auth` } }
    )
  );
}

afterEach(() => vi.restoreAllMocks());

describe("middleware", () => {
  it("manda al login sin sesión y conserva el destino", async () => {
    const response = await visit("/dashboard?page=2");
    const location = new URL(response.headers.get("location")!);
    expect(location.pathname).toBe("/login");
    expect(location.searchParams.get("redirect")).toBe("/dashboard?page=2");
  });

  it("exige sesión para editar, no para ver el detalle", async () => {
    const edit = await visit("/propiedad/abc/editar");
    expect(new URL(edit.headers.get("location")!).pathname).toBe("/login");
    expect((await visit("/propiedad/abc")).headers.get("location")).toBeNull();
  });

  it("deja pasar con un token vigente sin llamar al backend", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const response = await visit("/dashboard", { access_token: jwt(600) });
    expect(response.headers.get("location")).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("deja publicar a un owner porque el token trae el rol", async () => {
    const response = await visit("/propiedades/nueva", { access_token: jwt(600, "owner") });
    expect(response.headers.get("location")).toBeNull();
  });

  it("renueva la sesión vencida y guarda ambas cookies", async () => {
    const fresh = jwt(900);
    backendRenews(fresh, "nuevo-1");
    const response = await visit("/dashboard", { access_token: jwt(-10), refresh_token: "viejo-1" });
    expect(response.headers.get("location")).toBeNull();
    expect(response.cookies.get("access_token")?.value).toBe(fresh);
    expect(response.cookies.get("refresh_token")?.value).toBe("nuevo-1");
  });

  it("comparte una sola renovación entre peticiones simultáneas", async () => {
    const fetchSpy = backendRenews(jwt(900), "nuevo-2");
    await Promise.all([1, 2, 3].map(() => visit("/dashboard", { refresh_token: "viejo-2" })));
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("borra la sesión si el backend la rechaza", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 401 }));
    const response = await visit("/dashboard", { refresh_token: "revocado" });
    expect(new URL(response.headers.get("location")!).pathname).toBe("/login");
    expect(response.cookies.get("refresh_token")?.value).toBe("");
  });

  it("conserva la sesión si el backend está caído", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("ECONNREFUSED"));
    const response = await visit("/dashboard", { refresh_token: "pendiente" });
    expect(response.cookies.get("refresh_token")).toBeUndefined();
  });
});
