import type { Locale } from "@/lib/i18n/config";
import type { LocalizedText } from "@/lib/i18n/types";

export interface MenuItem {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  price: string;
  serving: LocalizedText;
  preOrder?: boolean;
  image?: string;
}

export interface MenuCategory {
  id: "couscous" | "tajines" | "pastillas" | "briques" | "pastries";
  name: LocalizedText;
  subtitle: LocalizedText;
  preOrder?: boolean;
  items: MenuItem[];
}

export const menuCategories: MenuCategory[] = [
  {
    id: "couscous",
    name: { fr: "Les couscous", en: "Couscous", ar: "الكسكس" },
    subtitle: {
      fr: "La base de la maison: généreux, parfumé et équilibré.",
      en: "Our house classics: generous, fragrant, and balanced.",
      ar: "أطباق البيت الأساسية: سخية ومتوازنة."
    },
    items: [
      {
        id: "couscous-legumes",
        name: {
          fr: "Couscous légumes",
          en: "Vegetable couscous",
          ar: "كسكس بالخضر"
        },
        description: {
          fr: "Légumes fondants et bouillon maison.",
          en: "Slow-cooked vegetables with house broth.",
          ar: "خضر مطهية ببطء مع مرق منزلي."
        },
        price: "6,50 €",
        serving: { fr: "/ pers", en: "/ person", ar: "/ للشخص" },
        image: "/images/gallery/couscous-legumes.svg"
      },
      {
        id: "couscous-poulet",
        name: { fr: "Couscous poulet", en: "Chicken couscous", ar: "كسكس بالدجاج" },
        description: {
          fr: "Poulet tendre et semoule fine.",
          en: "Tender chicken with fine semolina.",
          ar: "دجاج طري مع سميد ناعم."
        },
        price: "8,50 €",
        serving: { fr: "/ pers", en: "/ person", ar: "/ للشخص" },
        image: "/images/gallery/couscous-royal.svg"
      },
      {
        id: "couscous-royal",
        name: { fr: "Couscous royal", en: "Royal couscous", ar: "كسكس رويال" },
        description: {
          fr: "Version complète et généreuse.",
          en: "Full and generous signature plate.",
          ar: "نسخة كاملة وغنية بالنكهات."
        },
        price: "9,50 €",
        serving: { fr: "/ pers", en: "/ person", ar: "/ للشخص" },
        image: "/images/gallery/couscous-royal.svg"
      },
      {
        id: "couscous-royal-merguez",
        name: {
          fr: "Couscous royal + merguez",
          en: "Royal couscous + merguez",
          ar: "كسكس رويال + مرقاز"
        },
        description: {
          fr: "Royal avec merguez grillées.",
          en: "Royal couscous with grilled merguez.",
          ar: "كسكس رويال مع مرقاز مشوي."
        },
        price: "10,50 €",
        serving: { fr: "/ pers", en: "/ person", ar: "/ للشخص" },
        image: "/images/gallery/couscous-royal.svg"
      },
      {
        id: "supp-semoule",
        name: {
          fr: "Supplément semoule",
          en: "Extra semolina",
          ar: "إضافة سميد"
        },
        description: {
          fr: "Portion additionnelle de semoule.",
          en: "Additional semolina portion.",
          ar: "حصة إضافية من السميد."
        },
        price: "2,50 €",
        serving: { fr: "", en: "", ar: "" }
      }
    ]
  },
  {
    id: "tajines",
    name: { fr: "Les tajines", en: "Tajines", ar: "الطواجن" },
    subtitle: {
      fr: "Spécialités mijotées, préparées sur commande.",
      en: "Slow-cooked specialties, available by pre-order.",
      ar: "تخصصات مطهية على مهل ومتوفرة حسب الطلب."
    },
    preOrder: true,
    items: [
      {
        id: "tajine-poulet-pruneaux",
        name: {
          fr: "Poulet, pruneaux et amandes grillées",
          en: "Chicken, prunes and toasted almonds",
          ar: "دجاج مع برقوق ولوز محمص"
        },
        description: {
          fr: "Alliance sucrée-salée raffinée.",
          en: "Elegant sweet-savory balance.",
          ar: "مزيج فاخر بين الحلو والمالح."
        },
        price: "42,00 €",
        serving: { fr: "/ 4 pers", en: "/ 4 people", ar: "/ 4 أشخاص" },
        preOrder: true,
        image: "/images/gallery/tajine-pruneaux.svg"
      },
      {
        id: "tajine-agneau-olives",
        name: {
          fr: "Agneau, olives, citrons confits et cœurs d'artichauts",
          en: "Lamb, olives, preserved lemons and artichoke hearts",
          ar: "لحم غنم مع الزيتون والليمون المصبر وقلوب الخرشوف"
        },
        description: {
          fr: "Un tajine intense et parfumé.",
          en: "A rich and aromatic tajine.",
          ar: "طاجين غني وعطري."
        },
        price: "42,00 €",
        serving: { fr: "/ 4 pers", en: "/ 4 people", ar: "/ 4 أشخاص" },
        preOrder: true,
        image: "/images/gallery/tajine-agneau.svg"
      }
    ]
  },
  {
    id: "pastillas",
    name: { fr: "Les pastillas", en: "Pastillas", ar: "البسطيلة" },
    subtitle: {
      fr: "Feuilleté fin et garnitures généreuses, sur commande.",
      en: "Fine crispy pastry with generous fillings, pre-order only.",
      ar: "رقائق هشة بحشوات سخية، حسب الطلب."
    },
    preOrder: true,
    items: [
      {
        id: "pastilla-poulet",
        name: { fr: "Pastilla au poulet", en: "Chicken pastilla", ar: "بسطيلة بالدجاج" },
        description: {
          fr: "Version classique et savoureuse.",
          en: "Classic and flavorful version.",
          ar: "نسخة كلاسيكية ولذيذة."
        },
        price: "30,00 €",
        serving: { fr: "/ 4 pers", en: "/ 4 people", ar: "/ 4 أشخاص" },
        preOrder: true,
        image: "/images/gallery/pastilla.svg"
      },
      {
        id: "pastilla-caille-pigeon-crevettes",
        name: {
          fr: "Pastilla à la caille, pigeon ou crevettes",
          en: "Pastilla with quail, pigeon or shrimp",
          ar: "بسطيلة بالسلوى أو الحمام أو الروبيان"
        },
        description: {
          fr: "Déclinaisons premium selon vos envies.",
          en: "Premium options crafted to your preference.",
          ar: "اختيارات فاخرة حسب رغبتك."
        },
        price: "36,00 €",
        serving: { fr: "/ 4 pers", en: "/ 4 people", ar: "/ 4 أشخاص" },
        preOrder: true,
        image: "/images/gallery/pastilla.svg"
      }
    ]
  },
  {
    id: "briques",
    name: { fr: "Les briques", en: "Briques", ar: "البريك" },
    subtitle: {
      fr: "Croustillant, gourmand et prêt à partager.",
      en: "Crispy, flavorful and ideal for sharing.",
      ar: "مقرمش ولذيذ ومثالي للمشاركة."
    },
    items: [
      {
        id: "brique-thon-oeufs",
        name: { fr: "Thon et œufs durs", en: "Tuna and hard-boiled eggs", ar: "تونة وبيض مسلوق" },
        description: {
          fr: "Recette traditionnelle croustillante.",
          en: "Traditional crispy favorite.",
          ar: "وصفة تقليدية مقرمشة."
        },
        price: "4,50 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/images/gallery/brique.svg"
      },
      {
        id: "brique-oeufs-persillade",
        name: {
          fr: "Œufs persillade",
          en: "Eggs with parsley seasoning",
          ar: "بيض مع تتبيلة البقدونس"
        },
        description: {
          fr: "Simple, savoureux et généreux.",
          en: "Simple, tasty and generous.",
          ar: "بسيط ولذيذ وسخي."
        },
        price: "4,50 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/images/gallery/brique.svg"
      },
      {
        id: "brique-poulet",
        name: { fr: "Poulet", en: "Chicken", ar: "دجاج" },
        description: {
          fr: "Farce fondante aux épices douces.",
          en: "Tender filling with soft spices.",
          ar: "حشوة طرية بتوابل خفيفة."
        },
        price: "4,50 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/images/gallery/brique.svg"
      },
      {
        id: "taboule-libanais",
        name: {
          fr: "Taboulé à la mode libanaise",
          en: "Lebanese-style tabbouleh",
          ar: "تبولة على الطريقة اللبنانية"
        },
        description: {
          fr: "Fraîcheur herbacée et citronnée.",
          en: "Fresh herbs and lemon brightness.",
          ar: "انتعاش الأعشاب مع لمسة الليمون."
        },
        price: "4,50 €",
        serving: { fr: "", en: "", ar: "" }
      },
      {
        id: "crepe-orientale",
        name: { fr: "Crêpe orientale", en: "Oriental crepe", ar: "فطيرة شرقية" },
        description: {
          fr: "Moelleuse et parfumée.",
          en: "Soft and aromatic.",
          ar: "طرية وعطرة."
        },
        price: "2,50 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" }
      }
    ]
  },
  {
    id: "pastries",
    name: {
      fr: "Pâtisseries orientales au choix",
      en: "Oriental pastries",
      ar: "حلويات شرقية"
    },
    subtitle: {
      fr: "Douceurs traditionnelles en format individuel.",
      en: "Traditional sweets served individually.",
      ar: "حلويات تقليدية بقطع فردية."
    },
    items: [
      {
        id: "makrout",
        name: { fr: "Makrouts", en: "Makrout", ar: "مقروط" },
        description: {
          fr: "Semoule et miel, texture tendre.",
          en: "Semolina and honey, soft texture.",
          ar: "سميد وعسل بقوام طري."
        },
        price: "1,10 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/images/gallery/patisseries.svg"
      },
      {
        id: "cornes-gazelle",
        name: {
          fr: "Cornes de gazelle",
          en: "Gazelle horns",
          ar: "كعب الغزال"
        },
        description: {
          fr: "Pâte fine et cœur d'amande.",
          en: "Delicate pastry with almond filling.",
          ar: "عجينة رقيقة بحشوة اللوز."
        },
        price: "1,10 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/images/gallery/patisseries.svg"
      },
      {
        id: "montecaos",
        name: { fr: "Montecaos", en: "Montecaos", ar: "مونتيكاو" },
        description: {
          fr: "Biscuit fondant aux notes grillées.",
          en: "Melting biscuit with roasted notes.",
          ar: "حلوى هشة بنكهة محمصة."
        },
        price: "1,10 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/images/gallery/patisseries.svg"
      }
    ]
  }
];

export const getLocalizedText = (text: LocalizedText, locale: Locale) =>
  text[locale];

export const featuredMenuIds = [
  "couscous-royal-merguez",
  "tajine-poulet-pruneaux",
  "pastilla-poulet",
  "makrout"
];

