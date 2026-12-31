import { afterEach, describe, expect, it, vi } from "vitest";
import { readRefreshToken, safeRedirect, visitorHeaders } from "@/lib/session";

describe("safeRedirect", () => {
  it.each(["/dashboard", "/propiedades?page=2", "/favoritos#x"])("acepta %s", (path) => {
    expect(safeRedirect(path)).toBe(path);
  });

  it.each(["https://malo.com", "//malo.com", "/\\malo.com", "/\t/malo.com", "/.//malo.com", "javascript:alert(1)", "", null, ["/a"]])(
    "rechaza %j",
    (target) => {
      expect(safeRedirect(target)).toBe("/dashboard");
    }
  );
});

describe("readRefreshToken", () => {
  it("encuentra la cookie entre varias", () => {
    const headers = new Headers();
    headers.append("set-cookie", "otra=1; Path=/");
    headers.append("set-cookie", "refresh_token=abc.def; HttpOnly; Path=/auth");
    expect(readRefreshToken(headers)).toBe("abc.def");
  });

  it("devuelve null si no viene", () => {
    expect(readRefreshToken(new Headers())).toBeNull();
  });
});

describe("visitorHeaders", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("envía la IP junto con la clave compartida", () => {
    vi.stubEnv("FRONTEND_SECRET", "clave");
    expect(visitorHeaders("200.1.2.3")).toEqual({
      "X-Forwarded-For": "200.1.2.3",
      "X-Frontend-Secret": "clave",
    });
  });

  it("no envía nada si falta la clave o la IP", () => {
    vi.stubEnv("FRONTEND_SECRET", "");
    expect(visitorHeaders("200.1.2.3")).toEqual({});
    vi.stubEnv("FRONTEND_SECRET", "clave");
    expect(visitorHeaders(null)).toEqual({});
  });
});
