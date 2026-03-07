"use client";

import Link from "next/link";
import { businessInfo } from "@/data/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";
import { trackConversion } from "@/lib/analytics";

interface MobileStickyActionsProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function MobileStickyActions({
  locale,
  dictionary
}: MobileStickyActionsProps) {
  return (
    <div className="fixed inset-x-0 bottom-3 z-50 px-3 md:hidden">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-gold/40 bg-ink/95 p-2 shadow-luxe backdrop-blur-md">
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={businessInfo.callHref}
            onClick={() =>
              trackConversion({
                event: "call_click",
                href: businessInfo.callHref,
                label: dictionary.buttons.call,
                locale
              })
            }
            className="inline-flex items-center justify-center rounded-xl border border-gold/55 bg-transparent px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-sand"
          >
            {dictionary.buttons.call}
          </Link>
          <Link
            href={`/${locale}/contact`}
            onClick={() =>
              trackConversion({
                event: "order_click",
                href: `/${locale}/contact`,
                label: dictionary.buttons.order,
                locale
              })
            }
            className="inline-flex items-center justify-center rounded-xl bg-gold px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink"
          >
            {dictionary.buttons.order}
          </Link>
        </div>
      </div>
    </div>
  );
}

