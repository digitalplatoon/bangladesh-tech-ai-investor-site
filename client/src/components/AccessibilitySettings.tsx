import { Settings2, RotateCcw, Type, Waves } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import ContrastToggle, { useContrast } from "@/contexts/ContrastContext";

export default function AccessibilitySettings() {
  const { language } = useLanguage();
  const { largeText, reduceMotion, toggleLargeText, toggleReduceMotion, resetAccessibilityPreferences } = useContrast();
  const [resetMessage, setResetMessage] = useState(false);
  const isBangla = language === "bn";
  const showResetMessage = () => {
    resetAccessibilityPreferences();
    setResetMessage(true);
    window.setTimeout(() => setResetMessage(false), 2600);
  };
  return (
    <details className="accessibility-settings">
      <summary aria-label={isBangla ? "অ্যাক্সেসিবিলিটি সেটিংস খুলুন" : "Open accessibility settings"}>
        <Settings2 size={16} aria-hidden="true" />
        <span>{isBangla ? "সেটিংস" : "Settings"}</span>
      </summary>
      <div className="accessibility-settings__panel" role="group" aria-label={isBangla ? "অ্যাক্সেসিবিলিটি পছন্দ" : "Accessibility preferences"}>
        <ContrastToggle />
        <Button variant="ghost" type="button" className="accessibility-settings__option" onClick={toggleLargeText} aria-pressed={largeText} title={isBangla ? "বড় লেখা চালু বা বন্ধ করুন" : "Toggle larger text"}>
          <Type size={14} aria-hidden="true" />
          <span>{isBangla ? "বড় লেখা" : "Larger text"}</span>
          <strong>{largeText ? "ON" : "OFF"}</strong>
        </Button>
        <Button variant="ghost" type="button" className="accessibility-settings__option" onClick={toggleReduceMotion} aria-pressed={reduceMotion} title={isBangla ? "অ্যানিমেশন কমান" : "Toggle reduced motion"}>
          <Waves size={14} aria-hidden="true" />
          <span>{isBangla ? "কম অ্যানিমেশন" : "Reduce motion"}</span>
          <strong>{reduceMotion ? "ON" : "OFF"}</strong>
        </Button>
        <Button variant="ghost" type="button" className="accessibility-settings__reset" onClick={showResetMessage} title={isBangla ? "সিস্টেমের ডিফল্টে ফিরুন" : "Reset accessibility preferences to system defaults"}>
          <RotateCcw size={14} aria-hidden="true" />
          <span>{isBangla ? "ডিফল্টে ফিরুন" : "Reset to system"}</span>
        </Button>
        {resetMessage && <p className="accessibility-settings__confirmation" role="status" aria-live="polite">{isBangla ? "অ্যাক্সেসিবিলিটি পছন্দ সিস্টেম ডিফল্টে ফিরেছে।" : "Accessibility preferences reset to system defaults."}</p>}
      </div>
    </details>
  );
}
