import { describe, expect, it } from "vitest";
import { readRefreshToken, safeRedirect } from "@/lib/session";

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
