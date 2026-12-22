import QRCode from "qrcode";
import { getSiteUrl } from "@/lib/config";
import { credentialCodeSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code: rawCode } = await context.params;
  const parsed = credentialCodeSchema.safeParse(rawCode);
  if (!parsed.success) {
    return new Response("Invalid credential code", { status: 400 });
  }

  const originFromReq = new URL(request.url).origin;
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ? getSiteUrl() : originFromReq;
  const targetUrl = `${baseUrl}/verify/${encodeURIComponent(parsed.data)}`;

  try {
    const svg = await QRCode.toString(targetUrl, {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 2,
      width: 240,
      color: {
        dark: "#004d54",
        light: "#ffffff",
      },
    });

    return new Response(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch (err) {
    console.error("QR generation failed:", err);
    return new Response("QR generation failed", { status: 500 });
  }
}
