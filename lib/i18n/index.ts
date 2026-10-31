import { ar } from "./dictionaries/ar";
import { en } from "./dictionaries/en";
import { fr } from "./dictionaries/fr";
import { defaultLocale, isValidLocale, type Locale } from "./config";
import type { Dictionary } from "./types";

const dictionaries: Record<Locale, Dictionary> = {
  fr,
  en,
  ar
};

export const getDictionary = (locale: string): Dictionary =>
  dictionaries[isValidLocale(locale) ? locale : defaultLocale];

