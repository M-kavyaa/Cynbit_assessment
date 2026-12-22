import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { issueCredential, listCredentials } from "@/lib/store";
import { issueCredentialSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;
  const query = searchParams.get("q") ?? undefined;

  try {
    const data = await listCredentials({ status, query });
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Admin list credentials error:", err);
    return NextResponse.json({ error: "Failed to load credentials." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = issueCredentialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid credential fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const record = await issueCredential(parsed.data);
    return NextResponse.json({ credential: record }, { status: 201 });
  } catch (err) {
    console.error("Admin issue credential error:", err);
    return NextResponse.json({ error: "Failed to issue credential." }, { status: 500 });
  }
}
