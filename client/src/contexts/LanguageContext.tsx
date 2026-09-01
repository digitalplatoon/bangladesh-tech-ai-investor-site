import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { LANGUAGE_STORAGE_KEY, nextLanguage, resolveLanguage, type SiteLanguage } from "@/lib/site-language";

export type { SiteLanguage } from "@/lib/site-language";

type LanguageContextValue = { language: SiteLanguage; setLanguage: (language: SiteLanguage) => void; toggleLanguage: () => void };
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<SiteLanguage>(() => typeof window === "undefined" ? "en" : resolveLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)));
  useEffect(() => { window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language); document.documentElement.lang = language; }, [language]);
  const value = useMemo(() => ({ language, setLanguage, toggleLanguage: () => setLanguage(nextLanguage) }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
