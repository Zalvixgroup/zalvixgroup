import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendBrevoLeadAlert } from "@/lib/brevo";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`bookings:${clientIp}`, 10, 10 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: "Too many booking requests. Please call +91 73073 10320 or try again shortly." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const {
      customerName,
      phoneNumber,
      categoryId,
      selectedSubService,
      gorakhpurArea,
      fullAddress,
      website,
    } = body;

    // Honeypot check for automated spam bots
    if (website && String(website).trim().length > 0) {
      return NextResponse.json(
        { success: true, bookingId: "GKP-0000", redirectUrl: "/thank-you" },
        { status: 201 }
      );
    }

    // Strict validation
    if (
      !customerName ||
      typeof customerName !== "string" ||
      customerName.trim().length < 2
    ) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid customer name (minimum 2 letters)." },
        { status: 400 }
      );
    }

    const cleanPhone = String(phoneNumber || "").replace(/[^0-9]/g, "");
    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    if (!categoryId || !selectedSubService || !gorakhpurArea) {
      return NextResponse.json(
        { success: false, error: "Service selection and Gorakhpur area are required." },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: String(categoryId), isActive: true },
      select: { id: true, inspectionFee: true },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, error: "Selected service category was not found." },
        { status: 400 }
      );
    }

    // Generate unique human-readable booking ID: GKP-XXXX
    let bookingId = `GKP-${Math.floor(1000 + Math.random() * 9000)}`;
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 5) {
      const existing = await prisma.booking.findUnique({
        where: { bookingId },
        select: { id: true },
      });
      if (!existing) {
        isUnique = true;
      } else {
        bookingId = `GKP-${Math.floor(1000 + Math.random() * 9000)}`;
        attempts++;
      }
    }

    const booking = await prisma.booking.create({
      data: {
        bookingId,
        customerName: customerName.trim().slice(0, 100),
        phoneNumber: cleanPhone,
        categoryId: category.id,
        selectedSubService: String(selectedSubService).trim().slice(0, 150),
        gorakhpurArea: String(gorakhpurArea).trim().slice(0, 100),
        fullAddress: fullAddress ? String(fullAddress).trim().slice(0, 250) : null,
        inspectionFee: category.inspectionFee || 299,
        feeStatus: "Pay After Service",
        bookingStatus: "Request Confirmed",
      },
    });

    // Await Brevo lead alert before returning response so serverless runtimes
    // do not freeze/abort the in-flight HTTP request, while keeping booking creation resilient.
    try {
      const alertResult = await sendBrevoLeadAlert({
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
          alertSentViaBrevo: alertResult.ok,
          alertSentAt: alertResult.ok ? new Date() : null,
          alertAttempts: { increment: Math.max(1, alertResult.attempts) },
          alertLastError: alertResult.ok
            ? null
            : (alertResult.error || "Unknown Brevo dispatch error").slice(0, 500),
        },
      });
    } catch (err) {
      console.error("Brevo notification dispatch/audit failure:", err);
      await prisma.booking
        .update({
          where: { id: booking.id },
          data: {
            alertAttempts: { increment: 1 },
            alertLastError: (err instanceof Error ? err.message : String(err)).slice(0, 500),
          },
        })
        .catch(() => {});
    }

    return NextResponse.json(
      {
        success: true,
        bookingId: booking.bookingId,
        redirectUrl: `/thank-you?booking_id=${booking.bookingId}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Booking API creation error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error while processing booking." },
      { status: 500 }
    );
  }
}
