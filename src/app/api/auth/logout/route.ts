/** POST /api/auth/logout — revoca la sesión y borra las cookies. */

import { NextResponse } from "next/server";
import { endSession } from "@/services/auth";

export async function POST() {
  await endSession();
  return NextResponse.json({ success: true });
}
