import { Contrast } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

const STORAGE_KEY = "bangladesh-tech-ai-high-contrast";
const TEXT_SIZE_STORAGE_KEY = "bangladesh-tech-ai-large-text";
const MOTION_STORAGE_KEY = "bangladesh-tech-ai-reduce-motion";
const PREFERS_CONTRAST_QUERY = "(prefers-contrast: more)";
const PREFERS_REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

type ContrastContextValue = {
  highContrast: boolean;
  largeText: boolean;
  reduceMotion: boolean;
  toggleHighContrast: () => void;
  toggleLargeText: () => void;
  toggleReduceMotion: () => void;
  resetAccessibilityPreferences: () => void;
};

const ContrastContext = createContext<ContrastContextValue | undefined>(undefined);

function readStoredBoolean(key: string): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === "on") return true;
    if (stored === "off") return false;
  } catch {
    // localStorage can be unavailable in private browsing or embedded previews.
  }
  return null;
}

function readStoredPreference() { return readStoredBoolean(STORAGE_KEY); }

function readSystemPreference(query: string) {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(query).matches
    : false;
}

export function ContrastProvider({ children }: { children: ReactNode }) {
  const [hasExplicitPreference, setHasExplicitPreference] = useState(() => readStoredPreference() !== null);
  const [hasExplicitTextPreference, setHasExplicitTextPreference] = useState(() => readStoredBoolean(TEXT_SIZE_STORAGE_KEY) !== null);
  const [hasExplicitMotionPreference, setHasExplicitMotionPreference] = useState(() => readStoredBoolean(MOTION_STORAGE_KEY) !== null);
  const [highContrast, setHighContrast] = useState(() => readStoredPreference() ?? readSystemPreference(PREFERS_CONTRAST_QUERY));
  const [largeText, setLargeText] = useState(() => readStoredBoolean(TEXT_SIZE_STORAGE_KEY) ?? false);
  const [reduceMotion, setReduceMotion] = useState(() => readStoredBoolean(MOTION_STORAGE_KEY) ?? readSystemPreference(PREFERS_REDUCED_MOTION_QUERY));

  useEffect(() => {
    if (hasExplicitPreference || typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia(PREFERS_CONTRAST_QUERY);
    const handleChange = (event: MediaQueryListEvent) => setHighContrast(event.matches);
    mediaQuery.addEventListener?.("change", handleChange);
    return () => mediaQuery.removeEventListener?.("change", handleChange);
  }, [hasExplicitPreference]);

  useEffect(() => {
    document.documentElement.classList.toggle("high-contrast", highContrast);
    document.documentElement.classList.toggle("text-size-large", largeText);
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
  }, [highContrast, largeText, reduceMotion]);

  useEffect(() => {
    if (!hasExplicitPreference) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, highContrast ? "on" : "off");
    } catch {
      // localStorage can be unavailable in private browsing or embedded previews.
    }
  }, [hasExplicitPreference, highContrast]);

  useEffect(() => {
    if (!hasExplicitTextPreference) return;
    try {
      window.localStorage.setItem(TEXT_SIZE_STORAGE_KEY, largeText ? "on" : "off");
    } catch {
      // localStorage can be unavailable in private browsing or embedded previews.
    }
  }, [hasExplicitTextPreference, largeText]);

  useEffect(() => {
    if (!hasExplicitMotionPreference) return;
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, reduceMotion ? "on" : "off");
    } catch {
      // localStorage can be unavailable in private browsing or embedded previews.
    }
  }, [hasExplicitMotionPreference, reduceMotion]);

  const toggleHighContrast = () => {
    setHasExplicitPreference(true);
    setHighContrast((current) => !current);
  };
  const toggleLargeText = () => {
    setHasExplicitTextPreference(true);
    setLargeText((current) => !current);
  };
  const toggleReduceMotion = () => {
    setHasExplicitMotionPreference(true);
    setReduceMotion((current) => !current);
  };
  const resetAccessibilityPreferences = () => {
    setHasExplicitPreference(false);
    setHasExplicitTextPreference(false);
    setHasExplicitMotionPreference(false);
    setHighContrast(readSystemPreference(PREFERS_CONTRAST_QUERY));
    setLargeText(false);
    setReduceMotion(readSystemPreference(PREFERS_REDUCED_MOTION_QUERY));
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(TEXT_SIZE_STORAGE_KEY);
      window.localStorage.removeItem(MOTION_STORAGE_KEY);
    } catch {
      // localStorage can be unavailable in private browsing or embedded previews.
    }
  };

  return <ContrastContext.Provider value={{ highContrast, largeText, reduceMotion, toggleHighContrast, toggleLargeText, toggleReduceMotion, resetAccessibilityPreferences }}>{children}</ContrastContext.Provider>;
}

export function useContrast() {
  const context = useContext(ContrastContext);
  if (!context) throw new Error("useContrast must be used inside ContrastProvider");
  return context;
}

export default function ContrastToggle({ onChanged }: { onChanged?: () => void }) {
  const { highContrast, toggleHighContrast } = useContrast();
  const { language } = useLanguage();
  const label = highContrast ? "Turn off high contrast" : "Turn on high contrast";
  const labelBn = highContrast ? "উচ্চ কনট্রাস্ট বন্ধ করুন" : "উচ্চ কনট্রাস্ট চালু করুন";
  return (
    <Button variant="ghost" type="button" className="contrast-toggle" onClick={() => { toggleHighContrast(); onChanged?.(); }} title={language === "bn" ? labelBn : label} aria-label={language === "bn" ? labelBn : label} aria-pressed={highContrast}>
      <Contrast size={16} aria-hidden="true" />
      <span className="contrast-toggle__label">{highContrast ? "AA" : "A"}</span>
    </Button>
  );
}
