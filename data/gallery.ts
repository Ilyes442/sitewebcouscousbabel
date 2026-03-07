import type { Locale } from "@/lib/i18n/config";
import type { LocalizedText } from "@/lib/i18n/types";

export type GalleryCategory = "couscous" | "tajines" | "pastries" | "ambiance";

export interface GalleryItem {
  id: string;
  category: GalleryCategory;
  image: string;
  title: LocalizedText;
  description: LocalizedText;
}

export const galleryItems: GalleryItem[] = [
  {
    id: "g1",
    category: "couscous",
    image: "/images/gallery/couscous-royal.svg",
    title: {
      fr: "Couscous royal",
      en: "Royal couscous",
      ar: "كسكس رويال"
    },
    description: {
      fr: "Semoule fine, bouillon parfumé et garnitures généreuses.",
      en: "Fine semolina, aromatic broth and generous toppings.",
      ar: "سميد ناعم ومرق عطري مع إضافات سخية."
    }
  },
  {
    id: "g2",
    category: "couscous",
    image: "/images/gallery/couscous-legumes.svg",
    title: {
      fr: "Couscous légumes",
      en: "Vegetable couscous",
      ar: "كسكس بالخضر"
    },
    description: {
      fr: "Palette végétale colorée et cuisson maîtrisée.",
      en: "Colorful vegetable palette with careful cooking.",
      ar: "تشكيلة خضر ملونة بطهي متقن."
    }
  },
  {
    id: "g3",
    category: "tajines",
    image: "/images/gallery/tajine-pruneaux.svg",
    title: {
      fr: "Tajine poulet, pruneaux & amandes",
      en: "Chicken tajine with prunes & almonds",
      ar: "طاجين الدجاج بالبرقوق واللوز"
    },
    description: {
      fr: "Une signature sucrée-salée élégante.",
      en: "An elegant sweet-savory signature.",
      ar: "توقيع راقٍ يجمع الحلو والمالح."
    }
  },
  {
    id: "g4",
    category: "tajines",
    image: "/images/gallery/tajine-agneau.svg",
    title: {
      fr: "Tajine d'agneau",
      en: "Lamb tajine",
      ar: "طاجين لحم الغنم"
    },
    description: {
      fr: "Olives, citrons confits et artichauts.",
      en: "Olives, preserved lemons and artichokes.",
      ar: "زيتون، ليمون مصبر وخرشوف."
    }
  },
  {
    id: "g5",
    category: "pastries",
    image: "/images/gallery/patisseries.svg",
    title: {
      fr: "Pâtisseries orientales",
      en: "Oriental pastries",
      ar: "حلويات شرقية"
    },
    description: {
      fr: "Makrouts, cornes de gazelle et montecaos.",
      en: "Makrout, gazelle horns and montecaos.",
      ar: "مقروط، كعب الغزال ومونتيكاو."
    }
  },
  {
    id: "g6",
    category: "pastries",
    image: "/images/gallery/pastilla.svg",
    title: {
      fr: "Pastilla sur commande",
      en: "Pastilla by pre-order",
      ar: "بسطيلة حسب الطلب"
    },
    description: {
      fr: "Feuilleté doré et farces raffinées.",
      en: "Golden crispy pastry and refined fillings.",
      ar: "رقائق ذهبية بحشوات راقية."
    }
  },
  {
    id: "g7",
    category: "ambiance",
    image: "/images/gallery/ambiance-comptoir.svg",
    title: {
      fr: "Comptoir chaleureux",
      en: "Warm counter service",
      ar: "ركن استقبال دافئ"
    },
    description: {
      fr: "Service rapide et accueil familial.",
      en: "Fast service with family warmth.",
      ar: "خدمة سريعة واستقبال عائلي."
    }
  },
  {
    id: "g8",
    category: "ambiance",
    image: "/images/gallery/ambiance-service.svg",
    title: {
      fr: "Moments de partage",
      en: "Shared food moments",
      ar: "لحظات مشاركة"
    },
    description: {
      fr: "Une cuisine qui rassemble autour du goût.",
      en: "Cuisine that brings people together.",
      ar: "مطبخ يجمع الناس حول المذاق."
    }
  }
];

export const getLocalizedGalleryText = (text: LocalizedText, locale: Locale) =>
  text[locale];

