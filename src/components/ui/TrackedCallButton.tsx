"use client";

import { ReactNode } from "react";
import { trackGtagEvent } from "@/lib/analytics";

interface TrackedCallButtonProps {
  href?: string;
  className?: string;
  source: string;
  children: ReactNode;
  onClick?: () => void;
}

export function TrackedCallButton({
  href = "tel:+917307310320",
  className = "",
  source,
  children,
  onClick,
}: TrackedCallButtonProps) {
  const handleClick = () => {
    trackGtagEvent("phone_call_click", { source });

    try {
      const pageUrl = typeof window !== "undefined" ? window.location.pathname : "/";
      const payload = JSON.stringify({ pageUrl, source });

      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        navigator.sendBeacon("/api/track-call", new Blob([payload], { type: "application/json" }));
      } else {
        fetch("/api/track-call", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch (err) {
      // non-blocking
    }

    if (onClick) onClick();
  };

  return (
    <a href={href} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
