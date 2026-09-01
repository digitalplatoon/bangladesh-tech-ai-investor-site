import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export default function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();
  const nextLabel = language === "en" ? "বাংলা" : "English";
  return <Button variant="ghost" type="button" className="lang-button language-toggle" onClick={toggleLanguage} title={language === "en" ? "Switch to Bangla" : "Switch to English"} aria-label={language === "en" ? "Switch website language to Bangla" : "Switch website language to English"}><Languages size={16}/>{nextLabel}</Button>;
}
