import type { Locale } from "@/lib/i18n/config";
import type { LocalizedText } from "@/lib/i18n/types";

export interface DailySuggestionItem {
  id: string;
  name: LocalizedText;
  badge: LocalizedText;
  description: LocalizedText;
  price: string;
  serving: LocalizedText;
  image: string;
  availability: LocalizedText;
  features: LocalizedText[];
}

export interface FreshnessPillar {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  iconName: "carrot" | "clock" | "flame" | "sparkles";
}

export interface RestaurantNewsItem {
  id: string;
  tag: LocalizedText;
  date: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  badge: LocalizedText;
}

export const dailySuggestions: DailySuggestionItem[] = [
  {
    id: "couscous-mechoui-agneau",
    name: {
      fr: "Couscous Méchoui d'Agneau Confit",
      en: "Slow-Roasted Lamb Mechoui Couscous",
      ar: "كسكس مشوي اللحم المحمر"
    },
    badge: {
      fr: "Suggestion du Chef",
      en: "Chef's Daily Special",
      ar: "اقتراح الشيف"
    },
    description: {
      fr: "Épaule d'agneau confite 7 heures aux épices douces de Fès, oignons caramélisés aux raisins blonds, pois chiches fondants et semoule fine extra-aérée.",
      en: "Tender lamb shoulder slow-cooked 7 hours with gentle spices, caramelized sweet onions, golden raisins, and light steamed semolina.",
      ar: "كتف خروف محمر ببطء لمدة 7 ساعات بالتوابل المغربية مع البصل المكرمل والزبيب والسميد الناعم."
    },
    price: "12,50 €",
    serving: {
      fr: "/ part",
      en: "/ serving",
      ar: "/ للشخص"
    },
    image: "/sitewebcouscousbabel/images/gallery/tajine-agneau.jpg",
    availability: {
      fr: "Préparé ce matin • Quantité limitée",
      en: "Cooked this morning • Limited daily batch",
      ar: "طازج اليوم • كمية محدودة"
    },
    features: [
      { fr: "Agneau Label Rouge", en: "Premium Lamb", ar: "لحم عالي الجودة" },
      { fr: "Cuisson douce 7h", en: "7h Slow Cook", ar: "طهي هادئ 7 ساعات" },
      { fr: "Semoule vapeur maison", en: "Steamed semolina", ar: "سميد مبخر منزلياً" }
    ]
  },
  {
    id: "tajine-veau-figues",
    name: {
      fr: "Tajine de Veau aux Figues & Noix",
      en: "Veal Tajine with Wild Figs & Walnuts",
      ar: "طاجين اللحم بالتين والجوز"
    },
    badge: {
      fr: "Mijoté de Saison",
      en: "Seasonal Simmered Dish",
      ar: "مطهو الموسم"
    },
    description: {
      fr: "Sauté de veau fondant mariné au safran pur de Taliouine, figues moelleuses réduites au miel d'oranger et éclats de noix dorées.",
      en: "Melt-in-mouth tender veal infused with pure saffron, dried figs simmered in orange blossom honey, and toasted walnuts.",
      ar: "قطع لحم عجل طرية منكهة بالزعفران الحر مع التين المعسل والعسل الطبيعي والجوز المحمص."
    },
    price: "44,00 €",
    serving: {
      fr: "/ 4 personnes",
      en: "/ 4 people",
      ar: "/ 4 أشخاص"
    },
    image: "/sitewebcouscousbabel/images/gallery/tajine-pruneaux.jpg",
    availability: {
      fr: "Sur commande • 2h d'avance",
      en: "Pre-order • 2h notice",
      ar: "بالطلب المسبق • ساعتان مسبقاً"
    },
    features: [
      { fr: "Miel d'oranger & Safran", en: "Honey & Saffron", ar: "عسل وزعفران" },
      { fr: "Plat généreux pour 4", en: "Generous dish for 4", ar: "طبق عائلي لـ 4" },
      { fr: "Pain traditionnel inclus", en: "Traditional bread included", ar: "خبز تقليدي مرفق" }
    ]
  },
  {
    id: "pastilla-mer",
    name: {
      fr: "Pastilla Océane aux Crevettes & Citron Confit",
      en: "Ocean Pastilla with Shrimps & Preserved Lemon",
      ar: "بسطيلة فواكه البحر والليمون المعقد"
    },
    badge: {
      fr: "Fraîcheur Marine",
      en: "Ocean Freshness",
      ar: "طازج من البحر"
    },
    description: {
      fr: "Feuilles croustillantes artisanales dorées au four, crevettes roses sautées, cabillaud fondant, vermicelle aux herbes fraîches et pointe de piment doux.",
      en: "Crispy hand-stretched pastry leaves filled with sautéed shrimps, delicate white fish, vermicelli, fresh herbs, and preserved lemon.",
      ar: "ورقات رقيقة مقرمشة بحشوة الجمبري والسمك الأبيض والشعرية الصينية والليمون المخلل والأعشاب."
    },
    price: "7,50 €",
    serving: {
      fr: "/ pièce",
      en: "/ piece",
      ar: "/ قطعة"
    },
    image: "/sitewebcouscousbabel/images/gallery/pastilla.jpg",
    availability: {
      fr: "Disponible midi & soir",
      en: "Available lunch & dinner",
      ar: "متوفر ظهراً ومساءً"
    },
    features: [
      { fr: "Crevettes & Poisson frais", en: "Fresh Shrimp & Fish", ar: "جمبري وسمك طازج" },
      { fr: "Feuilletage doré minute", en: "Crispy baked", ar: "عجينة مقرمشة طازجة" },
      { fr: "Citron confit maison", en: "House preserved lemon", ar: "ليمون معقد منزلي" }
    ]
  }
];

