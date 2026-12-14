"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, MessageCircle, Phone, Search, X } from "lucide-react";
import {
  dispatchSelectCategory,
  SELECT_CATEGORY_EVENT,
} from "@/components/ui/QuickHomeBookingForm";
import { TrackedCallButton } from "@/components/ui/TrackedCallButton";
import { TrackedWhatsAppLink } from "@/components/ui/TrackedWhatsAppLink";

export interface DirectoryServiceItem {
  id: string;
  title: string;
  dropdownLabel: string;
  startingPrice: number;
}

export interface DirectoryCategoryItem {
  id: string;
  name: string;
  slug: string;
  thumbnailImage: string;
  rating: number;
  reviewCount: number;
  inspectionFee: number;
  aboutDescription: string;
  shortBullets: string[];
  services: DirectoryServiceItem[];
}

interface HomeServiceDirectoryProps {
  categories: DirectoryCategoryItem[];
}

const QUICK_FILTERS = [
  { label: "All Services", query: "" },
  { label: "AC Jet & Gas", query: "AC" },
  { label: "Fridge Cooling", query: "Refrigerator" },
  { label: "Washing Machine", query: "Washing Machine" },
  { label: "RO Filter & TDS", query: "RO" },
  { label: "Geyser Heating", query: "Geyser" },
];

const FALLBACK_SERVICES = [
  { name: "Air Conditioner (AC) Repair & Servicing", slug: "ac-repair" },
  { name: "Refrigerator (Fridge) Repair & Service", slug: "refrigerator-repair" },
  { name: "Washing Machine Repair & Service", slug: "washing-machine-repair" },
  { name: "RO Water Purifier Repair & Servicing", slug: "ro-water-purifier" },
  { name: "Geyser (Water Heater) Repair & Service", slug: "geyser-repair" },
];

