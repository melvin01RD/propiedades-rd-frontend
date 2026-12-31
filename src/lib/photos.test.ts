import { afterEach, describe, expect, it, vi } from "vitest";
import imageLoader from "@/lib/imageLoader";
import { photoProblem, uploadPhoto } from "@/lib/photoUpload";

describe("imageLoader", () => {
  it("pide a Cloudinary el tamaño exacto", () => {
    expect(imageLoader({ src: "https://res.cloudinary.com/demo/image/upload/v1/a/b.jpg", width: 640 })).toBe(
      "https://res.cloudinary.com/demo/image/upload/c_limit,f_auto,q_auto,w_640/v1/a/b.jpg"
    );
  });

  it("no toca imágenes de otro origen", () => {
    expect(imageLoader({ src: "/logo.png", width: 640 })).toBe("/logo.png");
  });
});

it.each([
  ["casa.JPG", 5e6, null],
  ["iphone.heic", 5e6, null],
  ["contrato.pdf", 1000, "contrato.pdf: usa una foto JPG, PNG, WebP o HEIC."],
  ["enorme.jpg", 11 * 1024 * 1024, "enorme.jpg: pesa más de 10 MB."],
])("photoProblem(%s)", (name, size, expected) => {
  expect(photoProblem({ name, size })).toBe(expected);
});

describe("uploadPhoto", () => {
  const ticket = { upload_url: "https://api.cloudinary.com/x", fields: { public_id: "p", signature: "s" } };
  const file = new File(["x"], "casa.jpg");
  afterEach(() => vi.restoreAllMocks());

  it("envía los campos firmados y devuelve solo lo que pide la API", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ public_id: "p", version: 1, signature: "r", bytes: 9 }));
    expect(await uploadPhoto(ticket, file)).toEqual({ public_id: "p", version: 1, signature: "r" });
    const body = fetchSpy.mock.calls[0][1]?.body as FormData;
    expect([...body.keys()].sort()).toEqual(["file", "public_id", "signature"]);
  });

  it("devuelve null si Cloudinary rechaza la foto o no hay conexión", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 400 }));
    expect(await uploadPhoto(ticket, file)).toBeNull();
    fetchSpy.mockRejectedValue(new TypeError("Failed to fetch"));
    expect(await uploadPhoto(ticket, file)).toBeNull();
  });
});
