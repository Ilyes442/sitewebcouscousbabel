import { ContactForm } from "@/components/contact/ContactForm";
import { notFound } from "next/navigation";
import { CTAButton } from "@/components/ui/CTAButton";
import { ContactBlock } from "@/components/ui/ContactBlock";
import { FadeIn } from "@/components/ui/FadeIn";
import { HoursBlock } from "@/components/ui/HoursBlock";
import { LocationBlock } from "@/components/ui/LocationBlock";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { businessInfo, orderNotice } from "@/data/business";
import { getDictionary } from "@/lib/i18n";
import { isValidLocale } from "@/lib/i18n/config";
import { buildPageMetadata } from "@/lib/seo";

interface ContactPageProps {
  params: Promise<{
    locale: string;
  }>;
}

export async function generateMetadata({ params }: ContactPageProps) {
  const { locale } = await params;
  return buildPageMetadata(locale, "contact");
}

export default async function ContactPage({ params }: ContactPageProps) {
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
            <div className="relative z-10 space-y-6">
              <SectionTitle
                kicker={dictionary.nav.contact}
                title={dictionary.contactPage.heroTitle}
                subtitle={dictionary.contactPage.heroSubtitle}
                tone="light"
              />
              <div className="flex flex-wrap gap-3">
                <CTAButton
                  href={businessInfo.callHref}
                  label={dictionary.buttons.call}
                  locale={locale}
                />
                <CTAButton
                  href={businessInfo.mapUrl}
                  label={dictionary.buttons.getDirections}
                  variant="secondary"
                  external
                  locale={locale}
                />
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-5 lg:grid-cols-3">
          <FadeIn>
            <ContactBlock
              labels={{
                address: dictionary.labels.address,
                phone: dictionary.labels.phone,
                email: dictionary.labels.email,
                social: dictionary.labels.social
              }}
            />
          </FadeIn>
          <FadeIn delay={0.05}>
            <HoursBlock locale={locale} title={dictionary.labels.openingHours} />
          </FadeIn>
          <FadeIn delay={0.1}>
            <article className="glass-card p-6">
              <h3 className="mb-3 text-lg font-semibold uppercase tracking-[0.16em] text-ink">
                {dictionary.contactPage.orderMessageTitle}
              </h3>
              <p className="text-lg leading-relaxed text-ink/80">
                {dictionary.contactPage.orderMessageText}
              </p>
              <p className="mt-4 rounded-xl border border-gold/25 bg-gold/10 px-4 py-3 text-base text-ink/85">
                {orderNotice[locale]}
              </p>
            </article>
          </FadeIn>
        </div>
      </section>

      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <LocationBlock
            title={dictionary.contactPage.mapTitle}
            buttonLabel={dictionary.buttons.getDirections}
            locale={locale}
          />
        </FadeIn>
      </section>

      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <article className="section-shell p-6 md:p-8">
            <SectionTitle
              title={dictionary.contactPage.form.title}
              subtitle={dictionary.home.orderModesText}
            />
            <ContactForm
              locale={locale}
              labels={{
                name: dictionary.contactPage.form.name,
                phone: dictionary.contactPage.form.phone,
                email: dictionary.contactPage.form.email,
                message: dictionary.contactPage.form.message,
                submit: dictionary.contactPage.form.submit
              }}
              placeholders={{
                phone: businessInfo.phone,
                email: businessInfo.email
              }}
            />
            <p className="mt-4 text-base text-ink/65">{dictionary.contactPage.form.disclaimer}</p>
          </article>
        </FadeIn>
      </section>
    </div>
  );
}
