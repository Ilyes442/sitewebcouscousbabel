import type { LocalizedText } from "@/lib/i18n/types";

export const businessInfo = {
  name: "Couscous Babel",
  subtitle: "À emporter",
  address: "671 Avenue Jean Moulin, 82000 Montauban",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=671+Avenue+Jean+Moulin,+82000+Montauban",
  phone: "+33 6 21 30 65 10",
  callHref: "tel:+33621306510",
  email: "babel82000@hotmail.com",
  emailHref: "mailto:babel82000@hotmail.com",
  socials: [
    { name: "Instagram", url: "https://instagram.com/couscousbabel" },
    { name: "Facebook", url: "https://facebook.com/couscousbabel" }
  ]
};

export const openingHours: Array<{
  day: LocalizedText;
  value: LocalizedText;
  closed?: boolean;
}> = [
  {
    day: { fr: "Lundi", en: "Monday", ar: "الاثنين" },
    value: { fr: "Fermé", en: "Closed", ar: "مغلق" },
    closed: true
  },
  {
    day: { fr: "Mardi", en: "Tuesday", ar: "الثلاثاء" },
    value: { fr: "9h00 - 20h00", en: "9:00 AM - 8:00 PM", ar: "9:00 - 20:00" }
  },
  {
    day: { fr: "Mercredi", en: "Wednesday", ar: "الأربعاء" },
    value: { fr: "9h00 - 20h00", en: "9:00 AM - 8:00 PM", ar: "9:00 - 20:00" }
  },
  {
    day: { fr: "Jeudi", en: "Thursday", ar: "الخميس" },
    value: { fr: "9h00 - 20h00", en: "9:00 AM - 8:00 PM", ar: "9:00 - 20:00" }
  },
  {
    day: { fr: "Vendredi", en: "Friday", ar: "الجمعة" },
    value: { fr: "9h00 - 20h00", en: "9:00 AM - 8:00 PM", ar: "9:00 - 20:00" }
  },
  {
    day: { fr: "Samedi", en: "Saturday", ar: "السبت" },
    value: { fr: "9h00 - 20h00", en: "9:00 AM - 8:00 PM", ar: "9:00 - 20:00" }
  },
  {
    day: { fr: "Dimanche", en: "Sunday", ar: "الأحد" },
    value: { fr: "9h00 - 12h30", en: "9:00 AM - 12:30 PM", ar: "9:00 - 12:30" }
  }
];

export const orderNotice: LocalizedText = {
  fr: "Les tajines et pastillas sont préparés sur commande.",
  en: "Tajines and pastillas are prepared on pre-order.",
  ar: "الطواجن والبسطيلة تُحضّر حسب الطلب."
};

