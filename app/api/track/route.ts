import { NextRequest, NextResponse } from "next/server";
import { recordPageView } from "../../lib/analytics";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const pagePath = typeof body?.path === "string" ? body.path.slice(0, 200) : "";
    const referrer = typeof body?.referrer === "string" ? body.referrer.slice(0, 400) : "";
    const userAgent = request.headers.get("user-agent") || "";
    const forwardedFor = request.headers.get("x-forwarded-for") || "";
    const clientIp = forwardedFor.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";

    if (pagePath) {
      recordPageView({ pagePath, referrer, userAgent, clientIp });
    }
  } catch (err) {
    console.warn("[track] Error recording pageview:", err);
  }

  return new NextResponse(null, { status: 204 });
}
