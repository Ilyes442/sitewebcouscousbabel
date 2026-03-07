import type { Locale } from "@/lib/i18n/config";
import type { Testimonial } from "@/data/reviews";

interface ReviewCardProps {
  testimonial: Testimonial;
  locale: Locale;
}

const localeMonthMap: Record<Locale, string[]> = {
  fr: ["janv.", "fevr.", "mars", "avr.", "mai", "juin", "juil.", "aout", "sept.", "oct.", "nov.", "dec."],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ar: ["ينا", "فبر", "مار", "ابر", "ماي", "يون", "يول", "اغس", "سبت", "اكت", "نوف", "ديس"]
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
    <article className="section-shell p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-ink">{testimonial.author}</h3>
          <p className="text-sm uppercase tracking-[0.12em] text-clay">
            {testimonial.source} | {formatDateStable(testimonial.date, locale)}
          </p>
        </div>
        <p className="text-lg font-semibold text-gold">
          {"\u2605".repeat(rating)}
          <span className="text-gold/40">{"\u2605".repeat(5 - rating)}</span>
        </p>
      </div>
      <p className="text-lg leading-relaxed text-ink/80">{testimonial.text[locale]}</p>
      {testimonial.url ? (
        <a
          href={testimonial.url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block text-sm font-semibold uppercase tracking-[0.14em] text-clay hover:text-ink"
        >
          Voir la source
        </a>
      ) : null}
    </article>
  );
}
