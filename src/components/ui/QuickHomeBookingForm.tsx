"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Loader2, MessageCircle, Phone } from "lucide-react";
import { trackGtagEvent } from "@/lib/analytics";
import { TrackedCallButton } from "@/components/ui/TrackedCallButton";
import {
  groupAreasByPincode,
  OTHER_AREA_VALUE,
  resolveFinalArea,
} from "@/lib/gorakhpur-areas";

export interface HomeSubServiceOption {
  id: string;
  title: string;
  dropdownLabel: string;
  startingPrice: number;
}

export interface HomeCategoryOption {
  id: string;
  name: string;
  slug: string;
  inspectionFee: number;
  services: HomeSubServiceOption[];
}

export interface HomeAreaOption {
  id: string;
  name: string;
  pincode?: string | null;
}

interface QuickHomeBookingFormProps {
  categories: HomeCategoryOption[];
  areas: HomeAreaOption[];
}

export const SELECT_CATEGORY_EVENT = "zalvix:select-category";

export function dispatchSelectCategory(
  categoryId: string,
  subServiceLabel?: string,
  otherQuery?: string
) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(SELECT_CATEGORY_EVENT, {
      detail: { categoryId, subServiceLabel, otherQuery },
    })
  );
  const el = document.getElementById("booking-lead-form");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

export function HeroCategoryPills({
  categories,
}: {
  categories: { id: string; name: string; slug: string }[];
}) {
  return (
    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          onClick={() => dispatchSelectCategory(cat.id)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-medium hover:border-zinc-900 hover:bg-zinc-950 hover:text-white transition"
        >
          <span>{cat.name}</span>
          <span className="text-[10px] font-mono opacity-60">→</span>
        </button>
      ))}
      <button
        type="button"
        onClick={() => dispatchSelectCategory("other")}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-dashed border-zinc-300 text-zinc-700 text-xs font-medium hover:border-zinc-900 hover:text-zinc-950 transition"
      >
        <span>Other Appliance</span>
        <span className="text-[10px] font-mono opacity-60">+</span>
      </button>
    </div>
  );
}

