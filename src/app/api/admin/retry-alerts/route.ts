import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendBrevoLeadAlert } from "@/lib/brevo";
import { requireAdminAuth } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const authError = requireAdminAuth(req);
  if (authError) return authError;

  try {
    const body = await req.json().catch(() => ({}));
    const bookingIdFilter =
      typeof body.bookingId === "string" && body.bookingId.trim()
        ? body.bookingId.trim()
        : undefined;
    const rawLimit = Number(body.limit);
    const limit = Number.isFinite(rawLimit)
      ? Math.min(25, Math.max(1, Math.floor(rawLimit)))
      : 10;

    const pendingBookings = await prisma.booking.findMany({
      where: {
        alertSentViaBrevo: false,
        ...(bookingIdFilter ? { bookingId: bookingIdFilter } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    const results: Array<{
      bookingId: string;
      ok: boolean;
      messageId?: string;
      error?: string;
    }> = [];

    for (const booking of pendingBookings) {
      const dispatch = await sendBrevoLeadAlert({
        bookingId: booking.bookingId,
        customerName: booking.customerName,
        phoneNumber: booking.phoneNumber,
        selectedSubService: booking.selectedSubService,
        gorakhpurArea: booking.gorakhpurArea,
        fullAddress: booking.fullAddress,
        inspectionFee: booking.inspectionFee,
      });

      await prisma.booking.update({
        where: { id: booking.id },
        data: {
          alertSentViaBrevo: dispatch.ok,
          alertSentAt: dispatch.ok ? new Date() : null,
          alertAttempts: { increment: Math.max(1, dispatch.attempts) },
          alertLastError: dispatch.ok
            ? null
            : (dispatch.error || "Unknown Brevo dispatch error").slice(0, 500),
        },
      });

      results.push({
        bookingId: booking.bookingId,
        ok: dispatch.ok,
        ...(dispatch.messageId ? { messageId: dispatch.messageId } : {}),
        ...(dispatch.error ? { error: dispatch.error } : {}),
      });
    }

    const succeeded = results.filter((r) => r.ok).length;
    const failed = results.length - succeeded;

    return NextResponse.json({
      success: failed === 0,
      processed: results.length,
      succeeded,
      failed,
      results,
    });
  } catch (error) {
    console.error("Retry alerts error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to retry pending alerts.",
      },
      { status: 500 }
    );
  }
}
