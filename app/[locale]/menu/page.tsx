import { notFound } from "next/navigation";
import { MenuItemCard } from "@/components/cards/MenuItemCard";
import { CTAButton } from "@/components/ui/CTAButton";
import { Badge } from "@/components/ui/Badge";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { businessInfo } from "@/data/business";
import { menuCategories } from "@/data/menu";
import { getDictionary } from "@/lib/i18n";
import { isValidLocale } from "@/lib/i18n/config";
import { buildPageMetadata } from "@/lib/seo";

interface MenuPageProps {
  params: Promise<{
    locale: string;
  }>;
}

export async function generateMetadata({ params }: MenuPageProps) {
  const { locale } = await params;
  return buildPageMetadata(locale, "menu");
}

export default async function MenuPage({ params }: MenuPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);

  return (
    <div className="space-y-16 pb-16 pt-28 md:space-y-20">
      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <div className="dark-shell relative overflow-hidden p-8 md:p-12">
            <div className="ornamental-layer" />
            <div className="relative z-10 space-y-6">
              <SectionTitle
                kicker={dictionary.nav.menu}
                title={dictionary.menuPage.heroTitle}
                subtitle={dictionary.menuPage.heroSubtitle}
                tone="light"
                className="max-w-4xl"
              />
              <div className="flex flex-wrap gap-3">
                <CTAButton
                  href={businessInfo.callHref}
                  label={dictionary.buttons.call}
                  variant="secondary"
                />
                <CTAButton
                  href={`/${locale}/contact`}
                  label={dictionary.buttons.order}
                />
              </div>
              <div className="rounded-2xl border border-gold/30 bg-black/25 p-4 text-lg text-sand/85">
                {dictionary.menuPage.infoLine}
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="space-y-12 px-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl space-y-12">
          {menuCategories.map((category, categoryIndex) => (
            <FadeIn key={category.id} delay={categoryIndex * 0.05}>
              <article className="section-shell p-6 md:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-3xl font-semibold text-ink md:text-4xl">
                      {category.name[locale]}
                    </h2>
                    <p className="mt-2 text-lg text-ink/75">{category.subtitle[locale]}</p>
                  </div>
                  {category.preOrder ? (
                    <Badge label={dictionary.badges.preOrder} />
                  ) : null}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {category.items.map((item) => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      locale={locale}
                      preOrderLabel={dictionary.badges.preOrder}
                    />
                  ))}
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </section>
    </div>
  );
}
