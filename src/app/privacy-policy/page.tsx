import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Zalvix Group doorstep home appliance repair services in Gorakhpur. Learn how we collect, use, and protect your booking information.",
  alternates: {
    canonical: "https://www.zalvixgroup.in/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Homepage</span>
        </Link>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-800 text-[11px] font-mono uppercase tracking-widest mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Legal &amp; Data Protection</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950">
          Privacy Policy
        </h1>
        <p className="text-xs font-mono text-zinc-500 mt-2">
          Effective Date: December 2026 • Zalvix Group (Gorakhpur, Uttar Pradesh)
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-10 shadow-subtle space-y-8 text-sm text-zinc-700 leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="text-lg font-bold text-zinc-950">
            1. Information We Collect
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600">
            When you book a doorstep appliance service or contact Zalvix Group through{" "}
            <span className="font-mono text-zinc-900">www.zalvixgroup.in</span>, we collect only the information required to schedule and complete your technician visit:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-zinc-600">
            <li>
              <strong className="text-zinc-900">Contact Details:</strong> Your full name and 10-digit mobile number.
            </li>
            <li>
              <strong className="text-zinc-900">Location Details:</strong> Your Gorakhpur area/colony and optional house or landmark address so our technician can reach your doorstep.
            </li>
            <li>
              <strong className="text-zinc-900">Service Request Details:</strong> The appliance category and specific service or repair you select.
            </li>
            <li>
              <strong className="text-zinc-900">Technical &amp; Usage Data:</strong> Aggregate analytics and interaction events (such as page views, booking submissions, and call or WhatsApp button clicks) via Google Analytics (<span className="font-mono">GA4</span>) to measure website performance and advertising effectiveness.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-bold text-zinc-950">
            2. How We Use Your Information
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-zinc-600">
            <li>To call or message you on WhatsApp to confirm your appointment slot.</li>
            <li>To assign and dispatch a Gorakhpur field technician to your doorstep.</li>
            <li>To send internal dispatch alerts to our service coordination team.</li>
            <li>To provide customer support and honor our 30-day doorstep warranty.</li>
            <li>To monitor and improve service quality and advertising relevance.</li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-bold text-zinc-950">
            3. Data Sharing &amp; Third-Party Services
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600">
            We do <strong className="text-zinc-900">not</strong> sell, rent, or trade your personal information to third-party marketers. Your data is processed only through essential infrastructure providers needed to operate our service:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-zinc-600">
            <li>
              <strong className="text-zinc-900">Database Hosting:</strong> Managed PostgreSQL storage for maintaining booking and warranty records.
            </li>
            <li>
              <strong className="text-zinc-900">Internal Dispatch Alerts:</strong> Transactional email delivery (Brevo) to notify our service coordinators of new bookings.
            </li>
            <li>
              <strong className="text-zinc-900">Analytics &amp; Advertising:</strong> Google Analytics / advertising tags to measure aggregate website traffic and lead conversions.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-bold text-zinc-950">
            4. Data Retention &amp; Your Rights
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600">
            We retain booking and service records for operational, warranty verification, and customer support purposes. You may request access, correction, or deletion of your personal contact details at any time by contacting us via phone or email below.
          </p>
        </section>

        <section className="space-y-2.5 pt-4 border-t border-zinc-100">
          <h2 className="text-lg font-bold text-zinc-950">
            5. Contact Us
          </h2>
          <div className="text-xs sm:text-sm text-zinc-600 space-y-1">
            <p>
              <strong className="text-zinc-900">Business Name:</strong> Zalvix Group
            </p>
            <p>
              <strong className="text-zinc-900">Service Area:</strong> Gorakhpur, Uttar Pradesh, 273001, India
            </p>
            <p>
              <strong className="text-zinc-900">Helpline:</strong>{" "}
              <a href="tel:+917307310320" className="font-mono text-zinc-900 underline">
                +91 73073 10320
              </a>
            </p>
            <p>
              <strong className="text-zinc-900">Official Contact:</strong>{" "}
              <a href="mailto:contect@zalvixgroup.in" className="font-mono text-zinc-900 underline">
                contect@zalvixgroup.in
              </a>
            </p>
            <p>
              <strong className="text-zinc-900">Customer Support:</strong>{" "}
              <a href="mailto:support@zalvixgroup.in" className="font-mono text-zinc-900 underline">
                support@zalvixgroup.in
              </a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
