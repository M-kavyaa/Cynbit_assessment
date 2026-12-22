import { NextResponse } from "next/server";
import { isAuthConfigured } from "@/lib/auth";
import { checkHealth } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const health = await checkHealth();
  return NextResponse.json(
    {
      ...health,
      authConfigured: isAuthConfigured(),
      timestamp: new Date().toISOString(),
    },
    { status: health.ok ? 200 : 503 }
  );
}
