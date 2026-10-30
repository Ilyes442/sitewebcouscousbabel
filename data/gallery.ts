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
    image: "/sitewebcouscousbabel/images/gallery/couscous-royal.jpg",
    title: {
      fr: "Couscous Royal & Merguez",
      en: "Royal Couscous & Merguez",
      ar: "كسكس رويال ومرقاز"
    },
    description: {
      fr: "Semoule fine roulée à la vapeur, viandes grillées et bouillon parfumé aux légumes.",
      en: "Steamed fine semolina, grilled meats, and aromatic vegetable broth.",
      ar: "سميد ناعم ومرق عطري مع اللحوم المشوية والخضر."
    }
  },
  {
    id: "g2",
    category: "couscous",
    image: "/sitewebcouscousbabel/images/gallery/couscous-legumes.jpg",
    title: {
      fr: "Couscous Traditionnel aux Légumes",
      en: "Traditional Vegetable Couscous",
      ar: "كسكس تقليدي بالخضر"
    },
    description: {
      fr: "Légumes du marché mijotés lentement, pois chiches fondants et épices équilibrées.",
      en: "Slow-simmered market vegetables, tender chickpeas, and balanced spices.",
      ar: "تشكيلة خضر طازجة مطهية بتأنٍ مع الحمص."
    }
  },
  {
    id: "g3",
    category: "tajines",
    image: "/sitewebcouscousbabel/images/gallery/tajine-pruneaux.jpg",
    title: {
      fr: "Tajine Poulet, Pruneaux & Amandes",
      en: "Chicken Tajine with Prunes & Almonds",
      ar: "طاجين الدجاج بالبرقوق واللوز"
    },
    description: {
      fr: "Une spécialité sucrée-salée fondante, caramélisée au miel et aux amandes grillées.",
      en: "A melt-in-the-mouth sweet-savory specialty with honey and toasted almonds.",
      ar: "توقيع راقٍ يجمع الدجاج الطري مع البرقوق المعسل واللوز."
    }
  },
  {
    id: "g4",
    category: "tajines",
    image: "/sitewebcouscousbabel/images/gallery/tajine-agneau.jpg",
    title: {
      fr: "Tajine aux Olives & Citrons Confits",
      en: "Tajine with Olives & Preserved Lemons",
      ar: "طاجين بالزيتون والليمون المصبر"
    },
    description: {
      fr: "Cuisson lente en plat de terre cuite pour une sauce onctueuse et parfumée.",
      en: "Slow-cooked in a traditional clay pot for a rich, fragrant sauce.",
      ar: "طهي بطيء في الطاجين التقليدي لصلصة غنية وعطرة."
    }
  },
  {
    id: "g5",
    category: "pastries",
    image: "/sitewebcouscousbabel/images/gallery/patisseries.jpg",
    title: {
      fr: "Makrouts & Pâtisseries au Miel",
      en: "Makrout & Honey Pastries",
      ar: "مقروط وحلويات شرقية بالعسل"
    },
    description: {
      fr: "Douceurs orientales préparées artisanalement avec dattes, amandes et fleur d'oranger.",
      en: "Handcrafted oriental sweets with dates, almonds, and orange blossom.",
      ar: "حلويات شرقية تقليدية بالتمر واللوز والعسل."
    }
  },
  {
    id: "g6",
    category: "pastries",
    image: "/sitewebcouscousbabel/images/gallery/pastilla.jpg",
    title: {
      fr: "Pastilla Dorée sur Commande",
      en: "Golden Pastilla by Pre-order",
      ar: "بسطيلة ذهبية حسب الطلب"
    },
    description: {
      fr: "Feuilleté croustillant farci à la volaille, aux amandes torréfiées et à la cannelle.",
      en: "Crispy layered pastry filled with poultry, roasted almonds, and cinnamon.",
      ar: "رقائق مقرمشة محشوة بالدجاج واللوز المحمص والقرفة."
    }
  },
  {
    id: "g7",
    category: "ambiance",
    image: "/sitewebcouscousbabel/images/gallery/ambiance-comptoir.jpg",
    title: {
      fr: "Hospitalité & Tradition du Thé",
      en: "Hospitality & Mint Tea Tradition",
      ar: "كرم الضيافة وتقليد الشاي بالنعناع"
    },
    description: {
      fr: "Un accueil familial et chaleureux au 671 Avenue Jean Moulin à Montauban.",
      en: "Warm family welcome at 671 Avenue Jean Moulin in Montauban.",
      ar: "استقبال عائلي دافئ في مونتوبان."
    }
  },
  {
    id: "g8",
    category: "ambiance",
    image: "/sitewebcouscousbabel/images/gallery/ambiance-service.jpg",
    title: {
      fr: "Des Plats Pensés pour le Partage",
      en: "Generous Dishes Made for Sharing",
      ar: "أطباق سخية للمشاركة العائلية"
    },
    description: {
      fr: "Des portions franches à emporter pour vos repas en famille ou entre amis.",
      en: "Generous takeaway portions for family meals and gatherings.",
      ar: "حصص سخية جاهزة لمناسباتكم العائلية."
    }
  }
];

export const getLocalizedGalleryText = (text: LocalizedText, locale: Locale) =>
  text[locale];
