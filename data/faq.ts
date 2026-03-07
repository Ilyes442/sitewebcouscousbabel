import type { Locale } from "@/lib/i18n/config";
import type { LocalizedText } from "@/lib/i18n/types";

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export const faqSectionText: Record<
  Locale,
  { kicker: string; title: string; subtitle: string }
> = {
  fr: {
    kicker: "FAQ",
    title: "Questions frequentes",
    subtitle:
      "Tout ce qu'il faut savoir avant de commander chez Couscous Babel."
  },
  en: {
    kicker: "FAQ",
    title: "Frequently asked questions",
    subtitle: "Everything you need before ordering from Couscous Babel."
  },
  ar: {
    kicker: "FAQ",
    title: "الاسئلة الشائعة",
    subtitle: "كل ما تحتاجه قبل الطلب من كسكس بابل."
  }
};

export const faqItems: FaqItem[] = [
  {
    id: "faq-1",
    question: {
      fr: "Comment passer commande rapidement ?",
      en: "How can I order quickly?",
      ar: "كيف اطلب بسرعة؟"
    },
    answer: {
      fr: "Le plus rapide est de nous appeler. Nous confirmons l'horaire de retrait selon les plats et le volume.",
      en: "The fastest way is to call us. We confirm your pickup time based on your order.",
      ar: "اسرع طريقة هي الاتصال بنا. نؤكد لك وقت الاستلام حسب الطلب."
    }
  },
  {
    id: "faq-2",
    question: {
      fr: "Quels plats sont sur commande ?",
      en: "Which dishes require pre-order?",
      ar: "ما هي الاطباق التي تحتاج طلب مسبق؟"
    },
    answer: {
      fr: "Les tajines et pastillas sont prepares sur commande pour garantir la fraicheur et la qualite.",
      en: "Tajines and pastillas are made by pre-order to guarantee freshness and quality.",
      ar: "الطواجن والبسطيلة تحضر حسب الطلب لضمان الجودة والطزاجة."
    }
  },
  {
    id: "faq-3",
    question: {
      fr: "Faites-vous des commandes pour groupes ?",
      en: "Do you handle group orders?",
      ar: "هل تقبلون طلبات المجموعات؟"
    },
    answer: {
      fr: "Oui. Pour les commandes famille, anniversaires ou evenements, contactez-nous en avance pour reserver votre creneau.",
      en: "Yes. For family meals or events, contact us in advance to secure your pickup slot.",
      ar: "نعم. للطلبات العائلية او المناسبات، يرجى التواصل مسبقا لحجز الموعد."
    }
  },
  {
    id: "faq-4",
    question: {
      fr: "Y a-t-il une option vegetarienne ?",
      en: "Do you offer vegetarian options?",
      ar: "هل توجد خيارات نباتية؟"
    },
    answer: {
      fr: "Oui, le couscous legumes est disponible et tres apprecie. Vous pouvez aussi ajuster certains ingredients.",
      en: "Yes, vegetable couscous is available and very popular. You can also adjust some ingredients.",
      ar: "نعم، يتوفر كسكس بالخضر وهو محبوب جدا، ويمكن تعديل بعض المكونات."
    }
  },
  {
    id: "faq-5",
    question: {
      fr: "Ou recuperer ma commande ?",
      en: "Where do I pick up my order?",
      ar: "اين استلم طلبي؟"
    },
    answer: {
      fr: "Au 671 Avenue Jean Moulin, 82000 Montauban, pendant les horaires d'ouverture affiches sur le site.",
      en: "At 671 Avenue Jean Moulin, 82000 Montauban, during opening hours listed on the website.",
      ar: "في 671 Avenue Jean Moulin, 82000 Montauban خلال اوقات العمل المعروضة بالموقع."
    }
  }
];

