import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ServiceSearchFilter } from "@/components/ui/ServiceSearchFilter";
import { TrackedCallButton } from "@/components/ui/TrackedCallButton";

export const metadata: Metadata = {
  title: "All Home Appliance Repair Services in Gorakhpur",
  description:
    "Explore complete catalog of AC, Refrigerator, Washing Machine, RO Water Purifier & Geyser repairs by Zalvix Group in Gorakhpur. 30-day warranty, pay after service.",
  openGraph: {
    title: "All Appliance Repair Services in Gorakhpur | Zalvix Group",
    description: "Doorstep repairs for AC, Fridge, Washing Machine, RO & Geyser. Verified local mechanics, 30-day warranty.",
    url: "https://www.zalvixgroup.in/services",
    siteName: "Zalvix Group",
    images: [
      {
        url: "https://www.zalvixgroup.in/logo.png",
        width: 512,
        height: 512,
        alt: "Zalvix Group Services",
      },
    ],
  },
};

export const dynamic = "force-dynamic";

export default async function ServicesListingPage() {
  let categories: any[] = [];

  try {
    categories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        services: {
          where: { isActive: true },
          orderBy: { displayOrder: "asc" },
        },
      },
      orderBy: { displayOrder: "asc" },
    });
  } catch (e) {
    console.error("Error fetching services in /services:", e);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block">
          Gorakhpur Service Directory
        </span>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-zinc-950">
          Appliance Repair Catalog
        </h1>
        <p className="text-xs sm:text-sm text-zinc-600">
          Doorstep technicians across all Gorakhpur sectors. 30-day warranty, pay after service.
        </p>
      </div>

      {/* Filter Component */}
      <ServiceSearchFilter categories={categories} />

      {/* Clean Monochrome Guarantee Strip */}
      <div className="rounded-2xl bg-white border border-zinc-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-zinc-950">
            30-Day Doorstep Guarantee
          </h4>
          <p className="text-xs text-zinc-500 mt-0.5">
            If the same defect resurfaces within 30 days, re-inspection and resolution is free.
          </p>
        </div>
        <TrackedCallButton
          href="tel:+917307310320"
          source="Services Catalog Guarantee Strip"
          className="px-4 py-2 rounded-full bg-zinc-950 text-white font-medium text-xs hover:bg-zinc-800 transition flex-shrink-0"
        >
          Call Dispatch: +91 73073 10320
        </TrackedCallButton>
      </div>
    </div>
  );
}
