"use client";

import { useEffect, useState } from "react";
import { PhoneCall, ShieldCheck, Clock, X, MessageCircle } from "lucide-react";
import { TrackedCallButton } from "@/components/ui/TrackedCallButton";
import { TrackedWhatsAppLink } from "@/components/ui/TrackedWhatsAppLink";

interface ApplianceOption {
  id: string;
  label: string;
  headline: string;
  subtext: string;
}

const APPLIANCE_OPTIONS: ApplianceOption[] = [
  {
    id: "all",
    label: "Any Appliance",
    headline: "For Any Appliance Service, Call Now!",
    subtext:
      "AC, Fridge, Washing Machine, RO or Geyser — talk directly to our Gorakhpur dispatch desk for a 45-min doorstep visit.",
  },
  {
    id: "ac",
    label: "AC Repair",
    headline: "Need Split or Window AC Service? Call Now!",
    subtext:
      "Foam jet cleaning, gas refilling, low cooling & PCB repair by certified AC technicians across Gorakhpur.",
  },
  {
    id: "fridge",
    label: "Fridge",
    headline: "Fridge Not Cooling? Call Our Expert Now!",
    subtext:
      "Single-door, double-door & inverter refrigerator gas refill, compressor & thermostat repair at your doorstep.",
  },
  {
    id: "washer",
    label: "Washing Machine",
    headline: "Washing Machine Issue? Call Dispatch Now!",
    subtext:
      "Front-load, top-load & semi-automatic spin, drainage, vibration & motor repair with 30-day warranty.",
  },
  {
    id: "ro",
    label: "RO Purifier",
    headline: "RO Filter or TDS Check Needed? Call Now!",
    subtext:
      "Complete RO chemical cleaning, membrane kit replacement, booster pump & TDS calibration at home.",
  },
  {
    id: "geyser",
    label: "Geyser",
    headline: "Geyser Not Heating? Call Technician Now!",
    subtext:
      "Copper heating element, thermostat safety check, MCB tripping & tank descaling across Gorakhpur.",
  },
];

const SESSION_DISMISS_KEY = "zalvix_call_modal_dismissed";

export function CallNowModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("all");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_DISMISS_KEY) === "1") return;
    } catch {
      // Ignore storage access errors in private mode
    }

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(SESSION_DISMISS_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
  };

  if (!isOpen) return null;

  const activeOption =
    APPLIANCE_OPTIONS.find((item) => item.id === selectedId) ||
    APPLIANCE_OPTIONS[0];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="call-now-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white border border-zinc-200 shadow-2xl p-6 sm:p-8 text-center space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close popup"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-950 flex items-center justify-center transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Live Dispatch Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-zinc-950 text-white text-[11px] font-mono uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Live Dispatch • Gorakhpur</span>
        </div>

        {/* Interactive Appliance Quick-Select Pills */}
        <div className="space-y-2">
          <span className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Select Your Appliance
          </span>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {APPLIANCE_OPTIONS.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition border ${
                    active
                      ? "bg-zinc-950 text-white border-zinc-950 shadow-sm"
                      : "bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100 hover:text-zinc-950"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Headline & Subtext */}
        <div className="space-y-2">
          <h2
            id="call-now-modal-title"
            className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-950 leading-tight"
          >
            {activeOption.headline}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-md mx-auto">
            {activeOption.subtext}
          </p>
        </div>

        {/* Trust Highlights */}
        <div className="grid grid-cols-2 gap-2.5 text-left bg-zinc-50 border border-zinc-200 rounded-2xl p-3">
          <div className="flex items-center gap-2 text-xs text-zinc-700">
            <Clock className="w-4 h-4 text-zinc-950 flex-shrink-0" />
            <span className="font-medium">45-Min Doorstep Visit</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-700">
            <ShieldCheck className="w-4 h-4 text-zinc-950 flex-shrink-0" />
            <span className="font-medium">₹299 Waived on Repair</span>
          </div>
        </div>

        {/* Primary Call Now CTA */}
        <div className="space-y-2.5 pt-1">
          <TrackedCallButton
            href="tel:+917307310320"
            source={`Center Call Modal: ${activeOption.label}`}
            className="group w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-zinc-950 text-white font-bold text-sm sm:text-base hover:bg-zinc-800 transition shadow-lg active:scale-[0.98]"
          >
            <PhoneCall className="w-5 h-5 text-emerald-400 group-hover:rotate-12 transition-transform" />
            <span>Call Now: +91 73073 10320</span>
          </TrackedCallButton>

          <div className="flex items-center justify-center gap-4 pt-1">
            <TrackedWhatsAppLink
              href={`https://wa.me/917307310320?text=${encodeURIComponent(
                `Hello Zalvix Group, I need ${activeOption.label} service in Gorakhpur.`
              )}`}
              source={`Center Call Modal WhatsApp: ${activeOption.label}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-950 transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Instead</span>
            </TrackedWhatsAppLink>
            <span className="text-zinc-300">•</span>
            <button
              type="button"
              onClick={handleClose}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900 underline underline-offset-2 transition"
            >
              Continue to Website
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
