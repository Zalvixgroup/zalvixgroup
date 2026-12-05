import { escapeHtml } from "@/lib/security";

export interface BookingAlertPayload {
  bookingId: string;
  customerName: string;
  phoneNumber: string;
  selectedSubService: string;
  gorakhpurArea: string;
  fullAddress?: string | null;
  inspectionFee?: number;
}

export async function sendBrevoLeadAlert(booking: BookingAlertPayload): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  const adminEmailEnv = process.env.ADMIN_NOTIFICATION_EMAIL || "zalvixgroup@gmail.com,contect@zalvixgroup.in";
  const senderEmail = process.env.SENDER_EMAIL || "noreply@zalvixgroup.in";
  const senderName = process.env.SENDER_NAME || "Zalvix Group";

  if (!apiKey) {
    console.warn("Brevo API key not configured. Skipping email dispatch.");
    return false;
  }

  // Parse comma-separated recipients
  const recipients = adminEmailEnv
    .split(",")
    .map((e) => e.trim())
    .filter((e) => e.length > 3 && e.includes("@"))
    .map((email) => ({ email }));

  if (recipients.length === 0) {
    recipients.push({ email: "zalvixgroup@gmail.com" });
  }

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

  const emailPayload = {
    sender: {
      name: senderName,
      email: senderEmail,
    },
    replyTo: {
      name: "Zalvix Group Support",
      email: "support@zalvixgroup.in",
    },
    to: recipients,
    subject: `🚨 NEW BOOKING #${booking.bookingId}: ${booking.selectedSubService} - ${booking.gorakhpurArea}`,
    htmlContent: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #09090b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e7; border-radius: 12px; background: #ffffff;">
        <div style="border-bottom: 2px solid #09090b; padding-bottom: 14px; margin-bottom: 16px;">
          <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #71717a; font-weight: 600;">Zalvix Group Dispatch Alert</span>
          <h2 style="font-size: 20px; font-weight: 800; color: #09090b; margin: 4px 0 0 0;">New Doorstep Service Booking</h2>
        </div>

        <div style="background: #f4f4f5; padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <span style="font-size: 11px; color: #71717a; text-transform: uppercase; letter-spacing: 1px; display: block;">Booking ID</span>
            <strong style="font-size: 18px; color: #09090b; font-family: monospace;">#${safeBookingId}</strong>
          </div>
          <div style="text-align: right;">
            <span style="font-size: 11px; color: #71717a; text-transform: uppercase; letter-spacing: 1px; display: block;">Visiting Charge</span>
            <strong style="font-size: 14px; color: #09090b;">₹${feeAmount} (Waived on repair)</strong>
          </div>
        </div>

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

        <!-- Direct Action Buttons for Coordinator -->
        <div style="display: flex; gap: 10px; margin-bottom: 20px;">
          <a href="tel:${safePhone}" style="flex: 1; text-align: center; background: #09090b; color: #ffffff; text-decoration: none; padding: 12px 16px; border-radius: 8px; font-weight: 600; font-size: 13px; display: inline-block;">
            📞 Call Customer Now
          </a>
          <a href="${whatsappUrl}" style="flex: 1; text-align: center; background: #22c55e; color: #ffffff; text-decoration: none; padding: 12px 16px; border-radius: 8px; font-weight: 600; font-size: 13px; display: inline-block;">
            💬 Open WhatsApp Chat
          </a>
        </div>

        <div style="padding: 12px; background: #fefce8; border: 1px solid #fef08a; border-radius: 8px; font-size: 12px; color: #854d0e;">
          <strong>Quick Action Required:</strong> Please call the customer immediately to confirm their doorstep time slot and assign the nearest Gorakhpur technician.
        </div>
      </div>
    `,
  };

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(emailPayload),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Brevo API notification returned error status:", res.status, err);
      return false;
    }

    console.log(`✅ Lead alert sent via Brevo for booking #${booking.bookingId} to:`, recipients.map(r => r.email).join(", "));
    return true;
  } catch (error) {
    console.error("Failed to send Brevo lead email alert:", error);
    return false;
  }
}

export interface CallAlertPayload {
  pageUrl: string;
  source: string;
  timestamp: string;
}

export async function sendBrevoCallAlert(call: CallAlertPayload): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  const adminEmailEnv = process.env.ADMIN_NOTIFICATION_EMAIL || "zalvixgroup@gmail.com,contect@zalvixgroup.in";
  const senderEmail = process.env.SENDER_EMAIL || "noreply@zalvixgroup.in";
  const senderName = process.env.SENDER_NAME || "Zalvix Group";

  if (!apiKey) return false;

  const recipients = adminEmailEnv
    .split(",")
    .map((e) => e.trim())
    .filter((e) => e.length > 3 && e.includes("@"))
    .map((email) => ({ email }));

  if (recipients.length === 0) {
    recipients.push({ email: "zalvixgroup@gmail.com" });
  }

  const safeSource = escapeHtml(call.source);
  const safePageUrl = escapeHtml(call.pageUrl);
  const safeTimestamp = escapeHtml(call.timestamp);

  const emailPayload = {
    sender: {
      name: senderName,
      email: senderEmail,
    },
    replyTo: {
      name: "Zalvix Group Support",
      email: "support@zalvixgroup.in",
    },
    to: recipients,
    subject: `📞 CALL CLICK ALERT: Visitor clicked Call Button on [${call.source}]`,
    htmlContent: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #09090b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e7; border-radius: 12px; background: #ffffff;">
        <div style="border-bottom: 2px solid #09090b; padding-bottom: 14px; margin-bottom: 16px;">
          <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #71717a; font-weight: 600;">Phone Dispatch Alert</span>
          <h2 style="font-size: 20px; font-weight: 800; color: #09090b; margin: 4px 0 0 0;">Visitor Clicked Call Button</h2>
        </div>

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
    `,
  };

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(emailPayload),
    });
    return res.ok;
  } catch (error) {
    console.error("Failed to send Brevo call click alert:", error);
    return false;
  }
}


