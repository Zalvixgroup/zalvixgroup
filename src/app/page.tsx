import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import {
  Search,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  Check,
  Phone,
} from "lucide-react";
import { TrackedCallButton } from "@/components/ui/TrackedCallButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories: any[] = [];
  let areas: any[] = [];

  try {
    [categories, areas] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        include: {
          services: {
            where: { isActive: true },
            orderBy: { displayOrder: "asc" },
            take: 2,
          },
        },
        orderBy: { displayOrder: "asc" },
      }),
      prisma.gorakhpurArea.findMany({
        where: { isServiceable: true },
        orderBy: { displayOrder: "asc" },
      }),
    ]);
  } catch (e) {
    console.error("Database connection fallback on HomePage:", e);
  }

  return (
    <div className="space-y-20 pb-20">
      {/* Editorial Monochrome Hero Section */}
      <section className="pt-12 sm:pt-20 pb-16 sm:pb-24 border-b border-zinc-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          {/* Trust Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-900 text-xs font-mono uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-950"></span>
            <span>Gorakhpur Doorstep Appliance Service • Zalvix Group</span>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-950 leading-[1.1] max-w-4xl mx-auto">
            Expert Home Appliance Repair at Your Doorstep in Gorakhpur.
          </h1>

          <p className="text-sm sm:text-base text-zinc-600 max-w-2xl mx-auto leading-relaxed">
            Fast, reliable technician dispatch for AC, Refrigerator, Washing Machine, RO Water Purifier & Geyser. Flat <span className="font-bold text-zinc-950">₹299 Visiting & Inspection Charge</span> — <span className="font-semibold text-zinc-950">100% waived off on repair</span>. Zero advance fee.
          </p>

          {/* Direct Dual Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href="#appliance-directory"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-zinc-950 text-white font-medium text-xs sm:text-sm hover:bg-zinc-800 transition shadow-sm active:scale-95"
            >
              <span>Book Doorstep Visit</span>
              <ArrowUpRight className="w-4 h-4 text-zinc-400" />
            </a>
            <TrackedCallButton
              href="tel:+917307310320"
              source="Homepage Hero"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-zinc-300 bg-white text-zinc-950 font-medium text-xs sm:text-sm hover:bg-zinc-50 transition"
            >
              <Phone className="w-4 h-4 text-zinc-700" />
              <span>Call +91 73073 10320</span>
            </TrackedCallButton>
          </div>

          {/* Quick Appliance Shortcut Pills */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/services/${cat.slug}#booking-lead-form`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-medium hover:border-zinc-900 hover:text-zinc-950 transition"
              >
                <span>{cat.name}</span>
                <span className="text-[10px] font-mono text-zinc-400">→</span>
              </Link>
            ))}
          </div>

          {/* 3 Trust Metrics */}
          <div className="pt-8 grid grid-cols-3 max-w-2xl mx-auto divide-x divide-zinc-200 text-center">
            <div className="px-2 sm:px-4">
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
            <div className="px-2 sm:px-4">
              <span className="block font-mono text-xl sm:text-2xl font-bold text-zinc-950">
                30 Days
              </span>
              <span className="text-[11px] sm:text-xs text-zinc-500 font-medium">
                Doorstep Warranty
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Appliance Services Grid */}
      <section id="appliance-directory" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-8 border-b border-zinc-200 pb-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block mb-1">
              Directory
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950">
              Appliance Services in Gorakhpur
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:underline"
          >
            <span>View all listings</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-card hover:shadow-cardHover transition flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-48 w-full bg-zinc-100 overflow-hidden border-b border-zinc-100">
                  <Image
                    src={cat.thumbnailImage}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-0.5 rounded-full text-[11px] font-mono text-zinc-900 border border-zinc-200">
                    ★ {cat.rating.toFixed(1)}
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <h3 className="text-base font-bold text-zinc-950 group-hover:underline">
                    <Link href={`/services/${cat.slug}`}>
                      {cat.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                    {cat.aboutDescription}
                  </p>

                  <div className="space-y-1 pt-2">
                    {cat.shortBullets?.slice(0, 2).map((bullet: string, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-zinc-600">
                        <Check className="w-3 h-3 text-zinc-800 flex-shrink-0" />
                        <span className="line-clamp-1">{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 mt-3 flex items-center justify-between gap-3 border-t border-zinc-100 pt-3">
                <span className="text-xs font-mono text-zinc-500">
                  ₹{cat.inspectionFee} Visiting Fee
                </span>
                <Link
                  href={`/services/${cat.slug}#booking-lead-form`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-950 text-white font-medium text-xs hover:bg-zinc-800 transition active:scale-95 shadow-sm"
                >
                  <span>Book Visit</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                </Link>
              </div>
            </div>
          ))}
        </div>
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
                Fixed, Tested & Pay Post-Service
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Appliance repaired and tested in your presence. 30-day warranty on workmanship & parts. Visiting fee waived on repair. Pay via Cash or UPI.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Gorakhpur Coverage Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border border-zinc-200 bg-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block">
              Gorakhpur Dispatch
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-zinc-950">
              Need immediate technician assistance?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 max-w-lg">
              Covering Golghar, Taramandal, Medical College Rd, Civil Lines, Gorakhnath, Rustampur, Asuran, and all city sectors.
            </p>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <TrackedCallButton
              href="tel:+917307310320"
              source="Homepage Bottom Banner"
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-zinc-950 text-white font-medium text-xs sm:text-sm hover:bg-zinc-800 transition"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91 73073 10320</span>
            </TrackedCallButton>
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
