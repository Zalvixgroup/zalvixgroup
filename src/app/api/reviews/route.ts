import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`reviews:${clientIp}`, 5, 15 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: "Too many review submissions. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { customerName, rating, comment, gorakhpurArea, categoryId, website } = body;

    if (website && String(website).trim().length > 0) {
      return NextResponse.json(
        { success: true, message: "Thank you for your review!" },
        { status: 201 }
      );
    }

    if (!customerName || typeof customerName !== "string" || customerName.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid name (at least 2 letters)." },
        { status: 400 }
      );
    }

    if (!comment || typeof comment !== "string" || comment.trim().length < 5) {
      return NextResponse.json(
        { success: false, error: "Please write a brief feedback comment (at least 5 characters)." },
        { status: 400 }
      );
    }

    let validCategoryId: string | null = null;
    if (categoryId) {
      const cat = await prisma.category.findUnique({
        where: { id: String(categoryId) },
        select: { id: true },
      });
      if (!cat) {
        return NextResponse.json(
          { success: false, error: "Invalid service category." },
          { status: 400 }
        );
      }
      validCategoryId = cat.id;
    }

    const starRating = Math.min(5, Math.max(1, parseInt(rating, 10) || 5));

    const review = await prisma.review.create({
      data: {
        customerName: customerName.trim().slice(0, 80),
        rating: starRating,
        comment: comment.trim().slice(0, 500),
        gorakhpurArea: (gorakhpurArea && String(gorakhpurArea).trim().slice(0, 80)) || "Gorakhpur",
        isApproved: false,
        categoryId: validCategoryId,
      },
    });

    return NextResponse.json(
      {
        success: true,
        reviewId: review.id,
        message: "Thank you! Your review has been submitted for verification.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Review creation error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error while saving review." },
      { status: 500 }
    );
  }
}
