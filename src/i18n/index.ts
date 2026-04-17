import { az } from "./az";
import { tr } from "./tr";
import { ru } from "./ru";
import { en } from "./en";

export { az, tr, ru, en };
export type { Locale, TranslationKeys } from "./types";

export const translations = { az, tr, ru, en };

export const localeNames: Record<import("./types").Locale, string> = {
  az: "Azərbaycan",
  tr: "Türkçe",
  ru: "Русский",
  en: "English"
};

export const localeFlags: Record<import("./types").Locale, string> = {
  az: "AZ",
  tr: "TR",
  ru: "RU",
  en: "EN"
};
