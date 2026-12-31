/** POST /api/auth/refresh — renueva la sesión desde un Client Component. */

import { NextResponse } from "next/server";
import { refreshToken } from "@/services/auth";

export async function POST() {
  const result = await refreshToken();
  return result.success
    ? NextResponse.json({ success: true })
    : NextResponse.json({ detail: result.error }, { status: 401 });
}
