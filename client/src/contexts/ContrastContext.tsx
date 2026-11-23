import { Contrast } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

const STORAGE_KEY = "bangladesh-tech-ai-high-contrast";
const PREFERS_CONTRAST_QUERY = "(prefers-contrast: more)";

type ContrastContextValue = {
  highContrast: boolean;
  toggleHighContrast: () => void;
  resetAccessibilityPreferences: () => void;
};

const ContrastContext = createContext<ContrastContextValue | undefined>(undefined);

function readStoredPreference(): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "on") return true;
    if (stored === "off") return false;
  } catch {
    // localStorage can be unavailable in private browsing or embedded previews.
  }
  return null;
}

function readSystemPreference() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(PREFERS_CONTRAST_QUERY).matches
    : false;
}

export function ContrastProvider({ children }: { children: ReactNode }) {
  const [hasExplicitPreference, setHasExplicitPreference] = useState(() => readStoredPreference() !== null);
  const [highContrast, setHighContrast] = useState(() => readStoredPreference() ?? readSystemPreference());

  useEffect(() => {
    if (hasExplicitPreference || typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia(PREFERS_CONTRAST_QUERY);
    const handleChange = (event: MediaQueryListEvent) => setHighContrast(event.matches);
    mediaQuery.addEventListener?.("change", handleChange);
    return () => mediaQuery.removeEventListener?.("change", handleChange);
  }, [hasExplicitPreference]);

  useEffect(() => {
    document.documentElement.classList.toggle("high-contrast", highContrast);
    if (!hasExplicitPreference) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, highContrast ? "on" : "off");
    } catch {
      // localStorage can be unavailable in private browsing or embedded previews.
    }
  }, [hasExplicitPreference, highContrast]);

  const toggleHighContrast = () => {
    setHasExplicitPreference(true);
    setHighContrast((current) => !current);
  };

  const resetAccessibilityPreferences = () => {
    setHasExplicitPreference(false);
    setHighContrast(readSystemPreference());
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // localStorage can be unavailable in private browsing or embedded previews.
    }
  };

  return <ContrastContext.Provider value={{ highContrast, toggleHighContrast, resetAccessibilityPreferences }}>{children}</ContrastContext.Provider>;
}

export function useContrast() {
  const context = useContext(ContrastContext);
  if (!context) throw new Error("useContrast must be used inside ContrastProvider");
  return context;
}

export default function ContrastToggle() {
  const { highContrast, toggleHighContrast } = useContrast();
  const { language } = useLanguage();
  const label = highContrast ? "Turn off high contrast" : "Turn on high contrast";
  const labelBn = highContrast ? "উচ্চ কনট্রাস্ট বন্ধ করুন" : "উচ্চ কনট্রাস্ট চালু করুন";
  return (
    <Button
      variant="ghost"
      type="button"
      className="contrast-toggle"
      onClick={toggleHighContrast}
      title={language === "bn" ? labelBn : label}
      aria-label={language === "bn" ? labelBn : label}
      aria-pressed={highContrast}
    >
      <Contrast size={16} aria-hidden="true" />
      <span className="contrast-toggle__label">{highContrast ? "AA" : "A"}</span>
    </Button>
  );
}
