import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendBrevoCallAlert } from "@/lib/brevo";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const pageUrl = body.pageUrl || "/";
    const source = body.source || "Direct Call Button";
    const userIp = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || null;

    // 1. Record call in database
    let logRecord = null;
    try {
      logRecord = await prisma.callLog.create({
        data: {
          pageUrl,
          source,
          userIp: typeof userIp === "string" ? userIp.split(",")[0].trim() : null,
        },
      });
    } catch (dbErr) {
      console.warn("Could not save call log to DB:", dbErr);
    }

    // 2. Dispatch instant Brevo alert to zalvixgroup@gmail.com
    const timestamp = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    // Fire Brevo alert asynchronously
    sendBrevoCallAlert({
      pageUrl,
      source,
      timestamp,
    }).catch((e) => console.error("Error in sendBrevoCallAlert:", e));

    return NextResponse.json({ success: true, logId: logRecord?.id });
  } catch (error: any) {
    console.error("Error in /api/track-call:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
