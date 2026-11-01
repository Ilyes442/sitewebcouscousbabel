"use client";

import Link from "next/link";
import { trackConversion } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "dark";

interface CTAButtonProps {
  href: string;
  label: string;
  variant?: Variant;
  className?: string;
  external?: boolean;
  trackingEvent?: string;
  locale?: string;
}

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-gold text-ink hover:bg-saffron focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink shadow-[0_10px_25px_-12px_rgba(40,30,15,0.9)]",
  secondary:
    "bg-transparent text-sand border border-gold/60 hover:bg-gold/15 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink",
  dark: "bg-ink text-sand border border-gold/40 hover:bg-abyss focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
};

export function CTAButton({
  href,
  label,
  variant = "primary",
  className,
  external,
  trackingEvent,
  locale
}: CTAButtonProps) {
  const resolveDefaultEvent = () => {
    if (href.startsWith("tel:")) {
      return "call_click";
    }

    if (href.includes("/contact")) {
      return "order_click";
    }

    if (href.includes("maps") || href.includes("query=")) {
      return "directions_click";
    }

    if (href.includes("/menu")) {
      return "menu_click";
    }

    if (href.includes("/reviews") || href.includes("tripadvisor") || href.includes("google")) {
      return "review_click";
    }

    return "cta_click";
  };

  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      onClick={() =>
        trackConversion({
          event: trackingEvent ?? resolveDefaultEvent(),
          href,
          label,
          locale
        })
      }
      className={cn(
        "inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2",
        variantStyles[variant],
        className
      )}
    >
      {label}
    </Link>
  );
}
