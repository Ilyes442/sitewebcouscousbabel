import { openingHours } from "@/data/business";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

interface HoursBlockProps {
  locale: Locale;
  title: string;
}

export function HoursBlock({ locale, title }: HoursBlockProps) {
  return (
    <div className="glass-card p-6">
      <h3 className="mb-4 text-lg font-semibold uppercase tracking-[0.16em] text-ink">
        {title}
      </h3>
      <ul className="space-y-2.5">
        {openingHours.map((row, index) => (
          <li
            key={`${row.day.fr}-${index}`}
            className={cn(
              "flex items-center justify-between gap-4 rounded-xl border border-transparent px-3 py-2 text-base",
              row.closed && "text-ink/55"
            )}
          >
            <span>{row.day[locale]}</span>
            <span className="font-semibold">{row.value[locale]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