export function QuickHomeBookingForm({
  categories,
  areas,
}: QuickHomeBookingFormProps) {
  const router = useRouter();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    categories.length > 0 ? categories[0].id : "other"
  );

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) || null,
    [categories, selectedCategoryId]
  );

  const [selectedSubService, setSelectedSubService] = useState<string>(
    categories[0]?.services?.[0]?.dropdownLabel || "General Inspection & Repair"
  );
  const [otherApplianceText, setOtherApplianceText] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const areaGroups = useMemo(() => groupAreasByPincode(areas), [areas]);
  const [gorakhpurArea, setGorakhpurArea] = useState(
    areaGroups[0]?.items[0]?.name || "Golghar"
  );
  const [customArea, setCustomArea] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [website, setWebsite] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Sync sub-service whenever category changes manually
  const handleCategoryChange = (newCatId: string) => {
    setSelectedCategoryId(newCatId);
    setErrorMessage("");
    if (newCatId === "other") return;
    const cat = categories.find((c) => c.id === newCatId);
    if (cat && cat.services.length > 0) {
      setSelectedSubService(cat.services[0].dropdownLabel);
    } else {
      setSelectedSubService("General Inspection & Repair");
    }
  };

  // Listen to selection events from directory cards / quick pills / search empty state
  useEffect(() => {
    const onSelect = (e: Event) => {
      const custom = e as CustomEvent<{
        categoryId: string;
        subServiceLabel?: string;
        otherQuery?: string;
      }>;
      const { categoryId, subServiceLabel, otherQuery } = custom.detail || {};
      if (!categoryId) return;

      setSelectedCategoryId(categoryId);
      setErrorMessage("");

      if (categoryId === "other") {
        if (otherQuery) setOtherApplianceText(otherQuery);
        return;
      }

      const cat = categories.find((c) => c.id === categoryId);
      if (cat) {
        if (
          subServiceLabel &&
          cat.services.some((s) => s.dropdownLabel === subServiceLabel)
        ) {
          setSelectedSubService(subServiceLabel);
        } else if (cat.services.length > 0) {
          setSelectedSubService(cat.services[0].dropdownLabel);
        } else {
          setSelectedSubService("General Inspection & Repair");
        }
      }
    };

    window.addEventListener(SELECT_CATEGORY_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_CATEGORY_EVENT, onSelect);
  }, [categories]);

  const isOtherSelected = selectedCategoryId === "other" || !selectedCategory;
  const inspectionFee = selectedCategory?.inspectionFee ?? 299;

  const whatsappOtherUrl = useMemo(() => {
    const areaText = resolveFinalArea(gorakhpurArea, customArea);
    const details = [
      "Hello Zalvix Group, I need doorstep appliance service in Gorakhpur.",
      otherApplianceText.trim()
        ? `Appliance / Issue: ${otherApplianceText.trim()}`
        : "Appliance: Other / Need Assistance",
      customerName.trim() ? `Name: ${customerName.trim()}` : null,
      areaText ? `Area: ${areaText}` : null,
      fullAddress.trim() ? `Address: ${fullAddress.trim()}` : null,
    ]
      .filter(Boolean)
      .join("\n");
    return `https://wa.me/917307310320?text=${encodeURIComponent(details)}`;
  }, [otherApplianceText, customerName, gorakhpurArea, customArea, fullAddress]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (isOtherSelected) {
      trackGtagEvent("whatsapp_click", { source: "Home Quick Form Other Appliance" });
      window.open(whatsappOtherUrl, "_blank", "noopener,noreferrer");
      return;
    }

    if (!customerName.trim() || customerName.trim().length < 2) {
      setErrorMessage("Please enter your full name (at least 2 characters).");
      return;
    }

    const cleanPhone = phoneNumber.replace(/[^0-9]/g, "");
    if (cleanPhone.length !== 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!selectedSubService) {
      setErrorMessage("Please select a service option.");
      return;
    }

    if (gorakhpurArea === OTHER_AREA_VALUE && customArea.trim().length < 2) {
      setErrorMessage("Please enter your Gorakhpur colony / locality name.");
      return;
    }

    const finalArea = resolveFinalArea(gorakhpurArea, customArea);
    setIsLoading(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phoneNumber: cleanPhone,
          categoryId: selectedCategory.id,
          selectedSubService,
          gorakhpurArea: finalArea,
          fullAddress: fullAddress.trim() || null,
          website,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit booking.");
      }

      trackGtagEvent("generate_lead", {
        service_category: selectedCategory.name,
        sub_service: selectedSubService,
        area: finalArea,
        booking_id: data.bookingId || "",
        source: "Homepage Quick Form",
      });

      router.push(data.redirectUrl || `/thank-you?booking_id=${data.bookingId}`);
    } catch (err: any) {
      setErrorMessage(
        err.message || "An unexpected error occurred. Please try again."
      );
      setIsLoading(false);
    }
  };

  return (
    <div
      id="booking-lead-form"
      className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-7 shadow-card text-left scroll-mt-24"
    >
      <div className="mb-5 pb-4 border-b border-zinc-100 flex items-start justify-between gap-3">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-900 text-[10px] font-mono uppercase tracking-widest mb-1.5 border border-zinc-200">
            Instant Booking • Zero Advance
          </span>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-950">
            Book Technician in 20 Seconds
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            ₹{inspectionFee} Visiting Fee • 100% waived on repair
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-4 p-3 rounded-xl bg-zinc-100 border border-zinc-300 text-zinc-900 text-xs font-medium">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Honeypot field */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        {/* Step 1: Appliance Category */}
        <div>
          <label
            htmlFor="home-category-select"
            className="block text-xs font-semibold text-zinc-700 mb-1"
          >
            Select Appliance *
          </label>
          <select
            id="home-category-select"
            value={selectedCategoryId}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
            <option value="other">Other Appliance / Not Listed</option>
          </select>
        </div>

        {/* Step 2: Sub-Service or Other Appliance Input */}
        {!isOtherSelected ? (
          <div>
            <label
              htmlFor="home-subservice-select"
              className="block text-xs font-semibold text-zinc-700 mb-1"
            >
              Service Required *
            </label>
            <select
              id="home-subservice-select"
              value={selectedSubService}
              onChange={(e) => setSelectedSubService(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition"
            >
              {(selectedCategory?.services || []).map((sub) => (
                <option key={sub.id} value={sub.dropdownLabel}>
                  {sub.dropdownLabel}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label
              htmlFor="home-other-appliance"
              className="block text-xs font-semibold text-zinc-700 mb-1"
            >
              Describe Appliance &amp; Issue *
            </label>
            <input
              id="home-other-appliance"
              type="text"
              placeholder="e.g. Microwave not heating, Chimney cleaning, Cooler..."
              value={otherApplianceText}
              onChange={(e) => setOtherApplianceText(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition"
            />
          </div>
        )}

        {/* Name & Mobile Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="home-customer-name"
              className="block text-xs font-semibold text-zinc-700 mb-1"
            >
              Full Name *
            </label>
            <input
              id="home-customer-name"
              type="text"
              placeholder="e.g. Rahul Verma"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required={!isOtherSelected}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition"
            />
          </div>

          {!isOtherSelected ? (
            <div>
              <label
                htmlFor="home-phone-number"
                className="block text-xs font-semibold text-zinc-700 mb-1"
              >
                Mobile Number *
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-2.5 rounded-l-xl border border-r-0 border-zinc-200 bg-zinc-100 text-zinc-700 text-xs font-mono">
                  +91
                </span>
                <input
                  id="home-phone-number"
                  type="tel"
                  maxLength={10}
                  placeholder="7307310320"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 rounded-r-xl border border-zinc-200 bg-white text-zinc-900 text-xs sm:text-sm font-mono focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition"
                />
              </div>
            </div>
          ) : (
            <div>
              <label
                htmlFor="home-area-other"
                className="block text-xs font-semibold text-zinc-700 mb-1"
              >
                Area / Pincode in Gorakhpur
              </label>
              <select
                id="home-area-other"
                value={gorakhpurArea}
                onChange={(e) => setGorakhpurArea(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition"
              >
                {areaGroups.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.items.map((a) => (
                      <option key={a.id} value={a.name}>
                        {a.name} {a.pincode ? `(${a.pincode})` : ""}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Area & Landmark */}
        {!isOtherSelected && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="home-area-select"
                className="block text-xs font-semibold text-zinc-700 mb-1"
              >
                Gorakhpur Area (Pincode-wise) *
              </label>
              <select
                id="home-area-select"
                value={gorakhpurArea}
                onChange={(e) => setGorakhpurArea(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition"
              >
                {areaGroups.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.items.map((a) => (
                      <option key={a.id} value={a.name}>
                        {a.name} {a.pincode ? `(${a.pincode})` : ""}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="home-address-input"
                className="block text-xs font-semibold text-zinc-700 mb-1"
              >
                Landmark (Optional)
              </label>
              <input
                id="home-address-input"
                type="text"
                placeholder="Near City Mall, H#12"
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition"
              />
            </div>
          </div>
        )}

        {/* Custom Colony Input when Other Gorakhpur Area is selected */}
        {gorakhpurArea === OTHER_AREA_VALUE && (
          <div>
            <label
              htmlFor="home-custom-area"
              className="block text-xs font-semibold text-zinc-700 mb-1"
            >
              Enter Your Colony / Area &amp; Pincode *
            </label>
            <input
              id="home-custom-area"
              type="text"
              placeholder="e.g. Pipraich Road, 273152"
              value={customArea}
              onChange={(e) => setCustomArea(e.target.value)}
              required={!isOtherSelected}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition"
            />
          </div>
        )}

        {/* Submit / Action Buttons */}
        {!isOtherSelected ? (
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-zinc-950 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-zinc-800 active:scale-[0.99] transition shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                <span>Confirming Booking...</span>
              </>
            ) : (
              <>
                <span>Book Doorstep Visit</span>
                <ArrowRight className="w-4 h-4 text-zinc-400" />
              </>
            )}
          </button>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-zinc-950 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-zinc-800 transition shadow-sm"
            >
              <MessageCircle className="w-4 h-4 text-zinc-300" />
              <span>Enquire on WhatsApp</span>
            </button>
            <TrackedCallButton
              href="tel:+917307310320"
              source="Home Quick Form Other Call"
              className="w-full py-3 px-4 rounded-xl border border-zinc-300 bg-white text-zinc-950 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-zinc-50 transition"
            >
              <Phone className="w-4 h-4 text-zinc-700" />
              <span>Call Dispatch</span>
            </TrackedCallButton>
          </div>
        )}
      </form>

      <div className="mt-4 pt-3.5 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-zinc-900" />
          Pay ₹0 now (Cash/UPI post-service)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-zinc-900" />
          30-Day Warranty
        </span>
      </div>
    </div>
  );
}