export const freshnessPillars: FreshnessPillar[] = [
  {
    id: "marche",
    title: {
      fr: "Marché Local Quotidien",
      en: "Daily Local Market",
      ar: "سوق محلي يومي"
    },
    description: {
      fr: "Courgettes, carottes maraîchères et navets sélectionnés chaque matin auprès des producteurs du Tarn-et-Garonne.",
      en: "Fresh zucchini, carrots, and turnips sourced every morning from local regional farmers.",
      ar: "خضار طازجة يتم انتقاؤها صباح كل يوم من المزارع المحلية لضمان أعلى جودة."
    },
    iconName: "carrot"
  },
  {
    id: "semoule",
    title: {
      fr: "Semoule Roulée à la Vapeur",
      en: "Steamed Hand-Rolled Semolina",
      ar: "سميد مبخر باليد"
    },
    description: {
      fr: "Trois passages successifs au couscoussier traditionnel, aérée au beurre doux et à l'huile d'olive pour une légèreté parfaite.",
      en: "Three gentle steaming rounds in traditional couscoussiers, finished with olive oil and butter for optimal lightness.",
      ar: "تبخير تقليدي على مراحل متعددة مع لمسة زيت الزيتون والزبدة لخفة فريدة."
    },
    iconName: "sparkles"
  },
  {
    id: "halal",
    title: {
      fr: "Viandes 100% Halal Fraîches",
      en: "100% Certified Fresh Halal",
      ar: "لحوم حلال طازجة 100%"
    },
    description: {
      fr: "Boucherie certifiée, agneau et volailles sélectionnés pour leur tendreté, marinés aux épices nobles et mijotés longuement.",
      en: "Certified butchery, premium tender lamb and poultry marinated in noble spices and slow simmered.",
      ar: "لحوم ودواجن حلال معتمدة، متبلة بأجود التوابل ومطهوة على نار هادئة."
    },
    iconName: "flame"
  },
  {
    id: "bouillon",
    title: {
      fr: "Bouillons Cuisinés du Matin",
      en: "Daily Morning Broths",
      ar: "مرق طازج كل صباح"
    },
    description: {
      fr: "Préparés dès 7h30 avec des herbes fraîches (coriandre, persil plat, céleri) et jamais réchauffés du jour précédent.",
      en: "Crafted fresh at 7:30 AM with coriander, flat parsley, and celery, never kept overnight.",
      ar: "يتم تحضيره في السابعة والنصف صباحاً بالأعشاب الطبيعية دون استخدام بقايا الأمس."
    },
    iconName: "clock"
  }
];

export const restaurantNews: RestaurantNewsItem[] = [
  {
    id: "carte-automne",
    tag: { fr: "Nouvelle Saison", en: "New Season", ar: "موسم جديد" },
    date: "Novembre 2026",
    title: {
      fr: "Arrivage des épices d'automne & Tajines réconfortants",
      en: "Autumn Spice Arrivals & Comforting Tajines",
      ar: "وصول توابل الخريف وطواجن دافئة"
    },
    excerpt: {
      fr: "Retrouvez nos recettes mijotées au miel et fruits secs pour réchauffer vos tables en famille.",
      en: "Taste our slow-cooked recipes with honey and dried fruits to warm up your family meals.",
      ar: "تذوقوا وصفاتنا الدافئة بالعسل والفواكه الجافة لجلسات عائلية مميزة."
    },
    badge: {
      fr: "À la carte cette semaine",
      en: "On the menu this week",
      ar: "في القائمة هذا الأسبوع"
    }
  },
  {
    id: "traiteur-evenements",
    tag: { fr: "Service Traiteur", en: "Catering", ar: "خدمة الحفلات" },
    date: "Saison 2026",
    title: {
      fr: "Plats géants pour fêtes, réceptions & anniversaires",
      en: "Giant platters for events, parties & celebrations",
      ar: "أطباق كبرى للحفلات والمناسبات والأعياد"
    },
    excerpt: {
      fr: "Commandez vos couscous et tajines en grands plats de service traditionnels pour vos événements à Montauban.",
      en: "Order authentic couscous and tajines in large traditional serving dishes for your local gatherings.",
      ar: "اطلبوا الكسكس والطواجن في أوانٍ تقليدية كبرى لمناسباتكم في مونتوبان."
    },
    badge: {
      fr: "Sur réservation",
      en: "By reservation",
      ar: "بالحجز المسبق"
    }
  }
];

export const getLocalizedSuggestion = (text: LocalizedText, locale: Locale): string =>
  text[locale] || text.fr;
