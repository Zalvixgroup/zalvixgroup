import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

const MAX_STORE_ENTRIES = 5000;

/**
 * Escapes special HTML characters to prevent injection inside email templates.
 */
export function escapeHtml(input: unknown): string {
  const str = String(input ?? "");
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Extracts best-effort client IP from request headers.
 */
export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Simple in-memory fixed-window rate limiter keyed by route and client IP.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();

  if (rateLimitStore.size > MAX_STORE_ENTRIES) {
    rateLimitStore.forEach((entry, entryKey) => {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(entryKey);
      }
    });
  }

  const existing = rateLimitStore.get(key);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (existing.count >= maxRequests) {
    return false;
  }

  existing.count += 1;
  return true;
}

/**
 * Verifies the Bearer token against ADMIN_API_SECRET using constant-time comparison.
 * Fails closed if ADMIN_API_SECRET is not configured.
 */
export function verifyAdminSecret(req: Request): {
  authorized: boolean;
  misconfigured: boolean;
} {
  const expected = process.env.ADMIN_API_SECRET?.trim();
  if (!expected) {
    return { authorized: false, misconfigured: true };
  }

  const authHeader = req.headers.get("authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const provided = match?.[1]?.trim();

  if (!provided) {
    return { authorized: false, misconfigured: false };
  }

  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  if (expectedBuf.length !== providedBuf.length) {
    return { authorized: false, misconfigured: false };
  }

  return {
    authorized: timingSafeEqual(expectedBuf, providedBuf),
    misconfigured: false,
  };
}

/**
 * Returns a 503 or 401 NextResponse if admin authorization fails, or null if authorized.
 */
export function requireAdminAuth(req: Request): NextResponse | null {
  const { authorized, misconfigured } = verifyAdminSecret(req);
  if (misconfigured) {
    return NextResponse.json(
      { success: false, error: "ADMIN_API_SECRET is not configured on the server." },
      { status: 503 }
    );
  }
  if (!authorized) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
  return null;
}
