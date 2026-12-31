/**
 * GET /api/auth/expired — la API ya no acepta la sesión aunque el token no haya
 * vencido (se cambió la contraseña en otro dispositivo). Las páginas no pueden
 * borrar cookies, así que redirigen aquí.
 */
import { NextRequest, NextResponse } from "next/server";
import { endSession, getMe } from "@/services/auth";

export async function GET(request: NextRequest) {
  // Solo si es verdad: un enlace externo no debe poder cerrarle la sesión a nadie
  const { status } = await getMe();
  if (status !== 401) return NextResponse.redirect(new URL("/dashboard", request.url));
  await endSession();
  return NextResponse.redirect(new URL("/login?sesion=vencida", request.url));
}
