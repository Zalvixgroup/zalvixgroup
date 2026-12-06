import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyBrevoConnection } from "@/lib/brevo";
import { requireAdminAuth } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const authError = requireAdminAuth(req);
  if (authError) return authError;

  try {
    const [brevoStatus, pendingCount, recentFailures] = await Promise.all([
      verifyBrevoConnection(),
      prisma.booking.count({ where: { alertSentViaBrevo: false } }),
      prisma.booking.findMany({
        where: { alertSentViaBrevo: false },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          bookingId: true,
          createdAt: true,
          alertAttempts: true,
          alertLastError: true,
        },
      }),
    ]);

    return NextResponse.json(
      {
        success: brevoStatus.ok,
        brevo: brevoStatus,
        pendingBookingAlerts: pendingCount,
        recentUnsentBookings: recentFailures,
      },
      { status: brevoStatus.ok ? 200 : 500 }
    );
  } catch (error) {
    console.error("Mail health check error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to inspect mail health.",
      },
      { status: 500 }
    );
  }
}
