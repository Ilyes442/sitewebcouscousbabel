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
      fr: "Assortiment artisanal de makrouts dorés au miel, cornes de gazelle aux amandes et délices parfumés à l'eau de fleur d'oranger.",
      en: "Artisanal assortment of golden honey makrouts, almond gazelle horns, and delicate orange blossom scented sweets.",
      ar: "تشكيلة حرفية من المقروط المعسل، كعب الغزال باللوز وحلويات شرقية بماء الزهر."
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
      fr: "Pastilla marocaine croustillante dorée au four, effiloché de volaille mijotée, éclats d'amandes grillées et parfum subtil de cannelle.",
      en: "Crispy oven-baked traditional Moroccan pastilla with shredded seasoned poultry, crunchy roasted almonds, and cinnamon.",
      ar: "بسطيلة مغربية أصيلة مقرمشة بالفرن محشوة بالدجاج المتبل، اللوز المحمص ولمسة القرفة العطرة."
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
      fr: "Service du thé à la menthe fraîche selon la tradition marocaine et accueil chaleureux au 671 Avenue Jean Moulin à Montauban.",
      en: "Traditional fresh mint tea service and hospitable family welcome at 671 Avenue Jean Moulin in Montauban.",
      ar: "طقوس تقديم الشاي المغربي بالنعناع الطازج وحفاوة الاستقبال العائلي في مونتوبان."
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
      fr: "Grandes marmites et portions généreuses de couscous et tajines à emporter pour réceptions et repas de famille à Montauban.",
      en: "Generous takeaway portions of simmered couscous and tajines crafted for family gatherings and events in Montauban.",
      ar: "أطباق وأواني سخية من الكسكس والطواجن الجاهزة للطلب والسفري للمناسبات العائلية في مونتوبان."
    }
  }
];

export const getLocalizedGalleryText = (text: LocalizedText, locale: Locale) =>
  text[locale];
