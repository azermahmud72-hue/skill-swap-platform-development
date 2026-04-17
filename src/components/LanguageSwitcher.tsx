import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import type { Locale } from "@/i18n";

type LanguageSwitcherProps = {
  variant?: "default" | "footer";
};

export const localeLabels: Record<Locale, { native: string; code: string }> = {
  az: { native: "Azərbaycan dili", code: "AZ" },
  tr: { native: "Türkçe", code: "TR" },
  ru: { native: "Русский", code: "RU" },
  en: { native: "English", code: "EN" }
};

export function LanguageSwitcher({ variant = "default" }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isFooter = variant === "footer";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={[
          "flex items-center gap-1.5 text-sm transition",
          isFooter ? "text-white/60 hover:text-white" : "text-[#62646a] hover:text-[#001e00]"
        ].join(" ")}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>

        <span className="font-medium">{localeLabels[locale].code}</span>

        <span className="hidden font-medium lg:inline">{localeLabels[locale].native}</span>

        <svg
          className={["h-3 w-3 transition-transform duration-200", open ? "rotate-180" : ""].join(" ")}
          viewBox="0 0 12 12"
          fill="currentColor"
        >
          <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={[
              "absolute z-50 mt-3 w-56 overflow-hidden",
              "rounded-xl border bg-white py-2",
              "shadow-[0_10px_40px_rgba(0,0,0,0.12)]",
              isFooter ? "bottom-full left-0 mb-3 mt-0 border-white/10 bg-[#1a1a1a]" : "right-0 top-full border-[#e4e5e7]"
            ].join(" ")}
          >
            <p className={["px-4 pb-2 text-xs font-semibold uppercase tracking-wider", isFooter ? "text-white/40" : "text-[#95979d]"].join(" ")}>
              Language / Dil
            </p>

            <div className="border-t border-[#e4e5e7]/60">
              {(["az", "tr", "ru", "en"] as Locale[]).map((lang) => {
                const isActive = locale === lang;
                return (
                  <button
                    key={lang}
                    onClick={() => {
                      setLocale(lang);
                      setOpen(false);
                    }}
                    className={[
                      "flex w-full items-center",
                      "justify-between px-4 py-2.5",
                      "text-sm transition-colors",
                      isFooter
                        ? isActive
                          ? "bg-white/5 text-white"
                          : "text-white/70 hover:bg-white/5 hover:text-white"
                        : isActive
                          ? "bg-[#f7f7f7] text-[#001e00]"
                          : "text-[#62646a] hover:bg-[#f7f7f7] hover:text-[#001e00]"
                    ].join(" ")}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={[
                          "flex h-7 w-7 items-center",
                          "justify-center rounded-md",
                          "text-[11px] font-bold",
                          isActive
                            ? "bg-[#14a800] text-white"
                            : isFooter
                              ? "bg-white/10 text-white/60"
                              : "bg-[#efeff0] text-[#62646a]"
                        ].join(" ")}
                      >
                        {localeLabels[lang].code}
                      </span>

                      <span className={isActive ? "font-semibold" : ""}>{localeLabels[lang].native}</span>
                    </div>

                    {isActive && (
                      <svg className="h-4 w-4 text-[#14a800]" viewBox="0 0 20 20" fill="currentColor">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
