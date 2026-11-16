import { Contrast } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

const STORAGE_KEY = "bangladesh-tech-ai-high-contrast";

type ContrastContextValue = {
  highContrast: boolean;
  toggleHighContrast: () => void;
};

const ContrastContext = createContext<ContrastContextValue | undefined>(undefined);

function readPreference() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

export function ContrastProvider({ children }: { children: ReactNode }) {
  const [highContrast, setHighContrast] = useState(readPreference);

  useEffect(() => {
    document.documentElement.classList.toggle("high-contrast", highContrast);
    try {
      window.localStorage.setItem(STORAGE_KEY, highContrast ? "on" : "off");
    } catch {
      // localStorage can be unavailable in private browsing or embedded previews.
    }
  }, [highContrast]);

  return <ContrastContext.Provider value={{ highContrast, toggleHighContrast: () => setHighContrast((current) => !current) }}>{children}</ContrastContext.Provider>;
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
