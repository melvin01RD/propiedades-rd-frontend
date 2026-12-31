/** POST /api/auth/login — para Client Components. El token nunca va en el body. */

import { NextRequest, NextResponse } from "next/server";
import { login } from "@/services/auth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const { email, password } = body ?? {};

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return NextResponse.json(
      { detail: "Email y contraseña son requeridos." },
      { status: 400 }
    );
  }

  const result = await login({ email, password });
  return result.success
    ? NextResponse.json({ success: true, user: result.user })
    : NextResponse.json({ detail: result.error }, { status: 401 });
}
