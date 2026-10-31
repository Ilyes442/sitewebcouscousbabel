import type { Locale } from "@/lib/i18n/config";
import type { Testimonial } from "@/data/reviews";

interface ReviewCardProps {
  testimonial: Testimonial;
  locale: Locale;
}

const localeMonthMap: Record<Locale, string[]> = {
  fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ar: ["ينا", "فبر", "مار", "ابر", "ماي", "يون", "يول", "اغس", "سبت", "اكت", "نوف", "ديس"]
};

const sourceLabel: Record<Locale, string> = {
  fr: "Voir l'avis original ↗",
  en: "View original review ↗",
  ar: "عرض المصدر ↗"
};

const formatDateStable = (isoDate: string, locale: Locale) => {
  const [yearRaw, monthRaw] = isoDate.split("-");
  const year = Number(yearRaw);
  const monthIndex = Number(monthRaw) - 1;

  if (!year || monthIndex < 0 || monthIndex > 11) {
    return isoDate;
  }

  const month = localeMonthMap[locale][monthIndex];
  return `${month} ${year}`;
};

export function ReviewCard({ testimonial, locale }: ReviewCardProps) {
  const rating = Math.max(1, Math.min(5, Math.round(testimonial.rating)));

  return (
    <article className="section-shell flex h-full flex-col justify-between p-6">
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-ink font-heading text-sm font-bold text-gold">
              {testimonial.author.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-ink">{testimonial.author}</h3>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-clay">
                {testimonial.source} · {formatDateStable(testimonial.date, locale)}
              </p>
            </div>
          </div>
          <p className="text-base font-bold text-amber-600">
            {"\u2605".repeat(rating)}
            <span className="text-amber-300/40">{"\u2605".repeat(5 - rating)}</span>
          </p>
        </div>
        <p className="text-base leading-relaxed text-ink/80">« {testimonial.text[locale]} »</p>
      </div>
      {testimonial.url ? (
        <a
          href={testimonial.url}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-block border-t border-gold/20 pt-3 text-xs font-bold uppercase tracking-[0.14em] text-clay transition-colors hover:text-ink"
        >
          {sourceLabel[locale]}
        </a>
      ) : null}
    </article>
  );
}
