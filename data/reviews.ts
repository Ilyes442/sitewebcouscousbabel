import type { LocalizedText } from "@/lib/i18n/types";

export interface ReviewPlatform {
  id: string;
  name: string;
  rating: number;
  reviews: number;
  url: string;
}

export interface Testimonial {
  id: string;
  author: string;
  source: string;
  rating: number;
  date: string;
  text: LocalizedText;
  url?: string;
}

const tripadvisorUrl =
  "https://www.tripadvisor.fr/Restaurant_Review-g187172-d5503510-Reviews-Coucous_Babel_a_emporter-Montauban_Tarn_et_Garonne_Occitanie.html";
const googleUrl = "https://share.google/aiSIF41bWadxSBpUT";

export const reviewPlatforms: ReviewPlatform[] = [
  {
    id: "tripadvisor",
    name: "Tripadvisor",
    rating: 4.5,
    reviews: 6,
    url: tripadvisorUrl
  },
  {
    id: "google",
    name: "Google",
    rating: 4.4,
    reviews: 8,
    url: googleUrl
  }
];

export const testimonials: Testimonial[] = [
  {
    id: "ta-michel-d-2025",
    author: "Michel D",
    source: "Tripadvisor",
    rating: 5,
    date: "2025-12-20",
    text: {
      fr: "Nous nous sommes regales avec cet excellent couscous royal tres copieux. Le patron est tres sympathique. Nous reviendrons avec grand plaisir.",
      en: "We really enjoyed this excellent and very generous royal couscous. The owner is very friendly. We will gladly come back.",
      ar: "استمتعنا كثيرا بهذا الكسكس الملكي الممتاز والسخي جدا. صاحب المطعم ودود للغاية. سنعود بكل سرور."
    },
    url: tripadvisorUrl
  },
  {
    id: "ta-marion-d-2025",
    author: "Marion D",
    source: "Tripadvisor",
    rating: 5,
    date: "2025-12-19",
    text: {
      fr: "Le couscous est toujours aussi delicieux et les portions sont genereuses. L'accueil est tres sympathique. Nous continuerons a venir et revenir.",
      en: "The couscous is always delicious and the portions are generous. The welcome is very friendly. We will definitely keep coming back.",
      ar: "الكسكس لذيذ دائما والحصص سخية. الاستقبال رائع جدا. سنستمر في المجيء والعودة بكل تأكيد."
    },
    url: tripadvisorUrl
  },
  {
    id: "ta-mireille-j-2025",
    author: "Mireille J",
    source: "Tripadvisor",
    rating: 5,
    date: "2025-05-15",
    text: {
      fr: "Pour un bon couscous a Montauban, commandez chez Babel couscous. Aucune attente, plats recuperes a l'heure choisie, excellent accueil.",
      en: "For great couscous in Montauban, order from Babel Couscous. No waiting, dishes picked up exactly at the chosen time, excellent welcome.",
      ar: "للحصول على كسكس ممتاز في مونتوبان، اطلب من بابل كسكس. بدون انتظار، استلام في الوقت المحدد، واستقبال ممتاز."
    },
    url: tripadvisorUrl
  },
  {
    id: "ta-pierre-l-2024",
    author: "Pierre L",
    source: "Tripadvisor",
    rating: 5,
    date: "2024-12-23",
    text: {
      fr: "Plat a emporter delicieux, accueil, gout et saveurs parfaits. Gentillesse du patron et proprete du lieu. Nous commanderons a nouveau.",
      en: "Delicious takeaway dish, perfect welcome, taste and flavors. Very kind owner and spotless place. We will order again.",
      ar: "طبق سفري لذيذ جدا، استقبال رائع وطعم ونكهات ممتازة. لطف صاحب المحل ونظافة المكان مميزان. سنطلب مرة اخرى."
    },
    url: tripadvisorUrl
  },
  {
    id: "ta-marcel-pb-2023",
    author: "Marcel-P B",
    source: "Tripadvisor",
    rating: 5,
    date: "2023-12-19",
    text: {
      fr: "Reference couscous et tajines a Montauban. Qualite maintenue a tres haut niveau depuis des annees.",
      en: "The benchmark for couscous and tajines in Montauban. Quality has remained at a very high level for years.",
      ar: "هو المرجع في الكسكس والطواجن في مونتوبان. الجودة ما زالت في مستوى عال جدا منذ سنوات."
    },
    url: tripadvisorUrl
  },
  {
    id: "g-lauriane-brousse-2026",
    author: "Lauriane Brousse",
    source: "Google",
    rating: 5,
    date: "2026-02-15",
    text: {
      fr: "Couscous royal excellent, tout etait parfaitement prepare: semoule, legumes fondants, bouillon plein de gout et viande tres tendre. Portions genereuses.",
      en: "Excellent royal couscous, everything was perfectly prepared: semolina, melting vegetables, flavorful broth, and very tender meat. Generous portions.",
      ar: "كسكس ملكي ممتاز، كل شيء كان محضرا باتقان: السميد، الخضر الطرية، مرق غني بالنكهة، ولحم طري جدا. الحصص سخية."
    },
    url: googleUrl
  },
  {
    id: "g-edouard-querian-2025",
    author: "Edouard Querian",
    source: "Google",
    rating: 5,
    date: "2025-11-05",
    text: {
      fr: "Un couscous toujours exceptionnel, plein de saveurs sans etre gras. Un vrai delice. Merci au patron toujours gentil et accueillant.",
      en: "A consistently exceptional couscous, full of flavor without being heavy. A real delight. Thanks to the owner, always kind and welcoming.",
      ar: "كسكس استثنائي دائما، غني بالنكهات من دون دسم زائد. متعة حقيقية. شكرا لصاحب المكان، دائما لطيف ومرحب."
    },
    url: googleUrl
  },
  {
    id: "g-caroline-harpoutian-2025",
    author: "Caroline Harpoutian",
    source: "Google",
    rating: 5,
    date: "2025-12-05",
    text: {
      fr: "La qualite est toujours au rendez-vous, portions genereuses et couscous royal parfait.",
      en: "Quality is always there, portions are generous, and the royal couscous was perfect.",
      ar: "الجودة دائما ممتازة، الحصص سخية، والكسكس الملكي كان مثاليا."
    },
    url: googleUrl
  },
  {
    id: "g-eric-prevots-2025",
    author: "Eric Prevots",
    source: "Google",
    rating: 5,
    date: "2025-12-01",
    text: {
      fr: "Couscous au top depuis plus de 20 ans. Conditions sanitaires irreprochables.",
      en: "Top couscous for more than 20 years. Hygiene standards are impeccable.",
      ar: "كسكس ممتاز منذ اكثر من 20 سنة. شروط النظافة لا تشوبها شائبة."
    },
    url: googleUrl
  },
  {
    id: "g-michel-jourdan-2025",
    author: "Michel Jourdan",
    source: "Google",
    rating: 5,
    date: "2025-04-21",
    text: {
      fr: "Commande couscous royal merguez pour 35 personnes: qualite, quantite, rapport qualite/prix et accueil au top.",
      en: "We ordered royal couscous with merguez for 35 people: quality, quantity, value for money, and welcome were all outstanding.",
      ar: "طلبنا كسكس ملكي مع مرقاز لعدد 35 شخصا: الجودة، الكمية، السعر مقابل القيمة، والاستقبال كلها كانت ممتازة."
    },
    url: googleUrl
  },
  {
    id: "g-rachid-b-2025",
    author: "Rachid B",
    source: "Google",
    rating: 4,
    date: "2025-08-10",
    text: {
      fr: "Semoule tres fine, legumes fondants et viande de qualite. Une belle adresse traditionnelle a Montauban.",
      en: "Very fine semolina, tender vegetables, and quality meat. A great traditional address in Montauban.",
      ar: "سميد رقيق جدا، خضار طرية ولحم ذو جودة عالية. عنوان تقليدي رائع في مونتوبان."
    },
    url: googleUrl
  },
  {
    id: "ta-sophie-m-2024",
    author: "Sophie M",
    source: "Tripadvisor",
    rating: 4,
    date: "2024-09-14",
    text: {
      fr: "Tres bon couscous a emporter, copieux et bien assaisonne. Un accueil chaleureux. Pensez a commander tot le week-end !",
      en: "Very good takeaway couscous, generous and well seasoned. Warm welcome. Make sure to order early on weekends!",
      ar: "كسكس سفري ممتاز، سخي ومتبل جيدا. استقبال حار. يفضل الطلب مبكرا في عطلة نهاية الاسبوع!"
    },
    url: tripadvisorUrl
  },
  {
    id: "g-julien-v-2024",
    author: "Julien V",
    source: "Google",
    rating: 4,
    date: "2024-06-18",
    text: {
      fr: "Portions tres genereuses et bouillon parfume a souhait. Excellent rapport qualite-prix pour un dejeuner en famille.",
      en: "Very generous portions and beautifully fragrant broth. Great value for money for a family lunch.",
      ar: "حصص سخية جدا ومرق معطر ولذيذ. قيمة ممتازة مقابل السعر لغداء عائلي."
    },
    url: googleUrl
  },
  {
    id: "g-claire-t-2024",
    author: "Claire T",
    source: "Google",
    rating: 5,
    date: "2024-03-22",
    text: {
      fr: "Un des meilleurs couscous de la region. Le patron est adorable et les plats sont toujours servis bien chauds.",
      en: "One of the best couscous in the region. The owner is lovely and dishes are always served piping hot.",
      ar: "من أفضل أطباق الكسكس في المنطقة. صاحب المحل لطيف جدا والأطباق تقدم ساخنة دائما."
    },
    url: googleUrl
  }
];

const sortTestimonialsByDate = (items: Testimonial[]): Testimonial[] =>
  [...items].sort((a, b) => {
    const aTime = new Date(a.date).getTime();
    const bTime = new Date(b.date).getTime();
    return bTime - aTime;
  });

export const calculateAverageRating = (platforms: ReviewPlatform[]): number => {
  const weighted = platforms.reduce(
    (acc, platform) => {
      acc.score += platform.rating * platform.reviews;
      acc.count += platform.reviews;
      return acc;
    },
    { score: 0, count: 0 }
  );

  if (!weighted.count) {
    return 0;
  }

  return Number((weighted.score / weighted.count).toFixed(1));
};

export const calculateTotalReviews = (platforms: ReviewPlatform[]): number =>
  platforms.reduce((sum, platform) => sum + platform.reviews, 0);

export const getAverageRating = () => calculateAverageRating(reviewPlatforms);
export const getTotalReviews = () => calculateTotalReviews(reviewPlatforms);
export const getSortedTestimonials = () => sortTestimonialsByDate(testimonials);
