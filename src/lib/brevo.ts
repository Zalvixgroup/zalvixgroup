import { escapeHtml } from "@/lib/security";

const BREVO_SMTP_ENDPOINT = "https://api.brevo.com/v3/smtp/email";
const BREVO_ACCOUNT_ENDPOINT = "https://api.brevo.com/v3/account";
const BREVO_SENDERS_ENDPOINT = "https://api.brevo.com/v3/senders";
const REQUEST_TIMEOUT_MS = 6000;
const MAX_SEND_ATTEMPTS = 2;
const RETRY_DELAY_MS = 400;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getBrandLogoUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "";
  if (configured.startsWith("https://") && !configured.includes("localhost")) {
    return `${configured.replace(/\/+$/, "")}/logo.png`;
  }
  return "https://www.zalvixgroup.in/logo.png";
}

function buildEmailHeader(eyebrow: string, title: string): string {
  const logoUrl = escapeHtml(getBrandLogoUrl());
  const safeEyebrow = escapeHtml(eyebrow);
  const safeTitle = escapeHtml(title);

  return `
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width: 100%; margin-bottom: 16px;">
          <tr>
            <td width="52" valign="middle" style="padding: 0 12px 14px 0; width: 52px; border-bottom: 2px solid #09090b;">
              <img src="${logoUrl}" alt="Zalvix Group" width="40" height="40" style="display: block; width: 40px; height: 40px; border-radius: 8px; border: 1px solid #e4e4e7; background: #ffffff; object-fit: contain;" />
            </td>
            <td valign="middle" style="padding: 0 0 14px 0; border-bottom: 2px solid #09090b;">
              <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #71717a; font-weight: 600; display: block;">${safeEyebrow}</span>
              <h2 style="font-size: 20px; font-weight: 800; color: #09090b; margin: 4px 0 0 0; line-height: 1.25;">${safeTitle}</h2>
            </td>
          </tr>
        </table>`;
}

export interface EmailDispatchResult {
  ok: boolean;
  status?: number;
  messageId?: string;
  error?: string;
  attempts: number;
}

export interface BrevoConfigStatus {
  configured: boolean;
  hasApiKey: boolean;
  senderEmail: string;
  senderName: string;
  replyToEmail: string;
  recipients: string[];
  missing: string[];
}

export interface BookingAlertPayload {
  bookingId: string;
  customerName: string;
  phoneNumber: string;
  selectedSubService: string;
  gorakhpurArea: string;
  fullAddress?: string | null;
  inspectionFee?: number;
}

export interface CallAlertPayload {
  pageUrl: string;
  source: string;
  timestamp: string;
}

interface BrevoSendOptions {
  subject: string;
  htmlContent: string;
  tags?: string[];
}

function parseRecipients(raw: string | undefined): string[] {
  const source = raw?.trim() || "zalvixgroup@gmail.com,contect@zalvixgroup.in";
  const unique = new Set<string>();

  for (const part of source.split(",")) {
    const email = part.trim().toLowerCase();
    if (EMAIL_REGEX.test(email)) {
      unique.add(email);
    }
  }

  if (unique.size === 0) {
    unique.add("zalvixgroup@gmail.com");
  }

  return Array.from(unique);
}

/**
 * Reads and validates runtime Brevo configuration without throwing.
 */
export function getBrevoConfig(): BrevoConfigStatus {
  const apiKey = process.env.BREVO_API_KEY?.trim() || "";
  const senderEmail = (process.env.SENDER_EMAIL?.trim() || "noreply@zalvixgroup.in").toLowerCase();
  const senderName = process.env.SENDER_NAME?.trim() || "Zalvix Group";
  const replyToEmail = (process.env.REPLY_TO_EMAIL?.trim() || "support@zalvixgroup.in").toLowerCase();
  const recipients = parseRecipients(process.env.ADMIN_NOTIFICATION_EMAIL);

  const missing: string[] = [];
  if (!apiKey) missing.push("BREVO_API_KEY");
  if (!EMAIL_REGEX.test(senderEmail)) missing.push("SENDER_EMAIL");
  if (recipients.length === 0) missing.push("ADMIN_NOTIFICATION_EMAIL");

  return {
    configured: missing.length === 0,
    hasApiKey: Boolean(apiKey),
    senderEmail,
    senderName,
    replyToEmail,
    recipients,
    missing,
  };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatError(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === "AbortError") {
      return `Brevo API request timed out after ${REQUEST_TIMEOUT_MS}ms`;
    }
    return err.message;
  }
  return String(err);
}

