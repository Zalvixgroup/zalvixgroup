import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  ArrowUpRight,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import { TrackedCallButton } from "@/components/ui/TrackedCallButton";
import { TrackedWhatsAppLink } from "@/components/ui/TrackedWhatsAppLink";
import {
  HeroCategoryPills,
  QuickHomeBookingForm,
} from "@/components/ui/QuickHomeBookingForm";
import { HomeServiceDirectory } from "@/components/ui/HomeServiceDirectory";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories: any[] = [];
  let areas: any[] = [];
  let reviews: any[] = [];

  try {
    [categories, areas, reviews] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        include: {
          services: {
            where: { isActive: true },
            orderBy: { displayOrder: "asc" },
          },
        },
        orderBy: { displayOrder: "asc" },
      }),
      prisma.gorakhpurArea.findMany({
        where: { isServiceable: true },
        orderBy: { displayOrder: "asc" },
      }),
      prisma.review.findMany({
        where: { isApproved: true },
        include: {
          category: {
            select: { name: true, slug: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
    ]);
  } catch (e) {
    console.error("Database connection fallback on HomePage:", e);
  }

  return (
    <div className="space-y-20 pb-20">
      {/* Editorial Monochrome Hero + Instant Booking Funnel */}
      <section className="pt-10 sm:pt-16 pb-14 sm:pb-20 border-b border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Value Prop, Quick Pills & Direct Contact */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6 pt-2">
            {/* Trust Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-900 text-xs font-mono uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-950"></span>
              <span>Gorakhpur Doorstep Appliance Service • Zalvix Group</span>
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-zinc-950 leading-[1.1]">
              Expert Home Appliance Repair at Your Doorstep in Gorakhpur.
            </h1>

            <p className="text-sm sm:text-base text-zinc-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Fast, reliable technician dispatch for AC, Refrigerator, Washing Machine, RO Water Purifier &amp; Geyser. Flat{" "}
              <span className="font-bold text-zinc-950">
                ₹299 Visiting &amp; Inspection Charge
              </span>{" "}
              —{" "}
              <span className="font-semibold text-zinc-950">
                100% waived off on repair
              </span>
              . Zero advance fee.
            </p>

            {/* Quick Appliance Shortcut Pills (1-click selects in booking form) */}
            <div className="space-y-2">
              <span className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                Quick Select Appliance
              </span>
              <HeroCategoryPills
                categories={categories.map((c) => ({
                  id: c.id,
                  name: c.name,
                  slug: c.slug,
                }))}
              />
            </div>

            {/* Direct Action Buttons (Call + WhatsApp + Browse) */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              <TrackedCallButton
                href="tel:+917307310320"
                source="Homepage Hero"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-zinc-950 text-white font-medium text-xs sm:text-sm hover:bg-zinc-800 transition shadow-sm active:scale-95"
              >
                <Phone className="w-4 h-4 text-zinc-300" />
                <span>Call +91 73073 10320</span>
              </TrackedCallButton>
              <TrackedWhatsAppLink
                href="https://wa.me/917307310320?text=Hello%20Zalvix%20Group,%20I%20need%20doorstep%20appliance%20repair%20in%20Gorakhpur."
                source="Homepage Hero WhatsApp"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-zinc-300 bg-white text-zinc-950 font-medium text-xs sm:text-sm hover:bg-zinc-50 transition"
              >
                <MessageCircle className="w-4 h-4 text-zinc-700" />
                <span>WhatsApp Dispatch</span>
              </TrackedWhatsAppLink>
              <a
                href="#appliance-directory"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3 text-zinc-700 hover:text-zinc-950 font-semibold text-xs sm:text-sm transition"
              >
                <span>Explore Services</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            {/* 3 Trust Metrics */}
            <div className="pt-4 grid grid-cols-3 max-w-xl mx-auto lg:mx-0 divide-x divide-zinc-200 text-center lg:text-left">
              <div className="pr-2 sm:pr-4">
                <span className="block font-mono text-xl sm:text-2xl font-bold text-zinc-950">
                  ₹299
                </span>
                <span className="text-[11px] sm:text-xs text-zinc-500 font-medium">
                  Visiting Fee (Waived)
                </span>
              </div>
              <div className="px-2 sm:px-4">
                <span className="block font-mono text-xl sm:text-2xl font-bold text-zinc-950">
                  Quick
                </span>
                <span className="text-[11px] sm:text-xs text-zinc-500 font-medium">
                  Coordinator Callback
                </span>
              </div>
              <div className="pl-2 sm:pl-4">
                <span className="block font-mono text-xl sm:text-2xl font-bold text-zinc-950">
                  30 Days
                </span>
                <span className="text-[11px] sm:text-xs text-zinc-500 font-medium">
                  Doorstep Warranty
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Universal Quick Booking Form */}
          <div className="lg:col-span-5 w-full max-w-xl mx-auto lg:max-w-none">
            <QuickHomeBookingForm categories={categories} areas={areas} />
          </div>
        </div>
      </section>

      {/* Searchable Appliance Services Directory */}
      <section
        id="appliance-directory"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6 border-b border-zinc-200 pb-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block mb-1">
              Directory
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950">
              All Appliance Services in Gorakhpur
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:underline"
          >
            <span>View detailed price catalog</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <HomeServiceDirectory categories={categories} />
      </section>

      {/* How It Works — Minimal Numbers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-zinc-900 text-white rounded-3xl p-8 sm:p-14 border border-zinc-800">
          <div className="max-w-2xl mb-10">
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block mb-1">
              Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Three Steps. Zero Hassle.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <span className="font-mono text-3xl font-bold text-zinc-600 block">
                01
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Book Online or Call
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Pick your appliance and area. Our Gorakhpur coordinator calls promptly to verify your preferred time slot.
              </p>
            </div>

            <div className="space-y-3">
              <span className="font-mono text-3xl font-bold text-zinc-600 block">
                02
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Experienced Technician Arrives
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Skilled field technician reaches your address with diagnostic tools and quality spares. Inspection conducted right in front of you.
              </p>
            </div>

            <div className="space-y-3">
              <span className="font-mono text-3xl font-bold text-zinc-600 block">
                03
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Fixed, Tested &amp; Pay Post-Service
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Appliance repaired and tested in your presence. 30-day warranty on workmanship &amp; parts. Visiting fee waived on repair. Pay via Cash or UPI.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Local Reviews (Only rendered when approved reviews exist) */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-zinc-200 pb-4">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block mb-1">
                  Social Proof
                </span>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950">
                  Recent Customer Feedback in Gorakhpur
                </h2>
              </div>
              <a
                href="#booking-lead-form"
                className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:underline"
              >
                <span>Book your visit now</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-3 shadow-subtle flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="w-3.5 h-3.5 text-zinc-950 fill-zinc-950"
                          />
                        ))}
                      </div>
                      {rev.category && (
                        <Link
                          href={`/services/${rev.category.slug}`}
                          className="text-[11px] font-mono text-zinc-500 hover:text-zinc-950 hover:underline"
                        >
                          {rev.category.name}
                        </Link>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
                    <span className="font-bold text-zinc-950">
                      {rev.customerName}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">
                      {rev.gorakhpurArea}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gorakhpur Coverage + Unlisted Service Rescue Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border border-zinc-200 bg-white rounded-3xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block">
              Gorakhpur Dispatch &amp; Custom Enquiries
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-zinc-950">
              Need immediate assistance or a service not listed above?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500">
              Call or WhatsApp our central Gorakhpur desk directly — we cover all major city sectors with same-day doorstep dispatch.
            </p>
            {areas.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {areas
                  .filter((a) => a.name !== "Other Gorakhpur Area")
                  .map((a) => (
                    <span
                      key={a.id}
                      className="px-2.5 py-1 rounded-full bg-zinc-50 border border-zinc-200 text-[11px] text-zinc-700 font-medium"
                    >
                      {a.name}{" "}
                      {a.pincode && (
                        <span className="font-mono text-[10px] text-zinc-400">
                          {a.pincode}
                        </span>
                      )}
                    </span>
                  ))}
              </div>
            )}
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto flex-shrink-0">
            <TrackedCallButton
              href="tel:+917307310320"
              source="Homepage Bottom Banner"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-zinc-950 text-white font-medium text-xs sm:text-sm hover:bg-zinc-800 transition"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91 73073 10320</span>
            </TrackedCallButton>
            <TrackedWhatsAppLink
              href="https://wa.me/917307310320?text=Hello%20Zalvix%20Group,%20I%20need%20assistance%20with%20an%20appliance%20service%20in%20Gorakhpur."
              source="Homepage Bottom Banner WhatsApp"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-zinc-300 bg-white text-zinc-950 font-medium text-xs sm:text-sm hover:bg-zinc-50 transition"
            >
              <MessageCircle className="w-3.5 h-3.5 text-zinc-700" />
              <span>WhatsApp Us</span>
            </TrackedWhatsAppLink>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-zinc-200 p-8 sm:p-12 space-y-8">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block mb-1">
              Transparency
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Clear answers regarding our visiting charges, spare parts, and warranty.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
              <h3 className="text-sm font-bold text-zinc-950">
                What does the ₹299 visiting charge cover?
              </h3>
              <p className="text-xs text-zinc-600 leading-relaxed">
                The flat ₹299 fee covers our technician’s doorstep arrival and full physical diagnostic testing. If you approve the estimate and proceed with repair, this ₹299 visiting charge is 100% waived off from your final bill.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
              <h3 className="text-sm font-bold text-zinc-950">
                Are there any advance payments required?
              </h3>
              <p className="text-xs text-zinc-600 leading-relaxed">
                No. You never pay in advance. You only pay after our technician finishes the inspection or completes the repair work at your home via Cash or UPI.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
              <h3 className="text-sm font-bold text-zinc-950">
                Do you provide a warranty on repairs?
              </h3>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Yes. Every appliance repair is covered under our official 30-day doorstep warranty. If the same issue recurs within 30 days, re-inspection and resolution are handled free of charge.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
              <h3 className="text-sm font-bold text-zinc-950">
                How fast can a technician reach my location?
              </h3>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Once you submit a booking request, our central Gorakhpur coordinator calls you quickly to verify your address and assign the nearest available technician for same-day doorstep service.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
