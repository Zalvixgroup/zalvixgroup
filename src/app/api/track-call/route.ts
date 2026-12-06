import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendBrevoCallAlert } from "@/lib/brevo";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`track-call:${clientIp}`, 20, 10 * 60 * 1000)) {
      return NextResponse.json({ success: true, rateLimited: true });
    }

    const body = await req.json().catch(() => ({}));
    const pageUrl = String(body.pageUrl || "/").slice(0, 200);
    const source = String(body.source || "Direct Call Button").slice(0, 100);
    const userIp = clientIp !== "unknown" ? clientIp : null;

    // 1. Record call in database
    let logRecord = null;
    try {
      logRecord = await prisma.callLog.create({
        data: {
          pageUrl,
          source,
          userIp,
        },
      });
    } catch (dbErr) {
      console.warn("Could not save call log to DB:", dbErr);
    }

    // 2. Await Brevo alert before returning response so serverless runtimes complete delivery
    const timestamp = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    let alertSent = false;
    try {
      const alertResult = await sendBrevoCallAlert({
        pageUrl,
        source,
        timestamp,
      });
      alertSent = alertResult.ok;

      if (logRecord?.id) {
        await prisma.callLog
          .update({
            where: { id: logRecord.id },
            data: {
              alertSentViaBrevo: alertResult.ok,
              alertLastError: alertResult.ok
                ? null
                : (alertResult.error || "Unknown Brevo dispatch error").slice(0, 500),
            },
          })
          .catch((auditErr) => console.warn("Could not update callLog alert status:", auditErr));
      }
    } catch (e) {
      console.error("Error in sendBrevoCallAlert:", e);
    }

    return NextResponse.json({ success: true, logId: logRecord?.id, alertSent });
  } catch (error: any) {
    console.error("Error in /api/track-call:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
