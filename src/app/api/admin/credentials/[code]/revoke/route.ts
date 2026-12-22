import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { revokeCredential } from "@/lib/store";
import { credentialCodeSchema, revokeCredentialSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { code: rawCode } = await context.params;
  const codeParsed = credentialCodeSchema.safeParse(rawCode);
  if (!codeParsed.success) {
    return NextResponse.json({ error: "Invalid credential ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = revokeCredentialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid revocation reason." },
      { status: 400 }
    );
  }

  try {
    const result = await revokeCredential(codeParsed.data, parsed.data.reason);
    if (result.status === "not_found") {
      return NextResponse.json({ error: "Credential not found." }, { status: 404 });
    }
    if (result.status === "already_revoked") {
      return NextResponse.json(
        { error: "This credential has already been revoked." },
        { status: 409 }
      );
    }
    return NextResponse.json({ credential: result.record });
  } catch (err) {
    console.error("Admin revoke credential error:", err);
    return NextResponse.json({ error: "Failed to revoke credential." }, { status: 500 });
  }
}