/**
 * Unified Brevo transactional email sender with timeout, bounded transient retry,
 * and structured error reporting.
 */
export async function sendBrevoEmail(options: BrevoSendOptions): Promise<EmailDispatchResult> {
  const config = getBrevoConfig();
  const apiKey = process.env.BREVO_API_KEY?.trim() || "";

  if (!config.configured || !apiKey) {
    const error = `Brevo configuration incomplete. Missing: ${config.missing.join(", ")}`;
    console.error(`[Brevo] ${error}`);
    return { ok: false, error, attempts: 0 };
  }

  const payload = {
    sender: {
      name: config.senderName,
      email: config.senderEmail,
    },
    replyTo: {
      name: `${config.senderName} Support`,
      email: config.replyToEmail,
    },
    to: config.recipients.map((email) => ({ email })),
    subject: options.subject,
    htmlContent: options.htmlContent,
    ...(options.tags && options.tags.length > 0 ? { tags: options.tags } : {}),
  };

  let lastError = "Unknown Brevo dispatch error";
  let lastStatus: number | undefined;

  for (let attempt = 1; attempt <= MAX_SEND_ATTEMPTS; attempt++) {
    try {
      const res = await fetchWithTimeout(BREVO_SMTP_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "api-key": apiKey,
        },
        body: JSON.stringify(payload),
      });

      lastStatus = res.status;

      if (res.ok) {
        const body = (await res.json().catch(() => ({}))) as { messageId?: string };
        console.log(
          `[Brevo] Email sent (attempt ${attempt}, status ${res.status}, messageId ${body.messageId || "n/a"}) to: ${config.recipients.join(", ")}`
        );
        return {
          ok: true,
          status: res.status,
          messageId: body.messageId,
          attempts: attempt,
        };
      }

      const errBody = await res.text().catch(() => "");
      lastError = `Brevo API HTTP ${res.status}: ${errBody.slice(0, 300)}`;
      console.error(`[Brevo] Send failed (attempt ${attempt}): ${lastError}`);

      const isTransient = res.status === 429 || res.status >= 500;
      if (!isTransient || attempt === MAX_SEND_ATTEMPTS) {
        return {
          ok: false,
          status: res.status,
          error: lastError,
          attempts: attempt,
        };
      }
    } catch (err) {
      lastError = formatError(err);
      console.error(`[Brevo] Network/timeout error (attempt ${attempt}): ${lastError}`);
      if (attempt === MAX_SEND_ATTEMPTS) {
        return {
          ok: false,
          status: lastStatus,
          error: lastError,
          attempts: attempt,
        };
      }
    }

    await sleep(RETRY_DELAY_MS);
  }

  return {
    ok: false,
    status: lastStatus,
    error: lastError,
    attempts: MAX_SEND_ATTEMPTS,
  };
}

/**
 * Checks runtime configuration and live Brevo API connectivity/sender status
 * without sending any email.
 */
