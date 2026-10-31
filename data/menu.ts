import type { Locale } from "@/lib/i18n/config";
import type { LocalizedText } from "@/lib/i18n/types";

export interface MenuItem {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  price: string;
  serving: LocalizedText;
  preOrder?: boolean;
  popular?: boolean;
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
      fr: "La signature de la maison : semoule fine roulée à la vapeur, légumes fondants et bouillon parfumé.",
      en: "Our house classics: steamed fine semolina, slow-cooked vegetables, and fragrant broth.",
      ar: "أطباق البيت الأساسية: سميد ناعم، خضر مطهية ببطء ومرق عطري."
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
          fr: "Semoule fine, carottes, courgettes, navets, pois chiches et bouillon maison aux épices douces.",
          en: "Fine semolina, carrots, zucchini, turnips, chickpeas, and house spiced broth.",
          ar: "سميد ناعم مع خضر طازجة وحمص ومرق منزلي."
        },
        price: "6,50 €",
        serving: { fr: "/ part", en: "/ serving", ar: "/ للشخص" },
        image: "/sitewebcouscousbabel/images/gallery/couscous-legumes.jpg"
      },
      {
        id: "couscous-poulet",
        name: { fr: "Couscous poulet", en: "Chicken couscous", ar: "كسكس بالدجاج" },
        description: {
          fr: "Cuisse de poulet dorée et fondante, semoule fine, légumes du marché et bouillon parfumé.",
          en: "Tender golden chicken leg, fine semolina, market vegetables, and aromatic broth.",
          ar: "دجاج طري ومحمر مع سميد ناعم وخضر."
        },
        price: "8,50 €",
        serving: { fr: "/ part", en: "/ serving", ar: "/ للشخص" },
        image: "/sitewebcouscousbabel/images/gallery/couscous-poulet.jpg"
      },
      {
        id: "couscous-royal",
        name: { fr: "Couscous royal", en: "Royal couscous", ar: "كسكس رويال" },
        description: {
          fr: "Assortiment généreux de viandes mijotées, semoule légère, pois chiches et légumes fondants.",
          en: "Generous assortment of slow-cooked meats, light semolina, chickpeas, and vegetables.",
          ar: "تشكيلة سخية من اللحوم مع السميد الناعم والخضر."
        },
        price: "9,50 €",
        serving: { fr: "/ part", en: "/ serving", ar: "/ للشخص" },
        popular: true,
        image: "/sitewebcouscousbabel/images/gallery/couscous-royal.jpg"
      },
      {
        id: "couscous-royal-merguez",
        name: {
          fr: "Couscous royal + merguez",
          en: "Royal couscous + merguez",
          ar: "كسكس رويال + مرقاز"
        },
        description: {
          fr: "Le grand classique complet : viandes mijotées, merguez artisanales grillées, semoule fine et légumes.",
          en: "The complete signature plate: slow-cooked meats, grilled artisanal merguez, semolina, and vegetables.",
          ar: "النسخة الكاملة مع اللحم والدجاج والمرقاز المشوي."
        },
        price: "10,50 €",
        serving: { fr: "/ part", en: "/ serving", ar: "/ للشخص" },
        popular: true,
        image: "/sitewebcouscousbabel/images/gallery/couscous-royal.jpg"
      },
      {
        id: "supp-semoule",
        name: {
          fr: "Supplément semoule & bouillon",
          en: "Extra semolina & broth",
          ar: "إضافة سميد ومرق"
        },
        description: {
          fr: "Barquette additionnelle de semoule fine travaillée au beurre doux.",
          en: "Additional portion of fine steamed semolina.",
          ar: "حصة إضافية من السميد الناعم."
        },
        price: "2,50 €",
        serving: { fr: "/ barquette", en: "/ portion", ar: "/ حصة" },
        image: "/sitewebcouscousbabel/images/gallery/couscous-legumes.jpg"
      }
    ]
  },
  {
    id: "tajines",
    name: { fr: "Les tajines", en: "Tajines", ar: "الطواجن" },
    subtitle: {
      fr: "Spécialités mijotées longuement pour 4 personnes, préparées sur commande.",
      en: "Slow-simmered specialties for 4 people, freshly prepared on pre-order.",
      ar: "تخصصات مطهية على مهل لـ 4 أشخاص، متوفرة حسب الطلب."
    },
    preOrder: true,
    items: [
      {
        id: "tajine-poulet-pruneaux",
        name: {
          fr: "Tajine poulet, pruneaux & amandes grillées",
          en: "Chicken tajine with prunes & toasted almonds",
          ar: "طاجين دجاج بالبرقوق واللوز المحمص"
        },
        description: {
          fr: "Alliance sucrée-salée raffinée : volaille fondante, pruneaux caramélisés au miel, cannelle et amandes dorées.",
          en: "Refined sweet-savory harmony: tender poultry, honey-caramelized prunes, cinnamon, and golden almonds.",
          ar: "مزيج فاخر بين الحلو والمالح مع البرقوق المعسل واللوز."
        },
        price: "42,00 €",
        serving: { fr: "Plat 4 pers.", en: "Serves 4", ar: "لـ 4 أشخاص" },
        preOrder: true,
        popular: true,
        image: "/sitewebcouscousbabel/images/gallery/tajine-pruneaux.jpg"
      },
      {
        id: "tajine-agneau-olives",
        name: {
          fr: "Tajine d'agneau, olives, citrons confits & artichauts",
          en: "Lamb tajine with olives, preserved lemons & artichokes",
          ar: "طاجين لحم الغنم بالزيتون والليمون المصبر والخرشوف"
        },
        description: {
          fr: "Épaule d'agneau mijotée à l'étouffée, cœurs d'artichauts fondants, olives violettes et citron confit maison.",
          en: "Slow-braised lamb shoulder, tender artichoke hearts, olives, and house preserved lemon.",
          ar: "لحم غنم مطهو ببطء مع قلوب الخرشوف والزيتون والليمون المصبر."
        },
        price: "42,00 €",
        serving: { fr: "Plat 4 pers.", en: "Serves 4", ar: "لـ 4 أشخاص" },
        preOrder: true,
        image: "/sitewebcouscousbabel/images/gallery/tajine-agneau.jpg"
      }
    ]
  },
  {
    id: "pastillas",
    name: { fr: "Les pastillas", en: "Pastillas", ar: "البسطيلة" },
    subtitle: {
      fr: "Feuilleté traditionnel croustillant et garnitures parfumées, sur commande.",
      en: "Traditional crispy pastry with fragrant fillings, available on pre-order.",
      ar: "رقائق مقرمشة بحشوات تقليدية غنية، حسب الطلب."
    },
    preOrder: true,
    items: [
      {
        id: "pastilla-poulet",
        name: { fr: "Pastilla traditionnelle au poulet & amandes", en: "Traditional chicken & almond pastilla", ar: "بسطيلة تقليدية بالدجاج واللوز" },
        description: {
          fr: "Feuilles de brick dorées au four, effiloché de poulet aux épices, amandes concassées et voile de cannelle.",
          en: "Oven-golden pastry layers, spiced shredded chicken, crushed almonds, and a touch of cinnamon.",
          ar: "أوراق بسطيلة ذهبية محشوة بالدجاج المتبل واللوز والقرفة."
        },
        price: "30,00 €",
        serving: { fr: "Plat 4 pers.", en: "Serves 4", ar: "لـ 4 أشخاص" },
        preOrder: true,
        popular: true,
        image: "/sitewebcouscousbabel/images/gallery/pastilla.jpg"
      },
      {
        id: "pastilla-caille-pigeon-crevettes",
        name: {
          fr: "Pastilla Royale (caille, pigeon ou fruits de mer)",
          en: "Royal Pastilla (quail, pigeon or seafood)",
          ar: "بسطيلة ملكية (سمان، حمام أو فواكه البحر)"
        },
        description: {
          fr: "Recette festive préparée à la demande selon votre choix de garniture pour vos réceptions.",
          en: "Festive recipe crafted to order with your choice of premium filling.",
          ar: "وصفة احتفالية تُحضّر حسب اختياركم للمناسبات."
        },
        price: "36,00 €",
        serving: { fr: "Plat 4 pers.", en: "Serves 4", ar: "لـ 4 أشخاص" },
        preOrder: true,
        image: "/sitewebcouscousbabel/images/gallery/pastilla.jpg"
      }
    ]
  },
  {
    id: "briques",
    name: { fr: "Entrées, briques & accompagnements", en: "Starters & Briques", ar: "المقبلات والبريك" },
    subtitle: {
      fr: "Croustillants dorés minute, salades fraîches et crêpes orientales.",
      en: "Golden crispy briques, fresh salads, and oriental crepes.",
      ar: "بريك مقرمش، سلطات منعشة وفطائر شرقية."
    },
    items: [
      {
        id: "brique-thon-oeufs",
        name: { fr: "Brick au thon & œuf", en: "Tuna & egg brique", ar: "بريك بالتونة والبيض" },
        description: {
          fr: "Feuille croustillante garnie au thon, œuf, câpres, persil frais et pointe de citron.",
          en: "Crispy pastry filled with tuna, egg, capers, fresh parsley, and lemon.",
          ar: "ورقة بريك مقرمشة بالتونة والبيض والمعدنوس."
        },
        price: "4,50 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/sitewebcouscousbabel/images/gallery/brique.jpg"
      },
      {
        id: "brique-oeufs-persillade",
        name: {
          fr: "Brick œuf & persillade",
          en: "Egg & parsley brique",
          ar: "بريك بالبيض والمعدنوس"
        },
        description: {
          fr: "Recette traditionnelle croustillante et fondante aux herbes fraîches.",
          en: "Traditional crispy pastry with egg and fresh herb seasoning.",
          ar: "وصفة تقليدية مقرمشة بالبيض والأعشاب الطازجة."
        },
        price: "4,50 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/sitewebcouscousbabel/images/gallery/brique.jpg"
      },
      {
        id: "brique-poulet",
        name: { fr: "Brick au poulet épicé", en: "Spiced chicken brique", ar: "بريك بالدجاج المتبل" },
        description: {
          fr: "Farce fondante au poulet mijoté, oignons confits et épices douces.",
          en: "Tender shredded chicken filling with caramelized onions and mild spices.",
          ar: "حشوة طرية بالدجاج والبصل المكرمل والتوابل."
        },
        price: "4,50 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/sitewebcouscousbabel/images/gallery/brique.jpg"
      },
      {
        id: "taboule-libanais",
        name: {
          fr: "Taboulé maison à la libanaise",
          en: "Homemade Lebanese-style tabbouleh",
          ar: "تبولة منزلية على الطريقة اللبنانية"
        },
        description: {
          fr: "Persil plat ciselé, menthe fraîche, tomates, huile d'olive vierge et jus de citron.",
          en: "Fresh chopped parsley, mint, tomatoes, extra virgin olive oil, and lemon juice.",
          ar: "بقدونس طازج ونعناع وطماطم وزيت زيتون وعصير ليمون."
        },
        price: "4,50 €",
        serving: { fr: "/ barquette", en: "/ portion", ar: "/ حصة" },
        image: "/sitewebcouscousbabel/images/gallery/ambiance-service.jpg"
      },
      {
        id: "crepe-orientale",
        name: { fr: "Crêpe orientale mille trous (Baghrir / Msemen)", en: "Traditional oriental crepe", ar: "فطيرة شرقية تقليدية" },
        description: {
          fr: "Moelleuse et légèrement dorée, idéale au goûter ou en accompagnement.",
          en: "Soft and lightly golden, ideal as a sweet treat or side.",
          ar: "طرية وذهبية، مثالية مع الشاي."
        },
        price: "2,50 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/sitewebcouscousbabel/images/gallery/patisseries.jpg"
      }
    ]
  },
  {
    id: "pastries",
    name: {
      fr: "Pâtisseries orientales maison",
      en: "Homemade Oriental Pastries",
      ar: "حلويات شرقية منزلية"
    },
    subtitle: {
      fr: "Douceurs artisanales au miel, amandes et fleur d'oranger.",
      en: "Artisanal sweets crafted with honey, almonds, and orange blossom.",
      ar: "حلويات تقليدية بالعسل واللوز وماء الزهر."
    },
    items: [
      {
        id: "makrout",
        name: { fr: "Makrouts aux dattes & miel", en: "Date & honey Makrout", ar: "مقروط بالتمر والعسل" },
        description: {
          fr: "Losange de semoule dorée fourré à la pâte de dattes parfumée et enrobé de miel.",
          en: "Golden semolina pastry filled with fragrant date paste and dipped in honey.",
          ar: "مقروط السميد المحشو بالتمر والمعسل."
        },
        price: "1,10 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        popular: true,
        image: "/sitewebcouscousbabel/images/gallery/patisseries.jpg"
      },
      {
        id: "cornes-gazelle",
        name: {
          fr: "Cornes de gazelle aux amandes",
          en: "Almond Gazelle Horns",
          ar: "كعب الغزال باللوز"
        },
        description: {
          fr: "Pâte fine sablée et cœur fondant d'amandes parfumées à l'eau de fleur d'oranger.",
          en: "Delicate pastry crescent filled with orange-blossom scented almond paste.",
          ar: "عجينة رقيقة بحشوة اللوز المنكه بماء الزهر."
        },
        price: "1,10 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/sitewebcouscousbabel/images/gallery/patisseries.jpg"
      },
      {
        id: "montecaos",
        name: { fr: "Montecaos fondants à la cannelle", en: "Cinnamon Montecaos", ar: "مونتيكاو بالقرفة" },
        description: {
          fr: "Sablé traditionnel ultra-fondant relevé d'une pointe de cannelle.",
          en: "Melt-in-the-mouth shortbread biscuit dusted with cinnamon.",
          ar: "حلوى تقليدية هشة بلمسة القرفة."
        },
        price: "1,10 €",
        serving: { fr: "/ pièce", en: "/ piece", ar: "/ قطعة" },
        image: "/sitewebcouscousbabel/images/gallery/patisseries.jpg"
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
