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
  Wrench,
  Sparkles,
  MapPin,
  CheckCircle2,
  FileCheck2,
  BadgeCheck,
  Star,
} from "lucide-react";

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
            take: 3,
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
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* Editorial High-Authority Hero Section */}
      <section className="relative pt-10 sm:pt-16 pb-14 sm:pb-20 border-b border-zinc-200 bg-white overflow-hidden">
        {/* Subtle grid texture overlay for depth (removes flat AI slop feel) */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f4f4f5_1px,transparent_1px),linear-gradient(to_bottom,#f4f4f5_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 sm:space-y-8">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-100 border border-zinc-300/80 text-zinc-900 text-xs font-mono uppercase tracking-widest shadow-xs">
            <span className="w-2 h-2 rounded-full bg-zinc-950 animate-pulse"></span>
            <span>Gorakhpur&apos;s Verified Appliance Care Network</span>
          </div>

          {/* Headline - Human-crafted, authoritative, rich in keywords */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-950 leading-[1.12] max-w-4xl mx-auto">
            Certified Doorstep Home Appliance Repair in Gorakhpur.
          </h1>

          <p className="text-sm sm:text-base text-zinc-600 max-w-2xl mx-auto leading-relaxed font-normal">
            Precision maintenance for Air Conditioners, Refrigerators, Washing Machines, RO Water Purifiers, and Geysers. Transparent flat ₹299 visiting charge — <span className="font-semibold text-zinc-950">100% waived off on repair</span>. Zero advance fee.
          </p>

          {/* Quick Search & Appliance Navigator */}
          <div className="max-w-xl mx-auto pt-1">
            <Link
              href="/services"
              className="flex items-center justify-between p-2 pl-4 rounded-full bg-zinc-50 border border-zinc-300 hover:border-zinc-900 transition-all duration-200 group shadow-sm hover:shadow-md"
            >
              <div className="flex items-center gap-2.5 text-zinc-400 group-hover:text-zinc-800 transition">
                <Search className="w-4 h-4 text-zinc-600" />
                <span className="text-xs sm:text-sm font-medium">
                  Search AC, Refrigerator, Washing Machine, RO, Geyser...
                </span>
              </div>
              <span className="px-4 py-2 rounded-full bg-zinc-950 text-white font-medium text-xs group-hover:bg-zinc-800 transition shadow-xs">
                Browse
              </span>
            </Link>
          </div>

          {/* 3 Core Trust Pillars with subtle borders */}
          <div className="pt-6 sm:pt-8 grid grid-cols-3 max-w-2xl mx-auto divide-x divide-zinc-200 border-t border-zinc-100 text-center">
            <div className="px-2 sm:px-4">
              <span className="block font-mono text-xl sm:text-2xl font-bold text-zinc-950">
                ₹299
              </span>
              <span className="text-[11px] sm:text-xs text-zinc-500 font-medium">
                Visiting Fee (Waived on Repair)
              </span>
            </div>
            <div className="px-2 sm:px-4">
              <span className="block font-mono text-xl sm:text-2xl font-bold text-zinc-950">
                10 Mins
              </span>
              <span className="text-[11px] sm:text-xs text-zinc-500 font-medium">
                Coordinator Callback SLA
              </span>
            </div>
            <div className="px-2 sm:px-4">
              <span className="block font-mono text-xl sm:text-2xl font-bold text-zinc-950">
                30 Days
              </span>
              <span className="text-[11px] sm:text-xs text-zinc-500 font-medium">
                Doorstep Service Guarantee
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Appliance Services Directory Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 mb-8 border-b border-zinc-200 pb-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block mb-1">
              Service Catalog
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
              Select Your Appliance
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
              Experienced technicians with digital diagnostics and OEM spare parts across Gorakhpur.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 hover:text-zinc-600 transition"
          >
            <span>View All Services</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-zinc-200/90 overflow-hidden shadow-card hover:shadow-cardHover transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-52 w-full bg-zinc-100 overflow-hidden border-b border-zinc-100">
                  <Image
                    src={cat.thumbnailImage}
                    alt={`${cat.name} in Gorakhpur`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition duration-500 ease-out"
                  />
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-[11px] font-mono text-zinc-900 border border-zinc-200/80 shadow-xs flex items-center gap-1">
                    <Star className="w-3 h-3 text-zinc-950 fill-zinc-950" />
                    <span>{cat.rating.toFixed(1)}</span>
                    <span className="text-zinc-400">({cat.reviewCount}+)</span>
                  </div>
                </div>

                <div className="p-6 space-y-3">
                  <h3 className="text-lg font-bold text-zinc-950 group-hover:underline">
                    <Link href={`/services/${cat.slug}#booking-lead-form`}>
                      {cat.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                    {cat.aboutDescription}
                  </p>

                  <div className="space-y-1.5 pt-2 border-t border-zinc-100">
                    {cat.shortBullets?.slice(0, 3).map((bullet: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-zinc-600">
                        <Check className="w-3.5 h-3.5 text-zinc-900 flex-shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0 mt-2 flex items-center justify-between gap-3 border-t border-zinc-100 pt-4">
                <div>
                  <span className="block text-[11px] font-mono text-zinc-400">Visiting Charge</span>
                  <span className="text-sm font-bold font-mono text-zinc-950">₹{cat.inspectionFee}</span>
                </div>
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

      {/* Why Choose Zalvix Group — Deep Authority Content for Google SEO & AI */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-zinc-50 border border-zinc-200 rounded-3xl p-8 sm:p-12">
          <div className="max-w-3xl mb-8 space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block">
              Core Principles
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
              Why Gorakhpur Chooses Zalvix Group for Appliance Care
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
              We eliminate hidden charges, inflated parts estimates, and unverified local mechanics. Our technicians follow structured SOPs for testing, diagnostics, and component replacement.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-white border border-zinc-200/90 space-y-2 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center">
                <FileCheck2 className="w-5 h-5 text-zinc-900" />
              </div>
              <h3 className="text-sm font-bold text-zinc-950">Flat ₹299 Visiting Charge</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Full transparent diagnosis. If you proceed with the repair work, this fee is 100% waived from your final invoice.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-zinc-200/90 space-y-2 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center">
                <BadgeCheck className="w-5 h-5 text-zinc-900" />
              </div>
              <h3 className="text-sm font-bold text-zinc-950">30-Day Doorstep Guarantee</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Every repair job includes post-service assurance. If the same fault reoccurs within 30 days, re-inspection is completely free.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-zinc-200/90 space-y-2 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center">
                <Wrench className="w-5 h-5 text-zinc-900" />
              </div>
              <h3 className="text-sm font-bold text-zinc-950">100% Genuine Spares</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                We only deploy certified OEM compatible components, capacitors, compressors, thermostats, and food-grade RO filters.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-zinc-200/90 space-y-2 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-zinc-900" />
              </div>
              <h3 className="text-sm font-bold text-zinc-950">10-Minute Dispatch SLA</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                No endless waiting. As soon as you submit a booking request, our local coordinator calls within 10 minutes to verify your slot.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works — Minimal Numbers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-zinc-950 text-white rounded-3xl p-8 sm:p-14 border border-zinc-900">
          <div className="max-w-2xl mb-10 space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block">
              Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Three Steps. Complete Transparency.
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Simple booking without upfront payments or credit card requirements.
            </p>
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
                Choose your appliance category and select your Gorakhpur colony. Our central coordinator calls within 10 minutes to confirm your time slot.
              </p>
            </div>

            <div className="space-y-3">
              <span className="font-mono text-3xl font-bold text-zinc-600 block">
                02
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Expert Technician Arrives
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                A background-verified technician arrives at your doorstep with diagnostic tools. Problem diagnosis is conducted directly in front of you.
              </p>
            </div>

            <div className="space-y-3">
              <span className="font-mono text-3xl font-bold text-zinc-600 block">
                03
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Repaired, Tested & Pay Post-Service
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Appliance repaired with genuine spare parts and covered under a 30-day warranty. Flat ₹299 fee is waived. Pay securely via Cash or UPI.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Gorakhpur Coverage Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border border-zinc-200 bg-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs">
          <div className="space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Gorakhpur Dispatch Network
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-zinc-950">
              Need immediate technician assistance in your colony?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 max-w-lg leading-relaxed">
              Serving Golghar, Taramandal, Medical College Road, Civil Lines, Gorakhnath, Rustampur, Asuran Chowk, Shahpur, Rapti Nagar, and Buxipur.
            </p>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <a
              href="tel:+917307310320"
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-zinc-950 text-white font-medium text-xs sm:text-sm hover:bg-zinc-800 transition shadow-sm"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91 73073 10320</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