export async function verifyBrevoConnection(): Promise<{
  ok: boolean;
  config: BrevoConfigStatus;
  accountEmail?: string;
  emailCredits?: number;
  senderActive?: boolean;
  error?: string;
}> {
  const config = getBrevoConfig();
  const apiKey = process.env.BREVO_API_KEY?.trim() || "";

  if (!config.configured || !apiKey) {
    return {
      ok: false,
      config,
      error: `Missing required config: ${config.missing.join(", ")}`,
    };
  }

  try {
    const headers = {
      Accept: "application/json",
      "api-key": apiKey,
    };

    const [accRes, sendersRes] = await Promise.all([
      fetchWithTimeout(BREVO_ACCOUNT_ENDPOINT, { method: "GET", headers }),
      fetchWithTimeout(BREVO_SENDERS_ENDPOINT, { method: "GET", headers }),
    ]);

    if (!accRes.ok) {
      const errText = await accRes.text().catch(() => "");
      return {
        ok: false,
        config,
        error: `Brevo /account returned HTTP ${accRes.status}: ${errText.slice(0, 200)}`,
      };
    }

    const accountData = (await accRes.json().catch(() => ({}))) as {
      email?: string;
      plan?: Array<{ type?: string; credits?: number }>;
    };

    let senderActive: boolean | undefined;
    if (sendersRes.ok) {
      const sendersData = (await sendersRes.json().catch(() => ({}))) as {
        senders?: Array<{ email?: string; active?: boolean }>;
      };
      const matched = sendersData.senders?.find(
        (s) => s.email?.toLowerCase() === config.senderEmail
      );
      senderActive = matched?.active ?? false;
    }

    const freeOrEmailPlan = accountData.plan?.find((p) => typeof p.credits === "number");

    return {
      ok: senderActive !== false,
      config,
      accountEmail: accountData.email,
      emailCredits: freeOrEmailPlan?.credits,
      senderActive,
      ...(senderActive === false
        ? { error: `Configured sender ${config.senderEmail} is not active in Brevo.` }
        : {}),
    };
  } catch (err) {
    return {
      ok: false,
      config,
      error: formatError(err),
    };
  }
}

function buildBookingEmailHtml(booking: BookingAlertPayload): string {
  const cleanPhone = booking.phoneNumber.replace(/[^0-9]/g, "");
  const safeBookingId = escapeHtml(booking.bookingId);
  const safeCustomerName = escapeHtml(booking.customerName);
  const safePhone = escapeHtml(cleanPhone);
  const safeSubService = escapeHtml(booking.selectedSubService);
  const safeArea = escapeHtml(booking.gorakhpurArea);
  const safeAddress = booking.fullAddress ? escapeHtml(booking.fullAddress) : "";
  const feeAmount = booking.inspectionFee || 299;

  const whatsappUrl = `https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(
    booking.customerName
  )},%20we%20received%20your%20booking%20#${encodeURIComponent(
    booking.bookingId
  )}%20for%20${encodeURIComponent(
    booking.selectedSubService
  )}%20at%20Zalvix%20Group.%20Our%20technician%20will%20visit%20your%20address%20shortly.`;

  return `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #09090b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e7; border-radius: 12px; background: #ffffff;">
        ${buildEmailHeader("Zalvix Group Dispatch Alert", "New Doorstep Service Booking")}

        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width: 100%; background: #f4f4f5; border-radius: 8px; margin-bottom: 16px;">
          <tr>
            <td style="padding: 12px 16px; vertical-align: middle;">
              <span style="font-size: 11px; color: #71717a; text-transform: uppercase; letter-spacing: 1px; display: block;">Booking ID</span>
              <strong style="font-size: 18px; color: #09090b; font-family: monospace;">#${safeBookingId}</strong>
            </td>
            <td style="padding: 12px 16px; text-align: right; vertical-align: middle;">
              <span style="font-size: 11px; color: #71717a; text-transform: uppercase; letter-spacing: 1px; display: block;">Visiting Charge</span>
              <strong style="font-size: 14px; color: #09090b;">₹${feeAmount} (Waived on repair)</strong>
            </td>
          </tr>
        </table>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
          <tr>
            <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #71717a; width: 140px; font-weight: 500;">Customer Name:</td>
            <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #09090b; font-weight: 700;">${safeCustomerName}</td>
          </tr>
          <tr>
            <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #71717a; font-weight: 500;">Mobile Number:</td>
            <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #09090b;">
              <a href="tel:${safePhone}" style="color: #09090b; text-decoration: underline; font-weight: 700;">
                ${safePhone}
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #71717a; font-weight: 500;">Appliance Service:</td>
            <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #09090b; font-weight: 600;">${safeSubService}</td>
          </tr>
          <tr>
            <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #71717a; font-weight: 500;">Gorakhpur Area:</td>
            <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #09090b; font-weight: 600;">${safeArea}</td>
          </tr>
          ${
            safeAddress
              ? `<tr>
                  <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #71717a; font-weight: 500;">Full Address:</td>
                  <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #09090b;">${safeAddress}</td>
                </tr>`
              : ""
          }
          <tr>
            <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #71717a; font-weight: 500;">Payment Terms:</td>
            <td style="padding: 10px 8px; border-bottom: 1px solid #f4f4f5; color: #166534; font-weight: 600;">Pay After Service (Cash / UPI)</td>
          </tr>
        </table>

        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width: 100%; margin-bottom: 20px;">
          <tr>
            <td width="50%" style="padding-right: 5px;">
              <a href="tel:${safePhone}" style="display: block; text-align: center; background: #09090b; color: #ffffff; text-decoration: none; padding: 12px 14px; border-radius: 8px; font-weight: 600; font-size: 13px;">
                📞 Call Customer Now
              </a>
            </td>
            <td width="50%" style="padding-left: 5px;">
              <a href="${whatsappUrl}" style="display: block; text-align: center; background: #22c55e; color: #ffffff; text-decoration: none; padding: 12px 14px; border-radius: 8px; font-weight: 600; font-size: 13px;">
                💬 Open WhatsApp Chat
              </a>
            </td>
          </tr>
        </table>

        <div style="padding: 12px; background: #fefce8; border: 1px solid #fef08a; border-radius: 8px; font-size: 12px; color: #854d0e;">
          <strong>Quick Action Required:</strong> Please call the customer immediately to confirm their doorstep time slot and assign the nearest Gorakhpur technician.
        </div>
      </div>
    `;
}

