"use client";

import Link from "next/link";
import { trackConversion } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "dark";
type Size = "default" | "compact";

interface CTAButtonProps {
  href: string;
  label: string;
  variant?: Variant;
  size?: Size;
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

const sizeStyles: Record<Size, string> = {
  default: "px-6 py-3 text-sm tracking-[0.18em]",
  compact: "px-3 py-1.5 xl:px-3.5 xl:py-2 2xl:px-4 text-[11px] xl:text-xs tracking-[0.08em] xl:tracking-[0.12em] whitespace-nowrap"
};

export function CTAButton({
  href,
  label,
  variant = "primary",
  size = "default",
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
      dir={href.startsWith("tel:") ? "ltr" : undefined}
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
        "inline-flex items-center justify-center rounded-full font-semibold uppercase transition-all duration-300 focus-visible:outline-none focus-visible:ring-2",
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
    >
      {label}
    </Link>
  );
}
