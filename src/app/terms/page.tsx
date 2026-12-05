import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms & Conditions for Zalvix Group doorstep appliance repair in Gorakhpur, including the ₹299 Visiting Charge policy, pay-after-service, and 30-day warranty.",
  alternates: {
    canonical: "https://www.zalvixgroup.in/terms",
  },
};

export default function TermsPage() {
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
          <FileText className="w-3.5 h-3.5" />
          <span>Service Terms</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs font-mono text-zinc-500 mt-2">
          Effective Date: December 2026 • Zalvix Group (Gorakhpur, Uttar Pradesh)
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-10 shadow-subtle space-y-8 text-sm text-zinc-700 leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="text-lg font-bold text-zinc-950">
            1. Doorstep Booking &amp; Confirmation
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600">
            Submitting a booking form on{" "}
            <span className="font-mono text-zinc-900">www.zalvixgroup.in</span> registers a doorstep technician visit request within Gorakhpur. Our service coordinator calls or messages you to confirm your address and preferred time slot before dispatching a technician.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-bold text-zinc-950">
            2. ₹299 Visiting Charge Policy
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-zinc-600">
            <li>
              A flat <strong className="text-zinc-900">₹299 Visiting Charge</strong> applies for sending a technician to your doorstep in Gorakhpur.
            </li>
            <li>
              <strong className="text-zinc-900">100% Waived on Repair:</strong> If you approve the repair or service estimate and proceed with the work during the visit, the ₹299 Visiting Charge is completely waived off from your final bill.
            </li>
            <li>
              If you decide not to proceed with the repair after the technician visits, only the ₹299 Visiting Charge is payable.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-bold text-zinc-950">
            3. Pay After Service (Zero Advance)
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600">
            Zalvix Group does not require any online advance payment to schedule a doorstep visit. Payment is made directly after the technician completes the visit or repair work via <strong className="text-zinc-900">Cash or UPI</strong>.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-bold text-zinc-950">
            4. 30-Day Doorstep Warranty
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600">
            Completed repairs are covered under a <strong className="text-zinc-900">30-day doorstep warranty</strong> for the same repaired fault and workmanship. This warranty does not cover physical damage, electrical power surges at the customer&apos;s premises, unauthorized third-party tampering after service, or separate unrelated appliance faults.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-bold text-zinc-950">
            5. Limitation of Liability
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600">
            Technicians evaluate repair feasibility based on appliance age, condition, and spare part availability. Zalvix Group&apos;s maximum liability for any claim related to a service visit is limited to the service fee paid by the customer for that specific order.
          </p>
        </section>

        <section className="space-y-2.5 pt-4 border-t border-zinc-100">
          <h2 className="text-lg font-bold text-zinc-950">
            6. Support &amp; Warranty Claims
          </h2>
          <div className="text-xs sm:text-sm text-zinc-600 space-y-1">
            <p>
              <strong className="text-zinc-900">Helpline:</strong>{" "}
              <a href="tel:+917307310320" className="font-mono text-zinc-900 underline">
                +91 73073 10320
              </a>{" "}
              (08:00 AM – 08:00 PM, All 7 Days)
            </p>
            <p>
              <strong className="text-zinc-900">Customer Support &amp; Warranty:</strong>{" "}
              <a href="mailto:support@zalvixgroup.in" className="font-mono text-zinc-900 underline">
                support@zalvixgroup.in
              </a>
            </p>
            <p>
              <strong className="text-zinc-900">Official Contact:</strong>{" "}
              <a href="mailto:contect@zalvixgroup.in" className="font-mono text-zinc-900 underline">
                contect@zalvixgroup.in
              </a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
