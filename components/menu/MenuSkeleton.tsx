import React from "react";

export function MenuSkeleton() {
  return (
    <div className="space-y-10 animate-pulse" aria-hidden="true">
      {/* Search & Filter Bar Skeleton */}
      <div className="rounded-3xl border border-gold/20 bg-[#120F0D]/80 p-5 md:p-6 space-y-5 shadow-xl">
        {/* Search input skeleton */}
        <div className="h-12 w-full rounded-2xl bg-white/5 border border-gold/10" />

        {/* Categories Pills Skeleton */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gold/10">
          {[100, 110, 95, 105, 90, 115].map((w, idx) => (
            <div
              key={idx}
              className="h-8 rounded-xl bg-white/5 border border-gold/10"
              style={{ width: `${w}px` }}
            />
          ))}
        </div>

        {/* Dietary / Feature Tags Skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {[90, 120, 100, 110].map((w, idx) => (
              <div
                key={idx}
                className="h-7 rounded-full bg-white/5 border border-gold/10"
                style={{ width: `${w}px` }}
              />
            ))}
          </div>
          <div className="h-4 w-32 rounded bg-white/5" />
        </div>
      </div>

      {/* Dishes Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="flex flex-col justify-between overflow-hidden rounded-3xl border border-gold/20 bg-[#14100D]/80"
          >
            {/* Image placeholder */}
            <div className="h-56 w-full bg-white/5" />

            <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
              <div className="space-y-2">
                <div className="h-6 w-3/4 rounded bg-white/5" />
                <div className="space-y-1.5 pt-1">
                  <div className="h-3.5 w-full rounded bg-white/5" />
                  <div className="h-3.5 w-4/5 rounded bg-white/5" />
                </div>
              </div>

              {/* Action buttons placeholder */}
              <div className="flex items-center justify-between gap-2 border-t border-gold/15 pt-3">
                <div className="h-9 flex-1 rounded-xl bg-white/5 border border-gold/10" />
                <div className="h-9 w-28 rounded-xl bg-white/5 border border-gold/10" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MenuSkeleton;