function buildCallEmailHtml(call: CallAlertPayload): string {
  const safeSource = escapeHtml(call.source);
  const safePageUrl = escapeHtml(call.pageUrl);
  const safeTimestamp = escapeHtml(call.timestamp);

  return `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #09090b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e7; border-radius: 12px; background: #ffffff;">
        ${buildEmailHeader("Phone Dispatch Alert", "Visitor Clicked Call Button")}

        <p style="font-size: 13px; color: #52525b; margin-bottom: 16px;">
          A website visitor has tapped your phone number <strong>+91 73073 10320</strong> to make an immediate call.
        </p>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px;">
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #f4f4f5; color: #71717a; width: 140px; font-weight: 500;">Button Location:</td>
            <td style="padding: 8px; border-bottom: 1px solid #f4f4f5; color: #09090b; font-weight: 700;">${safeSource}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #f4f4f5; color: #71717a; font-weight: 500;">Page Visited:</td>
            <td style="padding: 8px; border-bottom: 1px solid #f4f4f5; color: #09090b; font-family: monospace;">${safePageUrl}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #f4f4f5; color: #71717a; font-weight: 500;">Click Time:</td>
            <td style="padding: 8px; border-bottom: 1px solid #f4f4f5; color: #09090b;">${safeTimestamp}</td>
          </tr>
        </table>

        <div style="padding: 12px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; font-size: 12px; color: #1e40af;">
          <strong>Action Reminder:</strong> Please check your phone for incoming calls from Gorakhpur customers right now.
        </div>
      </div>
    `;
}

export async function sendBrevoLeadAlert(
  booking: BookingAlertPayload
): Promise<EmailDispatchResult> {
  return sendBrevoEmail({
    subject: `🚨 NEW BOOKING #${booking.bookingId}: ${booking.selectedSubService} - ${booking.gorakhpurArea}`,
    htmlContent: buildBookingEmailHtml(booking),
    tags: ["booking-lead", booking.bookingId],
  });
}

export async function sendBrevoCallAlert(
  call: CallAlertPayload
): Promise<EmailDispatchResult> {
  return sendBrevoEmail({
    subject: `📞 CALL CLICK ALERT: Visitor clicked Call Button on [${call.source}]`,
    htmlContent: buildCallEmailHtml(call),
    tags: ["call-click-alert"],
  });
}
