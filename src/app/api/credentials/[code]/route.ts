import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyCredentialByCode } from "@/lib/store";
import { credentialCodeSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`verify:${ip}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const { code: rawCode } = await context.params;
  const parsed = credentialCodeSchema.safeParse(rawCode);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid credential ID format." },
      { status: 400 }
    );
  }

  try {
    const result = await verifyCredentialByCode(parsed.data, {
      userAgent: request.headers.get("user-agent"),
      logLookup: true,
    });
    const status = result.outcome === "NOT_FOUND" ? 404 : 200;
    return NextResponse.json(result, {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    });
  } catch (err) {
    console.error("Credential verification error:", err);
    return NextResponse.json(
      { error: "Unable to verify credential right now. Please try again later." },
      { status: 500 }
    );
  }
}
