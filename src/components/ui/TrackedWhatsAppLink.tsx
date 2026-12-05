"use client";

import { ReactNode } from "react";
import { trackGtagEvent } from "@/lib/analytics";

interface TrackedWhatsAppLinkProps {
  href: string;
  source: string;
  className?: string;
  children: ReactNode;
}

export function TrackedWhatsAppLink({
  href,
  source,
  className = "",
  children,
}: TrackedWhatsAppLinkProps) {
  const handleClick = () => {
    trackGtagEvent("whatsapp_click", { source });
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={className}
    >
      {children}
    </a>
  );
}
