"use client";

import React, { useState, useMemo } from "react";
import type { Testimonial } from "@/data/reviews";
import type { Dictionary } from "@/lib/i18n/types";
import { ReviewCard } from "@/components/cards/ReviewCard";
import type { Locale } from "@/lib/i18n/config";
import { SlidersHorizontal, RotateCcw } from "lucide-react";

interface ReviewsFilterIslandProps {
  testimonials: Testimonial[];
  locale: Locale;
  dictionary: Dictionary;
}

type RatingFilter = "all" | "5" | "4+";
type PlatformFilter = "all" | "google" | "tripadvisor";

export function ReviewsFilterIsland({ testimonials, locale, dictionary }: ReviewsFilterIslandProps) {
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("all");

  const filterDict = dictionary.reviewsPage.filters;

  const filteredTestimonials = useMemo(() => {
    return testimonials.filter((item) => {
      // Rating filter
      if (ratingFilter === "5" && Math.round(item.rating) !== 5) {
        return false;
      }
      if (ratingFilter === "4+" && item.rating < 4) {
        return false;
      }

      // Platform filter
      if (platformFilter === "google" && item.source.toLowerCase() !== "google") {
        return false;
      }
      if (platformFilter === "tripadvisor" && item.source.toLowerCase() !== "tripadvisor") {
        return false;
      }

      return true;
    });
  }, [testimonials, ratingFilter, platformFilter]);

  const hasActiveFilters = ratingFilter !== "all" || platformFilter !== "all";

  const handleReset = () => {
    setRatingFilter("all");
    setPlatformFilter("all");
  };

  const announcementText =
    filteredTestimonials.length === 1
      ? filterDict.resultsAnnouncementSingular
      : filterDict.resultsAnnouncementPlural.replace("{count}", String(filteredTestimonials.length));

  return (
    <div className="space-y-8">
      {/* Filter Controls Bar */}
      <div className="rounded-2xl border border-gold/30 bg-black/20 p-5 backdrop-blur-md md:p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5 text-sand">
            <SlidersHorizontal className="h-5 w-5 text-amber-400" />
            <h3 className="font-heading text-lg font-bold tracking-wide">{filterDict.filterSectionLabel}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Rating Filter */}
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300/80">
                {filterDict.ratingLabel}:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setRatingFilter("all")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 ${
                    ratingFilter === "all"
                      ? "bg-amber-400 text-ink shadow-sm"
                      : "border border-gold/30 bg-white/10 text-sand hover:bg-gold/20"
                  }`}
                >
                  {filterDict.allRatings}
                </button>
                <button
                  type="button"
                  onClick={() => setRatingFilter("5")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 ${
                    ratingFilter === "5"
                      ? "bg-amber-400 text-ink shadow-sm"
                      : "border border-gold/30 bg-white/10 text-sand hover:bg-gold/20"
                  }`}
                >
                  {filterDict.fiveStarsOnly}
                </button>
                <button
                  type="button"
                  onClick={() => setRatingFilter("4+")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 ${
                    ratingFilter === "4+"
                      ? "bg-amber-400 text-ink shadow-sm"
                      : "border border-gold/30 bg-white/10 text-sand hover:bg-gold/20"
                  }`}
                >
                  {filterDict.fourStarsAndAbove}
                </button>
              </div>
            </div>

            {/* Platform Filter */}
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300/80">
                {filterDict.platformLabel}:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlatformFilter("all")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 ${
                    platformFilter === "all"
                      ? "bg-amber-400 text-ink shadow-sm"
                      : "border border-gold/30 bg-white/10 text-sand hover:bg-gold/20"
                  }`}
                >
                  {filterDict.allPlatforms}
                </button>
                <button
                  type="button"
                  onClick={() => setPlatformFilter("google")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 ${
                    platformFilter === "google"
                      ? "bg-amber-400 text-ink shadow-sm"
                      : "border border-gold/30 bg-white/10 text-sand hover:bg-gold/20"
                  }`}
                >
                  {filterDict.googleVerified}
                </button>
                <button
                  type="button"
                  onClick={() => setPlatformFilter("tripadvisor")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 ${
                    platformFilter === "tripadvisor"
                      ? "bg-amber-400 text-ink shadow-sm"
                      : "border border-gold/30 bg-white/10 text-sand hover:bg-gold/20"
                  }`}
                >
                  {filterDict.tripadvisorDirect}
                </button>
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-transparent px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-amber-300 transition-colors hover:bg-amber-300/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {filterDict.resetFilters}
              </button>
            )}
          </div>
        </div>

        {/* Screen Reader Live Announcement */}
        <div aria-live="polite" className="sr-only">
          {announcementText}
        </div>
      </div>

      {/* Results grid or empty state */}
      {filteredTestimonials.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredTestimonials.map((testimonial) => (
            <div key={testimonial.id} className="h-full">
              <ReviewCard testimonial={testimonial} locale={locale} />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-gold/30 bg-white/80 p-12 text-center shadow-sm">
          <p className="text-lg font-bold text-ink">{filterDict.noResultsTitle}</p>
          <p className="mt-2 text-sm text-ink/70">{filterDict.noResultsDesc}</p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-6 rounded-full bg-ink px-6 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-gold transition-colors hover:bg-gold hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {filterDict.resetFilters}
          </button>
        </div>
      )}
    </div>
  );
}
