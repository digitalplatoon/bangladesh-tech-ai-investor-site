import { Settings2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import ContrastToggle, { useContrast } from "@/contexts/ContrastContext";

export default function AccessibilitySettings() {
  const { language } = useLanguage();
  const { resetAccessibilityPreferences } = useContrast();
  const isBangla = language === "bn";
  return (
    <details className="accessibility-settings">
      <summary aria-label={isBangla ? "অ্যাক্সেসিবিলিটি সেটিংস খুলুন" : "Open accessibility settings"}>
        <Settings2 size={16} aria-hidden="true" />
        <span>{isBangla ? "সেটিংস" : "Settings"}</span>
      </summary>
      <div className="accessibility-settings__panel" role="group" aria-label={isBangla ? "অ্যাক্সেসিবিলিটি পছন্দ" : "Accessibility preferences"}>
        <ContrastToggle />
        <Button
          variant="ghost"
          type="button"
          className="accessibility-settings__reset"
          onClick={resetAccessibilityPreferences}
          title={isBangla ? "সিস্টেমের ডিফল্টে ফিরুন" : "Reset accessibility preferences to system defaults"}
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>{isBangla ? "ডিফল্টে ফিরুন" : "Reset to system"}</span>
        </Button>
      </div>
    </details>
  );
}
