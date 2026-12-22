import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listAuditLogs } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const rawLimit = Number(searchParams.get("limit") ?? 40);
  const limit = Number.isFinite(rawLimit) ? rawLimit : 40;

  try {
    const logs = await listAuditLogs(limit);
    return NextResponse.json({ logs }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Admin audit logs error:", err);
    return NextResponse.json({ error: "Failed to load audit logs." }, { status: 500 });
  }
}
