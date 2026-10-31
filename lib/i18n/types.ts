import type { Locale } from "./config";

export type LocalizedText = Record<Locale, string>;

interface PageMeta {
  title: string;
  description: string;
}

export interface Dictionary {
  localeName: string;
  nav: {
    home: string;
    menu: string;
    gallery: string;
    reviews: string;
    contact: string;
    about: string;
  };
  buttons: {
    order: string;
    call: string;
    viewMenu: string;
    getDirections: string;
    leaveReview: string;
    send: string;
  };
  labels: {
    openingHours: string;
    address: string;
    phone: string;
    email: string;
    social: string;
    averageRating: string;
    customerReviews: string;
    orderOnSite: string;
    takeaway: string;
    openNow: string;
    closed: string;
    viewAllReviews: string;
  };
  badges: {
    preOrder: string;
  };
  home: {
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    heroDescription: string;
    specialtiesTitle: string;
    specialtiesSubtitle: string;
    authenticityTitle: string;
    authenticityText: string;
    authenticityPoints: string[];
    orderModesTitle: string;
    orderModesText: string;
    reviewsPreviewTitle: string;
    reviewsPreviewSubtitle: string;
    galleryPreviewTitle: string;
    galleryPreviewSubtitle: string;
    contactBandTitle: string;
    contactBandText: string;
  };
  menuPage: {
    heroTitle: string;
    heroSubtitle: string;
    infoLine: string;
  };
  galleryPage: {
    heroTitle: string;
    heroSubtitle: string;
    categories: {
      all: string;
      couscous: string;
      tajines: string;
      pastries: string;
      ambiance: string;
    };
  };
  reviewsPage: {
    heroTitle: string;
    heroSubtitle: string;
    averageTag: string;
    whatClientsLoveTitle: string;
    whatClientsLovePoints: string[];
  };
  contactPage: {
    heroTitle: string;
    heroSubtitle: string;
    orderMessageTitle: string;
    orderMessageText: string;
    mapTitle: string;
    form: {
      title: string;
      name: string;
      phone: string;
      email: string;
      message: string;
      submit: string;
      disclaimer: string;
    };
  };
  aboutPage: {
    heroTitle: string;
    heroSubtitle: string;
    storyTitle: string;
    storyParagraphs: string[];
    valuesTitle: string;
    values: {
      title: string;
      description: string;
    }[];
  };
  footer: {
    tagline: string;
    rights: string;
  };
  meta: {
    siteName: string;
    siteDescription: string;
    keywords: string[];
    pages: {
      home: PageMeta;
      menu: PageMeta;
      gallery: PageMeta;
      reviews: PageMeta;
      contact: PageMeta;
      about: PageMeta;
    };
  };
}

