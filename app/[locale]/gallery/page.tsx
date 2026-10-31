import { notFound } from "next/navigation";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { CTAButton } from "@/components/ui/CTAButton";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { businessInfo } from "@/data/business";
import { galleryItems } from "@/data/gallery";
import { getDictionary } from "@/lib/i18n";
import { isValidLocale } from "@/lib/i18n/config";
import { buildPageMetadata } from "@/lib/seo";

interface GalleryPageProps {
  params: Promise<{
    locale: string;
  }>;
}

export async function generateMetadata({ params }: GalleryPageProps) {
  const { locale } = await params;
  return buildPageMetadata(locale, "gallery");
}

export default async function GalleryPage({ params }: GalleryPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);

  return (
    <div className="space-y-14 pb-16 pt-32 sm:pt-36 md:pt-40 md:space-y-20">
      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <div className="dark-shell relative overflow-hidden p-8 md:p-12">
            <div className="ornamental-layer" />
            <div className="relative z-10 space-y-5">
              <SectionTitle
                kicker={dictionary.nav.gallery}
                title={dictionary.galleryPage.heroTitle}
                subtitle={dictionary.galleryPage.heroSubtitle}
                tone="light"
              />
              <div className="flex flex-wrap gap-3">
                <CTAButton href={`/${locale}/menu`} label={dictionary.buttons.viewMenu} />
                <CTAButton
                  href={businessInfo.callHref}
                  label={dictionary.buttons.call}
                  variant="secondary"
                />
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <GalleryGrid
            locale={locale}
            items={galleryItems}
            labels={{
              all: dictionary.galleryPage.categories.all,
              couscous: dictionary.galleryPage.categories.couscous,
              tajines: dictionary.galleryPage.categories.tajines,
              pastries: dictionary.galleryPage.categories.pastries,
              ambiance: dictionary.galleryPage.categories.ambiance
            }}
          />
        </FadeIn>
      </section>
    </div>
  );
}
