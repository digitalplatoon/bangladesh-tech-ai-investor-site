import { Settings2, RotateCcw, Type, Waves } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useLanguage } from "@/contexts/LanguageContext";
import ContrastToggle, { useContrast } from "@/contexts/ContrastContext";

export default function AccessibilitySettings() {
  const { language } = useLanguage();
  const { largeText, reduceMotion, toggleLargeText, toggleReduceMotion, resetAccessibilityPreferences } = useContrast();
  const [resetMessage, setResetMessage] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);
  const isBangla = language === "bn";
  const showSavedMessage = () => {
    setResetMessage(false);
    setSavedMessage(true);
    window.setTimeout(() => setSavedMessage(false), 2200);
  };
  const showResetMessage = () => {
    resetAccessibilityPreferences();
    setSavedMessage(false);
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
        <Tooltip>
          <TooltipTrigger asChild><ContrastToggle onChanged={showSavedMessage} /></TooltipTrigger>
          <TooltipContent>{isBangla ? "লেখা ও UI-এর কনট্রাস্ট বাড়ান" : "Increase contrast for text and interface elements"}</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" type="button" className="accessibility-settings__option" onClick={() => { toggleLargeText(); showSavedMessage(); }} aria-pressed={largeText} title={isBangla ? "বড় লেখা চালু বা বন্ধ করুন" : "Toggle larger text"}>
              <Type size={14} aria-hidden="true" />
              <span>{isBangla ? "লেখার আকার" : "Text size"}</span>
              <strong>{largeText ? (isBangla ? "বড়" : "Large") : (isBangla ? "ডিফল্ট" : "Default")}</strong>
            </Button>
          </TooltipTrigger>
          <TooltipContent>{isBangla ? "পড়ার সুবিধার জন্য সাইটের লেখা বড় করুন" : "Increase the site font size for easier reading"}</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" type="button" className="accessibility-settings__option" onClick={() => { toggleReduceMotion(); showSavedMessage(); }} aria-pressed={reduceMotion} title={isBangla ? "অ্যানিমেশন কমান" : "Toggle reduced motion"}>
              <Waves size={14} aria-hidden="true" />
              <span>{isBangla ? "কম অ্যানিমেশন" : "Reduce motion"}</span>
              <strong>{reduceMotion ? "ON" : "OFF"}</strong>
            </Button>
          </TooltipTrigger>
          <TooltipContent>{isBangla ? "অ্যানিমেশন ও ট্রানজিশন কমিয়ে দিন" : "Minimize animations and interface transitions"}</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" type="button" className="accessibility-settings__reset" onClick={showResetMessage} title={isBangla ? "সিস্টেমের ডিফল্টে ফিরুন" : "Reset accessibility preferences to system defaults"}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{isBangla ? "ডিফল্টে ফিরুন" : "Reset to system"}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>{isBangla ? "সব পছন্দ সিস্টেম বা সাইটের ডিফল্টে ফিরিয়ে দিন" : "Return all accessibility choices to system or site defaults"}</TooltipContent>
        </Tooltip>
        {(resetMessage || savedMessage) && <p className="accessibility-settings__confirmation" role="status" aria-live="polite">{resetMessage ? (isBangla ? "অ্যাক্সেসিবিলিটি পছন্দ সিস্টেম ডিফল্টে ফিরেছে।" : "Accessibility preferences reset to system defaults.") : (isBangla ? "পছন্দ সংরক্ষিত হয়েছে।" : "Preferences saved.")}</p>}
      </div>
    </details>
  );
}
