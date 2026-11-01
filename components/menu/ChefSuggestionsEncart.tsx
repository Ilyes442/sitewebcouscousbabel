import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  Flame,
  Leaf,
  Clock,
  Phone,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar
} from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { businessInfo } from "@/data/business";
import {
  dailySuggestions,
  freshnessPillars,
  restaurantNews,
  getLocalizedSuggestion
} from "@/data/suggestions";
import { CTAButton } from "@/components/ui/CTAButton";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";

interface ChefSuggestionsEncartProps {
  locale: Locale;
  variant?: "full" | "compact";
  className?: string;
}

export function ChefSuggestionsEncart({
  locale,
  variant = "full",
  className = ""
}: ChefSuggestionsEncartProps) {
  const dictionary = getDictionary(locale);

  const renderPillarIcon = (iconName: string) => {
    switch (iconName) {
      case "carrot":
        return <Leaf className="h-5 w-5 text-amber-300" aria-hidden="true" />;
      case "sparkles":
        return <Sparkles className="h-5 w-5 text-amber-300" aria-hidden="true" />;
      case "flame":
        return <Flame className="h-5 w-5 text-amber-300" aria-hidden="true" />;
      case "clock":
        return <Clock className="h-5 w-5 text-amber-300" aria-hidden="true" />;
      default:
        return <ShieldCheck className="h-5 w-5 text-amber-300" aria-hidden="true" />;
    }
  };

  return (
    <div
      id="suggestions-du-moment"
      className={`mx-auto w-full max-w-7xl space-y-10 ${className}`}
      role="region"
      aria-label="Suggestions du moment et fraîcheur de la carte"
    >
      {/* Header Banner */}
      <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <SectionTitle
          kicker={dictionary.suggestions.kicker}
          title={
            variant === "compact"
              ? dictionary.suggestions.newsTitle
              : dictionary.suggestions.title
          }
          subtitle={
            variant === "compact"
              ? dictionary.suggestions.newsSubtitle
              : dictionary.suggestions.subtitle
          }
        />
        <div className="flex flex-wrap items-center gap-3">
          <CTAButton
            href={businessInfo.callHref}
            label={`${dictionary.buttons.call} (${businessInfo.phone})`}
            variant="dark"
          />
          {variant === "compact" && (
            <CTAButton
              href={`/${locale}/menu#suggestions-du-moment`}
              label={dictionary.suggestions.viewFreshSpecials}
            />
          )}
        </div>
      </FadeIn>

      {/* Daily Specials Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {dailySuggestions.map((dish, index) => (
          <FadeIn key={dish.id} delay={0.06 * (index + 1)}>
            <article className="dark-shell group relative flex h-full flex-col justify-between overflow-hidden border border-gold/35 bg-[#14100D] p-5 shadow-luxe transition-all duration-300 hover:border-gold/60">
              <div className="ornamental-layer" />

              <div className="relative z-10 space-y-4">
                {/* Visual Thumbnail */}
                <div className="relative h-48 w-full overflow-hidden rounded-2xl border border-gold/25 bg-ink">
                  <Image
                    src={dish.image}
                    alt={getLocalizedSuggestion(dish.name, locale)}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />

                  {/* Top Badge */}
                  <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-black/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300 shadow">
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    <span>{getLocalizedSuggestion(dish.badge, locale)}</span>
                  </div>

                  {/* Price Tag */}
                  <div className="absolute bottom-3 right-3 rounded-full border border-gold/60 bg-[#120F0D]/95 px-3.5 py-1 text-sm font-bold text-amber-300 shadow">
                    <span>{dish.price}</span>{" "}
                    <span className="text-xs font-normal text-sand/75">
                      {getLocalizedSuggestion(dish.serving, locale)}
                    </span>
                  </div>
                </div>

                {/* Dish Info */}
                <div className="space-y-2">
                  <h3 className="font-heading text-xl font-bold text-amber-50 leading-snug">
                    {getLocalizedSuggestion(dish.name, locale)}
                  </h3>
                  <p className="text-sm leading-relaxed text-sand/85">
                    {getLocalizedSuggestion(dish.description, locale)}
                  </p>
                </div>

                {/* Feature Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {dish.features.map((feature, fIdx) => (
                    <span
                      key={fIdx}
                      className="inline-flex items-center gap-1 rounded-md border border-gold/25 bg-black/40 px-2 py-0.5 text-xs text-sand/90"
                    >
                      <CheckCircle2 className="h-3 w-3 text-amber-300" aria-hidden="true" />
                      {getLocalizedSuggestion(feature, locale)}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Freshness Availability & CTA */}
              <div className="relative z-10 mt-5 border-t border-gold/20 pt-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-amber-300">
                    <Clock className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    {getLocalizedSuggestion(dish.availability, locale)}
                  </span>
                  <Link
                    href={businessInfo.callHref}
                    className="inline-flex items-center gap-1 rounded-lg border border-gold/40 bg-gold/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-300 transition-colors hover:bg-gold hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <Phone className="h-3 w-3" aria-hidden="true" />
                    <span>{dictionary.buttons.order}</span>
                  </Link>
                </div>
              </div>
            </article>
          </FadeIn>
        ))}
      </div>

      {/* Freshness Guarantee & Restaurant News Encart */}
      <FadeIn delay={0.2}>
        <div className="dark-shell relative overflow-hidden rounded-3xl border border-gold/40 bg-[#14100D] p-6 text-sand shadow-luxe md:p-8">
          <div className="ornamental-layer" />

          <div className="relative z-10 space-y-6">
            {/* Header of Freshness Section */}
            <div className="flex flex-col justify-between gap-4 border-b border-gold/25 pb-5 md:flex-row md:items-center">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  <span>{dictionary.suggestions.freshnessBadge}</span>
                </div>
                <h4 className="font-heading text-2xl font-bold text-amber-50">
                  {dictionary.suggestions.freshnessTitle}
                </h4>
                <p className="text-sm text-sand/85">
                  {dictionary.suggestions.freshnessSubtitle}
                </p>
              </div>

              <div className="shrink-0">
                <span className="inline-block rounded-2xl border border-gold/30 bg-black/40 px-4 py-2 text-xs font-semibold text-sand/90">
                  📍 {dictionary.suggestions.dailyMarketBadge}
                </span>
              </div>
            </div>

            {/* 4 Pillars Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {freshnessPillars.map((pillar) => (
                <div
                  key={pillar.id}
                  className="rounded-2xl border border-gold/25 bg-black/35 p-4 transition-colors hover:border-gold/50"
                >
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gold/40 bg-gold/10">
                    {renderPillarIcon(pillar.iconName)}
                  </div>
                  <h5 className="font-heading text-sm font-bold uppercase tracking-wider text-amber-300">
                    {getLocalizedSuggestion(pillar.title, locale)}
                  </h5>
                  <p className="mt-1 text-xs leading-relaxed text-sand/80">
                    {getLocalizedSuggestion(pillar.description, locale)}
                  </p>
                </div>
              ))}
            </div>

            {/* Restaurant News Banner */}
            {variant === "compact" && (
              <div className="mt-4 grid gap-4 border-t border-gold/20 pt-5 md:grid-cols-2">
                {restaurantNews.map((news) => (
                  <div
                    key={news.id}
                    className="flex flex-col justify-between rounded-2xl border border-gold/20 bg-black/25 p-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-amber-300">
                        <span className="font-bold uppercase tracking-wider">
                          {getLocalizedSuggestion(news.tag, locale)}
                        </span>
                        <span className="flex items-center gap-1 text-sand/70">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {news.date}
                        </span>
                      </div>
                      <h5 className="font-heading text-base font-bold text-sand">
                        {getLocalizedSuggestion(news.title, locale)}
                      </h5>
                      <p className="text-xs text-sand/80">
                        {getLocalizedSuggestion(news.excerpt, locale)}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                        {getLocalizedSuggestion(news.badge, locale)}
                      </span>
                      <Link
                        href={`/${locale}/menu#suggestions-du-moment`}
                        className="inline-flex items-center gap-1 font-bold text-amber-300 transition-colors hover:text-sand"
                      >
                        <span>{dictionary.suggestions.viewFreshSpecials}</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