export function HomeServiceDirectory({ categories }: HomeServiceDirectoryProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCategories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return categories;

    return categories.filter((cat) => {
      const matchesName = cat.name.toLowerCase().includes(q);
      const matchesDesc = cat.aboutDescription?.toLowerCase().includes(q);
      const matchesBullets = cat.shortBullets?.some((b) =>
        b.toLowerCase().includes(q)
      );
      const matchesSubServices = cat.services?.some(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.dropdownLabel.toLowerCase().includes(q)
      );
      return matchesName || matchesDesc || matchesBullets || matchesSubServices;
    });
  }, [categories, searchTerm]);

  const handleOtherEnquiry = (query: string) => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent(SELECT_CATEGORY_EVENT, {
        detail: { categoryId: "other", otherQuery: query },
      })
    );
    const el = document.getElementById("booking-lead-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  if (categories.length === 0) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FALLBACK_SERVICES.map((item) => (
          <div
            key={item.slug}
            className="bg-white rounded-2xl border border-zinc-200 p-5 flex flex-col justify-between gap-4 shadow-card"
          >
            <div>
              <h3 className="text-base font-bold text-zinc-950">{item.name}</h3>
              <p className="text-xs text-zinc-500 mt-1">
                Doorstep technician dispatch in Gorakhpur • ₹299 visiting fee (waived on repair).
              </p>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100">
              <Link
                href={`/services/${item.slug}`}
                className="text-xs font-semibold text-zinc-900 hover:underline"
              >
                View Details →
              </Link>
              <TrackedCallButton
                href="tel:+917307310320"
                source={`Fallback Card: ${item.name}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-950 text-white font-medium text-xs hover:bg-zinc-800 transition"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call to Book</span>
              </TrackedCallButton>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search + Quick Problem Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-zinc-200 shadow-subtle">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-zinc-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search service or problem (e.g. AC Gas, Fridge, Front Load, RO Filter, Geyser...)"
            aria-label="Search appliance services"
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 placeholder-zinc-400 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-900"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_FILTERS.map((filter) => {
            const isActive =
              searchTerm.trim().toLowerCase() === filter.query.toLowerCase();
            return (
              <button
                key={filter.label}
                type="button"
                onClick={() => setSearchTerm(filter.query)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  isActive
                    ? "bg-zinc-950 text-white border-zinc-950"
                    : "bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-400 hover:text-zinc-950"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Directory Grid */}
      {filteredCategories.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-card hover:shadow-cardHover transition flex flex-col justify-between group"
            >
              <div>
                <Link
                  href={`/services/${cat.slug}`}
                  className="block relative h-48 w-full bg-zinc-100 overflow-hidden border-b border-zinc-100"
                >
                  <Image
                    src={cat.thumbnailImage}
                    alt={cat.name}
                    fill
                    unoptimized={cat.thumbnailImage?.startsWith("data:")}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-0.5 rounded-full text-[11px] font-mono text-zinc-900 border border-zinc-200">
                    ★ {cat.rating.toFixed(1)} ({cat.reviewCount}+)
                  </div>
                </Link>

                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-zinc-950 group-hover:underline">
                      <Link href={`/services/${cat.slug}`}>{cat.name}</Link>
                    </h3>
                  </div>

                  <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                    {cat.aboutDescription}
                  </p>

                  {/* Actual Sub-Services Chips (1-Click Pre-select in Booking Form) */}
                  {cat.services && cat.services.length > 0 && (
                    <div className="pt-1">
                      <span className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                        Tap to select service:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.services.slice(0, 3).map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() =>
                              dispatchSelectCategory(cat.id, sub.dropdownLabel)
                            }
                            className="text-left px-2.5 py-1 rounded-md bg-zinc-100 hover:bg-zinc-950 hover:text-white text-zinc-800 text-[11px] font-medium border border-zinc-200 transition"
                          >
                            {sub.title}
                          </button>
                        ))}
                        {cat.services.length > 3 && (
                          <Link
                            href={`/services/${cat.slug}`}
                            className="px-2 py-1 text-[11px] text-zinc-500 hover:text-zinc-950 font-mono underline"
                          >
                            +{cat.services.length - 3} more
                          </Link>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1 pt-1">
                    {cat.shortBullets?.slice(0, 2).map((bullet, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-xs text-zinc-600"
                      >
                        <Check className="w-3 h-3 text-zinc-800 flex-shrink-0" />
                        <span className="line-clamp-1">{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 pt-3 mt-2 flex items-center justify-between gap-2 border-t border-zinc-100">
                <div>
                  <span className="block text-xs font-mono font-semibold text-zinc-900">
                    ₹{cat.inspectionFee} Visiting Fee
                  </span>
                  <Link
                    href={`/services/${cat.slug}`}
                    className="text-[11px] text-zinc-500 hover:text-zinc-950 hover:underline"
                  >
                    Full details &amp; reviews
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => dispatchSelectCategory(cat.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-950 text-white font-medium text-xs hover:bg-zinc-800 transition active:scale-95 shadow-sm"
                >
                  <span>Book Visit</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Unlisted / Custom Service Rescue State */
        <div className="bg-white rounded-2xl p-8 sm:p-10 text-center border border-zinc-200 space-y-4">
          <div className="space-y-1.5">
            <h3 className="text-base sm:text-lg font-bold text-zinc-950">
              Looking for &quot;{searchTerm}&quot; in Gorakhpur?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-600 max-w-lg mx-auto">
              Don&apos;t worry if it&apos;s not listed directly. Tell our Gorakhpur dispatch desk your appliance issue and we&apos;ll arrange the right technician or confirm availability right away.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => handleOtherEnquiry(searchTerm)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-zinc-950 text-white font-medium text-xs sm:text-sm hover:bg-zinc-800 transition"
            >
              <span>Request Custom Visit</span>
              <ArrowUpRight className="w-4 h-4 text-zinc-400" />
            </button>
            <TrackedWhatsAppLink
              href={`https://wa.me/917307310320?text=${encodeURIComponent(
                `Hello Zalvix Group, I need appliance service for: ${searchTerm}`
              )}`}
              source="Homepage Search Empty WhatsApp"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-zinc-300 bg-white text-zinc-950 font-medium text-xs sm:text-sm hover:bg-zinc-50 transition"
            >
              <MessageCircle className="w-4 h-4 text-zinc-700" />
              <span>Ask on WhatsApp</span>
            </TrackedWhatsAppLink>
            <TrackedCallButton
              href="tel:+917307310320"
              source="Homepage Search Empty Call"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-zinc-300 bg-white text-zinc-950 font-medium text-xs sm:text-sm hover:bg-zinc-50 transition"
            >
              <Phone className="w-4 h-4 text-zinc-700" />
              <span>Call +91 73073 10320</span>
            </TrackedCallButton>
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="text-xs font-semibold text-zinc-600 underline hover:text-zinc-950 px-2"
            >
              Show all 5 categories
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
