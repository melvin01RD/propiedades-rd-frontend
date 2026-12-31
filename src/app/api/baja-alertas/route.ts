/**
 * Botón "Anular suscripción" de Gmail y otros (RFC 8058): llega como POST, sin
 * cookies ni confirmación. Un navegador que abra el enlace va a la página normal.
 */
import { NextRequest, NextResponse } from "next/server";
import { unsubscribeAlerts } from "@/services/alerts";

export async function POST(request: NextRequest) {
  const { error, status } = await unsubscribeAlerts(request.nextUrl.searchParams.get("token") ?? "");
  return new NextResponse(null, { status: error ? status || 502 : 200 });
}

export function GET(request: NextRequest) {
  return NextResponse.redirect(new URL(`/baja-alertas${request.nextUrl.search}`, request.url));
}
