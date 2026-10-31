import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { MenuItem } from "@/data/menu";
import { Badge } from "@/components/ui/Badge";

interface MenuItemCardProps {
  item: MenuItem;
  locale: Locale;
  preOrderLabel: string;
}

const popularLabel: Record<Locale, string> = {
  fr: "Incontournable",
  en: "Signature",
  ar: "الأكثر طلباً"
};

const homemadeLabel: Record<Locale, string> = {
  fr: "Préparé maison",
  en: "Homemade",
  ar: "تحضير منزلي"
};

const orderBtnLabel: Record<Locale, string> = {
  fr: "Réserver ce plat →",
  en: "Order this dish →",
  ar: "اطلب هذا الطبق ←"
};

export function MenuItemCard({ item, locale, preOrderLabel }: MenuItemCardProps) {
  return (
    <article className="section-shell group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-gold/60">
      {item.image ? (
        <div className="relative h-52 w-full overflow-hidden bg-ink">
          <Image
            src={item.image}
            alt={item.name[locale]}
            fill
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
          <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
            {item.popular ? (
              <span className="rounded-full bg-gold px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-ink shadow">
                ★ {popularLabel[locale]}
              </span>
            ) : null}
            {item.preOrder ? <Badge label={preOrderLabel} variant="dark" /> : null}
          </div>
          <div className="absolute bottom-3 right-3.5 rounded-full border border-gold/50 bg-ink/90 px-3.5 py-1 backdrop-blur-md">
            <span className="text-lg font-bold text-amber-300">{item.price}</span>
            {item.serving[locale] ? (
              <span className="ml-1 text-xs text-sand/80">{item.serving[locale]}</span>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xl font-bold text-ink">{item.name[locale]}</h3>
            {!item.image && item.preOrder ? <Badge label={preOrderLabel} variant="light" /> : null}
          </div>
          <p className="text-sm leading-relaxed text-ink/75">{item.description[locale]}</p>
        </div>
        <div className="flex items-center justify-between border-t border-gold/20 pt-3">
          {!item.image ? (
            <div>
              <span className="text-lg font-bold text-clay">{item.price}</span>
              <span className="ml-1 text-xs text-ink/60">{item.serving[locale]}</span>
            </div>
          ) : (
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-clay">
              {item.preOrder ? preOrderLabel : homemadeLabel[locale]}
            </span>
          )}
          <Link
            href={`/${locale}/contact`}
            className="text-xs font-bold uppercase tracking-[0.12em] text-clay transition-colors hover:text-ink"
          >
            {orderBtnLabel[locale]}
          </Link>
        </div>
      </div>
    </article>
  );
}
