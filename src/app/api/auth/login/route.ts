import { NextResponse } from "next/server";
import { attachSessionCookie, authenticateAdmin } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`login:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid login details." },
      { status: 400 }
    );
  }

  const auth = authenticateAdmin(parsed.data.email, parsed.data.password);
  if (!auth.ok || !auth.email) {
    return NextResponse.json({ error: auth.error ?? "Unauthorized." }, { status: auth.status ?? 401 });
  }

  const response = NextResponse.json({ ok: true, email: auth.email });
  attachSessionCookie(response, auth.email);
  return response;
}
