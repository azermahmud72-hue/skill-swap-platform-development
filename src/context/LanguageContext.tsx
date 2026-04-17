import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { translations, localeNames, localeFlags, type Locale, type TranslationKeys } from "@/i18n";

type LanguageContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationKeys;
  localeNames: typeof localeNames;
  localeFlags: typeof localeFlags;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

function getInitialLocale(): Locale {
  const saved = localStorage.getItem("skillswap_locale");
  if (saved === "az" || saved === "tr" || saved === "ru" || saved === "en") {
    return saved;
  }

  const browser = navigator.language.slice(0, 2).toLowerCase();
  if (browser === "tr") return "tr";
  if (browser === "ru") return "ru";
  if (browser === "en") return "en";
  return "az";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);
  document.documentElement.lang = locale;

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    localStorage.setItem("skillswap_locale", next);
    document.documentElement.lang = next;
  }, []);

  const t = translations[locale];

  const value = useMemo(
    () => ({ locale, setLocale, t, localeNames, localeFlags }),
    [locale, setLocale, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}

export function useT() {
  return useLanguage().t;
}
