import Image from "next/image";
import type { Locale } from "@/lib/i18n/config";
import type { MenuItem } from "@/data/menu";
import { Badge } from "@/components/ui/Badge";

interface MenuItemCardProps {
  item: MenuItem;
  locale: Locale;
  preOrderLabel: string;
}

export function MenuItemCard({ item, locale, preOrderLabel }: MenuItemCardProps) {
  return (
    <article className="section-shell group overflow-hidden">
      {item.image ? (
        <div className="relative h-40 overflow-hidden">
          <Image
            src={item.image}
            alt={item.name[locale]}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
        </div>
      ) : null}
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl font-semibold text-ink">{item.name[locale]}</h3>
          {item.preOrder ? <Badge label={preOrderLabel} /> : null}
        </div>
        <p className="text-lg leading-relaxed text-ink/75">{item.description[locale]}</p>
        <div className="flex items-end justify-between border-t border-gold/25 pt-3">
          <p className="text-2xl font-semibold text-clay">{item.price}</p>
          <p className="text-sm uppercase tracking-[0.14em] text-ink/65">{item.serving[locale]}</p>
        </div>
      </div>
    </article>
  );
}

