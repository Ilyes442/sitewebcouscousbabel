import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CTAButton } from "@/components/ui/CTAButton";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { businessInfo } from "@/data/business";
import { menuCategories } from "@/data/menu";
import { getDictionary } from "@/lib/i18n";
import { isValidLocale } from "@/lib/i18n/config";
import { buildPageMetadata } from "@/lib/seo";
import { buildCompleteGraph, getDefaultGeneratorContext } from "@/lib/seo/schema-generators";
import { JsonLd } from "@/components/seo/JsonLd";
import { MenuInteractiveView } from "@/components/menu/MenuInteractiveView";
import { MenuSkeleton } from "@/components/menu/MenuSkeleton";
import { ChefSuggestionsEncart } from "@/components/menu/ChefSuggestionsEncart";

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
  const menuGraph = buildCompleteGraph(getDefaultGeneratorContext(locale), "menu");

  return (
    <div className="space-y-16 pb-16 pt-32 sm:pt-36 md:pt-40 md:space-y-20">
      <JsonLd data={menuGraph} />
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

      {/* Encart Suggestions du moment & Fraîcheur de la carte */}
      <section className="px-4 md:px-6">
        <ChefSuggestionsEncart locale={locale} variant="full" />
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl">
          <Suspense fallback={<MenuSkeleton />}>
            <MenuInteractiveView
              categories={menuCategories}
              locale={locale}
              preOrderLabel={dictionary.badges.preOrder}
            />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
