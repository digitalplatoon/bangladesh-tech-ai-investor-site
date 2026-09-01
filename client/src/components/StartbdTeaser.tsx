import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export default function StartbdTeaser() {
  const { language } = useLanguage();
  const bangla = language === "bn";
  return (
    <aside className="startbd-teaser" aria-label={bangla ? "StartBD ইকোসিস্টেম পোর্টফোলিও" : "StartBD Ecosystem portfolio"}>
      <div className="startbd-teaser__rail" aria-hidden="true"><i></i><i></i><i></i></div>
      <div>
        <p className="startbd-teaser__eyebrow">StartBD {bangla ? "ইকোসিস্টেম / অপারেটর পোর্টফোলিও" : "Ecosystem / Operator portfolio"}</p>
        <p className="startbd-teaser__copy">{bangla ? "বিনিয়োগ থিসিসের একটি পরিচালনাগত সমকক্ষ রয়েছে: বৈশ্বিক AI পণ্য এবং বাংলাদেশের ডিজিটাল অবকাঠামো উদ্যোগের একটি বাছাইকৃত পোর্টফোলিও।" : "The investment thesis has an operating counterpart: a curated portfolio of global AI products and Bangladesh digital-infrastructure ventures."}</p>
      </div>
      <Link href="/ecosystem" className="startbd-teaser__link">{bangla ? "৮টি বাছাইকৃত উদ্যোগ দেখুন" : "View 8 selected ventures"} <ArrowUpRight size={16} /></Link>
    </aside>
  );
}
