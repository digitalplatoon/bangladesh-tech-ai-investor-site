import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, BadgeCheck, CircleDotDashed, ExternalLink, Globe2, ImageOff, Layers3, MapPin, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { formatPortfolioSourceCheck, getPortfolioVisualTreatment, portfolioMatchesMarketScope, portfolioStatusLabels, type PortfolioFilter, type PortfolioStatus } from "@/lib/portfolioPresentation";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageToggle from "@/components/LanguageToggle";
import AccessibilitySettings from "@/components/AccessibilitySettings";

const portfolioBangla: Record<string, { category?: string; description?: string; proof?: string }> = {
  "Interior of AI": { category:"ডিজাইন AI", description:"বাড়ির মালিক, ডিজাইনার ও প্রপার্টি পেশাদারদের জন্য AI-চালিত রুম রিডিজাইন ও ইন্টেরিয়র ভিজ্যুয়ালাইজেশন।" },
  "AgentsAI.tools": { category:"AI আবিষ্কার", description:"AI এজেন্ট, ফ্রেমওয়ার্ক, ব্যবহারক্ষেত্র ও স্ট্যাক নির্বাচনের জন্য ডিরেক্টরি ও সিদ্ধান্ত স্তর।" },
  "CopyAI.tools": { category:"AI আবিষ্কার", description:"AI টুলের জন্য বাছাইকৃত ডিসকভারি গন্তব্য এবং সহায়ক কপি রাইটিং ও ওয়ার্কফ্লো বিকল্প।" },
  "MedicalAI.tools": { category:"AI আবিষ্কার", description:"স্বাস্থ্যসেবা ও গবেষণা কর্মপ্রবাহের জন্য AI টুল আবিষ্কারের ডিরেক্টরি।" },
  "SEO Copilot Pro": { category:"AI SaaS", description:"পারফরম্যান্স ও প্রকাশনা কর্মপ্রবাহের জন্য AI-সহায়ক অডিটিং ও পরিকল্পনা ওয়ার্কস্পেস।" },
  "BanglaAgent": { category:"বাংলা AI", description:"স্থানীয় ভাষার ওয়ার্কফ্লো ও সার্ভিস ডেলিভারি সমর্থনে বাংলা-প্রথম AI এজেন্ট কনসেপ্ট।" },
  "VisitBD.ai": { category:"পর্যটন ও আতিথেয়তা", description:"বাংলাদেশের গন্তব্য ও আতিথেয়তা পরিষেবার জন্য ডিজিটাল ডিস্ট্রিবিউশন স্তর।" },
  "VisitBD": { category:"পর্যটন ও আতিথেয়তা", description:"বাংলাদেশের গন্তব্য ও আতিথেয়তা পরিষেবার জন্য ডিজিটাল ডিস্ট্রিবিউশন স্তর।" },
  "Sylheti.com": { category:"পর্যটন, সেবা ও প্রবাস", description:"সিলেটের পর্যটন, স্থানীয় সেবা ও প্রবাসী সম্প্রদায়ের সংযোগকে কেন্দ্র করে প্ল্যাটফর্ম ধারণা।" },
};

function displayScope(scope: string, bangla: boolean) { return !bangla ? scope : scope === "Global" ? "বৈশ্বিক" : scope === "Bangladesh" ? "বাংলাদেশ" : scope === "Bangladesh / Diaspora" ? "বাংলাদেশ / প্রবাস" : scope; }

const regionalNodes = [
  { id: "dhaka", name: "Dhaka", bn: "ঢাকা", role: "Coordination core", roleBn: "সমন্বয় কেন্দ্র", detail: "Operator, talent, capital, and policy connections.", detailBn: "অপারেটর, প্রতিভা, পুঁজি ও নীতি সংযোগের কেন্দ্র।", left: "52%", top: "45%" },
  { id: "chattogram", name: "Chattogram", bn: "চট্টগ্রাম", role: "Regional connection", roleBn: "আঞ্চলিক সংযোগ", detail: "Trade, logistics, and coastal growth corridor.", detailBn: "বাণিজ্য, লজিস্টিকস ও উপকূলীয় প্রবৃদ্ধির করিডর।", left: "73%", top: "65%" },
  { id: "sylhet", name: "Sylhet", bn: "সিলেট", role: "Regional connection", roleBn: "আঞ্চলিক সংযোগ", detail: "Diaspora, tourism, and local-language opportunity lens.", detailBn: "প্রবাস, পর্যটন ও স্থানীয় ভাষার সুযোগের লেন্স।", left: "74%", top: "29%" },
  { id: "rajshahi", name: "Rajshahi", bn: "রাজশাহী", role: "Regional connection", roleBn: "আঞ্চলিক সংযোগ", detail: "Education, agriculture, and distributed talent lens.", detailBn: "শিক্ষা, কৃষি ও বিতরণকৃত প্রতিভার লেন্স।", left: "23%", top: "36%" },
  { id: "khulna", name: "Khulna", bn: "খুলনা", role: "Regional connection", roleBn: "আঞ্চলিক সংযোগ", detail: "Industrial, climate, and southwest connection lens.", detailBn: "শিল্প, জলবায়ু ও দক্ষিণ-পশ্চিম সংযোগের লেন্স।", left: "42%", top: "58%" },
] as const;

function StatusBadge({ status, bangla }: { status: PortfolioStatus; bangla: boolean }) {
  const labels: Partial<Record<PortfolioStatus, string>> = { live:"লাইভ", building:"নির্মাণাধীন", pilot:"পাইলট", incubation:"ইনকিউবেশন", paused:"স্থগিত", archived:"আর্কাইভ" };
  return <span className={`portfolio-status status-${status}`}><CircleDotDashed size={13} />{bangla ? labels[status] ?? portfolioStatusLabels[status] : portfolioStatusLabels[status]}</span>;
}

export default function Ecosystem() {
  const { language } = useLanguage();
  const bangla = language === "bn";
  const tx = (en: string, bn: string) => bangla ? bn : en;
  const [filter, setFilter] = useState<PortfolioFilter>("all");
  const [selectedRegionalNode, setSelectedRegionalNode] = useState<string | null>(null);
  const portfolioQuery = trpc.portfolio.list.useQuery();
  const projects = portfolioQuery.data ?? [];
  const filters: Array<{ value: PortfolioFilter; en: string; bn: string }> = [{value:"all",en:"All ventures",bn:"সব উদ্যোগ"},{value:"global",en:"Global AI",bn:"বৈশ্বিক AI"},{value:"bangladesh",en:"Bangladesh infrastructure",bn:"বাংলাদেশ অবকাঠামো"}];

  useEffect(() => {
    const description = document.querySelector('meta[name="description"]');
    const originalTitle = document.title;
    const originalDescription = description?.getAttribute("content") ?? "";
    document.title = tx("StartBD Ecosystem — Global AI & Bangladesh Digital Infrastructure", "StartBD ইকোসিস্টেম — বৈশ্বিক AI ও বাংলাদেশ ডিজিটাল অবকাঠামো");
    description?.setAttribute("content", tx("StartBD Ecosystem: selected global AI products and Bangladesh digital-infrastructure ventures from the operator behind Bangladesh Tech & AI.", "StartBD ইকোসিস্টেম: Bangladesh Tech & AI-এর পরিচালকের নির্বাচিত বৈশ্বিক AI পণ্য এবং বাংলাদেশ ডিজিটাল অবকাঠামো উদ্যোগ।"));
    return () => {
      document.title = originalTitle;
      description?.setAttribute("content", originalDescription);
    };
  }, [bangla]);

  const filteredProjects = useMemo(
    () => projects.filter((project) => portfolioMatchesMarketScope(project.marketScope, filter)),
    [filter, projects],
  );
  const featuredProjects = useMemo(() => projects.filter((project) => project.featured).slice(0, 3), [projects]);
  const liveCount = projects.filter((project) => project.status === "live").length;
  const categoryCount = new Set(projects.map((project) => project.category)).size;
  const projectCopy = (name: string) => portfolioBangla[name] ?? {};
  const selectedNode = regionalNodes.find((node) => node.id === selectedRegionalNode);

  return (
    <main className="ecosystem-page" id="top" data-language={language}>
      <a className="ecosystem-skip-link" href="#catalogue-heading">{tx("Skip to portfolio catalogue", "পোর্টফোলিও তালিকায় যান")}</a>
      <header className="ecosystem-header">
        <Link href="/" className="ecosystem-brand"><span className="ecosystem-brand__mark" aria-hidden="true"><i></i><i></i></span><span><b>StartBD</b> {tx("Ecosystem", "ইকোসিস্টেম")}<small>{tx("OPERATING PORTFOLIO", "অপারেটিং পোর্টফোলিও")}</small></span></Link>
        <div className="ecosystem-header__actions"><LanguageToggle/><AccessibilitySettings/><Link href="/" className="ecosystem-back"><ArrowLeft size={15} /> {tx("Bangladesh Tech & AI brief", "বাংলাদেশ Tech & AI ব্রিফ")}</Link></div>
      </header>

      <section className="ecosystem-hero">
        <div className="ecosystem-hero__copy">
          <p className="ecosystem-kicker"><span></span>{tx("Curated operating portfolio / August 2026", "বাছাইকৃত অপারেটিং পোর্টফোলিও / আগস্ট ২০২৬")}</p>
          <h1>{tx("Build local intelligence.", "স্থানীয় বুদ্ধিমত্তা তৈরি করুন।")}<br /><em>{tx("Earn global relevance.", "বৈশ্বিক প্রাসঙ্গিকতা অর্জন করুন।")}</em></h1>
          <p className="ecosystem-hero__summary">{tx("StartBD connects global AI product experiments with Bangladesh digital-infrastructure ventures. Each entry is labelled by operating status so partners can distinguish a live product from a platform under construction.", "StartBD বৈশ্বিক AI পণ্য পরীক্ষা এবং বাংলাদেশের ডিজিটাল অবকাঠামো উদ্যোগকে যুক্ত করে। প্রতিটি এন্ট্রিতে অপারেটিং অবস্থা উল্লেখ আছে, যাতে অংশীদাররা লাইভ পণ্য ও নির্মাণাধীন প্ল্যাটফর্মের পার্থক্য করতে পারেন।")}</p>
        </div>
        <div className="ecosystem-hero__panel" aria-label={tx("Portfolio overview", "পোর্টফোলিও সংক্ষিপ্তসার")}>
          <div className="ecosystem-panel__header"><span>01 / {tx("PORTFOLIO SIGNALS", "পোর্টফোলিও সংকেত")}</span><Sparkles size={16} /></div>
          <div className="ecosystem-stat-grid">
            <article><strong>{projects.length || "–"}</strong><span>{tx("Selected ventures", "বাছাইকৃত উদ্যোগ")}</span></article>
            <article><strong>{liveCount || "–"}</strong><span>{tx("Live products", "লাইভ পণ্য")}</span></article>
            <article><strong>{categoryCount || "–"}</strong><span>{tx("Portfolio categories", "পোর্টফোলিও বিভাগ")}</span></article>
          </div>
          <p><i></i>{tx("Product actions are shown only for validated live destinations. Building ventures remain status-safe; an owner-authorized public page, where available, is labelled as a source page rather than a product action.", "পণ্য অ্যাকশন কেবল যাচাইকৃত লাইভ গন্তব্যের জন্য দেখানো হয়। নির্মাণাধীন উদ্যোগগুলো স্ট্যাটাস-নিরাপদ থাকে; প্রযোজ্য ক্ষেত্রে মালিক-অনুমোদিত পাবলিক পেজকে পণ্য অ্যাকশনের বদলে উৎস পৃষ্ঠা হিসেবে চিহ্নিত করা হয়।")}</p>
        </div>
      </section>

      <section className="ecosystem-featured" aria-labelledby="featured-heading">
        <div className="ecosystem-section-heading"><div><p className="ecosystem-kicker"><span></span>{tx("Featured operator assets", "নির্বাচিত অপারেটর সম্পদ")}</p><h2 id="featured-heading">{tx("Three ventures that frame the portfolio.", "পোর্টফোলিওকে সংজ্ঞায়িত করে এমন তিনটি উদ্যোগ।")}</h2></div><p>{tx("Selected for their role in the global-AI and Bangladesh-infrastructure tracks—not as comparable performance claims.", "বৈশ্বিক-AI ও বাংলাদেশ অবকাঠামো ট্র্যাকে ভূমিকার জন্য নির্বাচিত—তুলনামূলক পারফরম্যান্স দাবির জন্য নয়।")}</p></div>
        {portfolioQuery.isLoading && <div className="portfolio-loading" role="status" aria-live="polite">{tx("Loading the curated venture catalogue…", "বাছাইকৃত উদ্যোগ তালিকা লোড হচ্ছে…")}</div>}
        {portfolioQuery.isError && <div className="portfolio-loading portfolio-loading--error" role="alert">{tx("The catalogue is temporarily unavailable. Please return to the investor brief while this record is restored.", "তালিকাটি সাময়িকভাবে অনুপলব্ধ। এই রেকর্ড পুনরুদ্ধার হওয়া পর্যন্ত বিনিয়োগকারী ব্রিফে ফিরে যান।")}</div>}
        {!portfolioQuery.isLoading && !portfolioQuery.isError && <div className="featured-project-grid">
          {featuredProjects.map((project, index) => { const copy = projectCopy(project.name); return <article className={`featured-project featured-project--${index + 1}`} key={project.id}>
            <div className="featured-project__top"><span>{String(index + 1).padStart(2, "0")}</span><StatusBadge status={project.status} bangla={bangla} /></div>
            <div><p className="featured-project__category">{bangla ? copy.category ?? project.category : project.category} / {displayScope(project.marketScope, bangla)}</p><h3>{project.name}</h3><p>{bangla ? copy.description ?? project.shortDescription : project.shortDescription}</p></div>
            {project.status === "live" && project.canonicalUrl ? <a href={project.canonicalUrl} target="_blank" rel="noreferrer" aria-label={tx(`Visit ${project.name} product (opens in a new tab)`, `${project.name} পণ্য দেখুন (নতুন ট্যাবে খুলবে)`)}>{tx("Visit product", "পণ্য দেখুন")} <ArrowUpRight size={15} /></a> : <span className="featured-project__building">{tx("Portfolio record active", "পোর্টফোলিও রেকর্ড সক্রিয়")} <CircleDotDashed size={15} /></span>}
          </article>; })}
        </div>}
      </section>

      <section className="ecosystem-regional-map" aria-labelledby="regional-map-heading">
        <div className="ecosystem-regional-map__copy">
          <p className="ecosystem-kicker"><span></span>{tx("Regional infrastructure lens", "আঞ্চলিক অবকাঠামো লেন্স")}</p>
          <h2 id="regional-map-heading">{tx("Infrastructure follows a few connected corridors.", "অবকাঠামো কয়েকটি সংযুক্ত করিডর অনুসরণ করে।")}</h2>
          <p>{tx("This working visual frames five Bangladesh nodes for operator discussion: Dhaka as the coordination core, with Chattogram, Sylhet, Rajshahi, and Khulna as regional connection points.", "এই কাজের ভিজ্যুয়ালটি অপারেটর আলোচনার জন্য বাংলাদেশের পাঁচটি নোড দেখায়: সমন্বয় কেন্দ্র হিসেবে ঢাকা এবং আঞ্চলিক সংযোগ বিন্দু হিসেবে চট্টগ্রাম, সিলেট, রাজশাহী ও খুলনা।")}</p>
          <div className="regional-map-legend"><span><i></i>{tx("Coordination core", "সমন্বয় কেন্দ্র")}</span><span><i></i>{tx("Regional connection point", "আঞ্চলিক সংযোগ বিন্দু")}</span></div>
          <p className="regional-map-note">{tx("Illustrative strategic lens—not a current facility census, operating footprint, or ownership claim.", "দৃষ্টান্তমূলক কৌশলগত লেন্স—বর্তমান স্থাপনা গণনা, পরিচালনাগত উপস্থিতি বা মালিকানা দাবি নয়।")}</p>
        </div>
        <figure className="ecosystem-regional-map__figure">
          <div className="regional-map-interactive">
            <img src="/manus-storage/bangladesh-regional-infrastructure-map_672bfb6e.png" alt={tx("Illustrative 3D Bangladesh map connecting Dhaka, Chattogram, Sylhet, Rajshahi, and Khulna", "ঢাকা, চট্টগ্রাম, সিলেট, রাজশাহী ও খুলনাকে সংযুক্ত করা দৃষ্টান্তমূলক 3D বাংলাদেশ মানচিত্র")} />
            <svg className="regional-map-connectors" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line className={`regional-map-connector ${selectedRegionalNode === "dhaka" || selectedRegionalNode === "rajshahi" ? "is-emphasized" : ""}`} x1="52" y1="45" x2="23" y2="36" /><line className={`regional-map-connector ${selectedRegionalNode === "dhaka" || selectedRegionalNode === "sylhet" ? "is-emphasized" : ""}`} x1="52" y1="45" x2="74" y2="29" /><line className={`regional-map-connector ${selectedRegionalNode === "dhaka" || selectedRegionalNode === "khulna" ? "is-emphasized" : ""}`} x1="52" y1="45" x2="42" y2="58" /><line className={`regional-map-connector ${selectedRegionalNode === "dhaka" || selectedRegionalNode === "chattogram" ? "is-emphasized" : ""}`} x1="52" y1="45" x2="73" y2="65" /></svg>
            {regionalNodes.map((node) => <button type="button" key={node.id} className={`regional-map-node ${selectedRegionalNode === node.id ? "is-selected" : ""}`} style={{ left: node.left, top: node.top }} aria-label={tx(`${node.name}: ${node.role}. ${node.detail}`, `${node.bn}: ${node.roleBn}। ${node.detailBn}`)} aria-pressed={selectedRegionalNode === node.id} onClick={() => setSelectedRegionalNode(selectedRegionalNode === node.id ? null : node.id)}><span className="regional-map-node__dot" aria-hidden="true"></span><span className="regional-map-node__label"><b>{tx(node.name, node.bn)}</b><small>{tx(node.role, node.roleBn)}</small><em>{tx(node.detail, node.detailBn)}</em></span></button>)}
          </div>
          <button type="button" className="regional-map-reset" onClick={() => setSelectedRegionalNode(null)} disabled={!selectedRegionalNode} aria-label={tx("Reset regional map selection", "আঞ্চলিক মানচিত্রের নির্বাচন মুছুন")}>{tx("Reset map selection", "মানচিত্রের নির্বাচন মুছুন")}</button>
          <p className="regional-map-status">{selectedNode ? tx(`${selectedNode.name} selected — ${selectedNode.role}.`, `${selectedNode.bn} নির্বাচিত — ${selectedNode.roleBn}।`) : tx("No regional node selected.", "কোনো আঞ্চলিক নোড নির্বাচিত নয়।")}</p>
          <figcaption>{tx("Hover or focus a node for context. Map base: Natural Earth 10m Admin 0 Countries, CC0 GeoJSON. Nodes are a strategic working lens.", "প্রেক্ষাপট দেখতে নোডের ওপর হোভার করুন বা ফোকাস করুন। মানচিত্রের ভিত্তি: Natural Earth 10m Admin 0 Countries, CC0 GeoJSON। নোডগুলো কৌশলগত কাজের লেন্স।")}</figcaption>
        </figure>
        <section className={`regional-map-summary ${selectedNode ? "has-selection" : ""}`} aria-labelledby="regional-map-summary-heading" aria-live="polite">
          <div className="regional-map-summary__label"><span></span>{tx("Selected node brief", "নির্বাচিত নোড ব্রিফ")}</div>
          <div className="regional-map-summary__body">
            <div><h3 id="regional-map-summary-heading">{selectedNode ? tx(selectedNode.name, selectedNode.bn) : tx("Choose a regional node", "একটি আঞ্চলিক নোড বেছে নিন")}</h3><p>{selectedNode ? tx(selectedNode.role, selectedNode.roleBn) : tx("Select a node above to see its operating context.", "অপারেটিং প্রেক্ষাপট দেখতে উপরের একটি নোড নির্বাচন করুন।")}</p></div>
            <p className="regional-map-summary__detail">{selectedNode ? tx(selectedNode.detail, selectedNode.detailBn) : tx("The map is an illustrative strategic lens, not a current facility census or ownership claim.", "মানচিত্রটি একটি দৃষ্টান্তমূলক কৌশলগত লেন্স; এটি বর্তমান স্থাপনা গণনা বা মালিকানা দাবি নয়।")}</p>
            <span className="regional-map-summary__tag">{tx("Illustrative lens", "দৃষ্টান্তমূলক লেন্স")}</span>
          </div>
        </section>
      </section>

      <section className="ecosystem-catalogue" aria-labelledby="catalogue-heading">
        <div className="ecosystem-section-heading ecosystem-section-heading--catalogue"><div><p className="ecosystem-kicker"><span></span>{tx("All selected ventures", "সব বাছাইকৃত উদ্যোগ")}</p><h2 id="catalogue-heading">{tx("A portfolio designed to keep context visible.", "প্রেক্ষাপট দৃশ্যমান রাখতে নির্মিত একটি পোর্টফোলিও।")}</h2></div><div className="portfolio-filter" role="group" aria-label={tx("Filter ventures by market scope", "বাজার পরিসর অনুযায়ী উদ্যোগ ফিল্টার করুন")}>{filters.map((item) => <button type="button" key={item.value} className={filter === item.value ? "selected" : ""} aria-pressed={filter === item.value} onClick={() => setFilter(item.value)}>{tx(item.en, item.bn)}</button>)}</div></div>
        {!portfolioQuery.isLoading && !portfolioQuery.isError && <div className="portfolio-grid">
          {filteredProjects.map((project) => { const copy = projectCopy(project.name); const sourceCheck = formatPortfolioSourceCheck(project.verifiedAt); const visualTreatment = getPortfolioVisualTreatment(project.coverImageUrl); const sourcePageUrl = project.evidenceUrl ?? (project.status !== "live" ? project.canonicalUrl : null); const shouldShowSourcePage = sourcePageUrl && (project.status !== "live" || sourcePageUrl !== project.canonicalUrl); return <article className="portfolio-card" key={project.id}>
            <div className="portfolio-card__rule" aria-hidden="true"><i></i><i></i><i></i></div>
            <div className={`portfolio-card__visual portfolio-card__visual--${visualTreatment}`}>
              {visualTreatment === "source-preview" ? <img src={project.coverImageUrl!} alt={tx(`${project.name} public product page preview`, `${project.name} পাবলিক পণ্য পৃষ্ঠার প্রিভিউ`)} loading="lazy" /> : <div className="portfolio-card__visual-fallback"><ImageOff size={18} aria-hidden="true" /><span>{tx("Visual forthcoming", "ভিজ্যুয়াল শীঘ্রই")}</span><small>{project.name}</small></div>}
            </div>
            <p className="portfolio-card__visual-label">{visualTreatment === "source-preview" ? tx("Source-attributed product preview", "পাবলিক উৎস-ভিত্তিক পণ্য প্রিভিউ") : tx("No publishable source visual", "প্রকাশযোগ্য উৎস ভিজ্যুয়াল নেই")}</p>
            <div className="portfolio-card__top"><StatusBadge status={project.status} bangla={bangla} /><span>{project.marketScope === "Global" ? <Globe2 size={15} /> : <MapPin size={15} />}{displayScope(project.marketScope, bangla)}</span></div>
            <p className="portfolio-card__category">{bangla ? copy.category ?? project.category : project.category}</p>
            <h3>{project.name}</h3>
            <p className="portfolio-card__description">{bangla ? copy.description ?? project.shortDescription : project.shortDescription}</p>
            {project.proofText && <p className="portfolio-card__proof"><Layers3 size={14} />{bangla ? copy.proof ?? "পোর্টফোলিও রেকর্ড নোট" : project.proofText}</p>}
            {sourceCheck && <p className="portfolio-card__evidence"><BadgeCheck size={14} /><span>{tx("Public source checked", "পাবলিক উৎস যাচাই")}: <time>{sourceCheck}</time></span>{shouldShowSourcePage && <a href={sourcePageUrl} target="_blank" rel="noreferrer" aria-label={tx(`${project.name} source page (opens in a new tab)`, `${project.name} উৎস পৃষ্ঠা (নতুন ট্যাবে খুলবে)`)}>{tx("Source page", "উৎস পৃষ্ঠা")} <ExternalLink size={12} /></a>}</p>}
            <div className="portfolio-card__footer">{project.status === "live" && project.canonicalUrl ? <a href={project.canonicalUrl} target="_blank" rel="noreferrer" aria-label={tx(`Open ${project.name} product (opens in a new tab)`, `${project.name} পণ্য খুলুন (নতুন ট্যাবে খুলবে)`)}>{tx("Open product", "পণ্য খুলুন")} <ArrowUpRight size={15} /></a> : <span>{tx("External link pending verification", "বাহ্যিক লিংক যাচাইাধীন")}</span>}<b>#{String(project.sortOrder).padStart(2, "0")}</b></div>
          </article>; })}
        </div>}
      </section>

      <section className="ecosystem-disclosure" aria-labelledby="disclosure-heading">
        <div><p className="ecosystem-kicker"><span></span>{tx("Portfolio disclosure", "পোর্টফোলিও প্রকাশ")}</p><h2 id="disclosure-heading">{tx("Operational status is a diligence signal.", "অপারেটিং অবস্থা একটি ডিউ-ডিলিজেন্স সংকেত।")}</h2></div>
        <p>{tx("“Live” means that the catalogue contains a publicly available product destination reviewed for this release. “Building” means the venture is part of the StartBD operating portfolio but does not yet publish a validated product destination here. Source-attributed previews are static public-page captures, not independent proof of StartBD ownership, customer traction, booking availability, product quality, or commercial performance. The portfolio intentionally avoids unverified customer, revenue, compliance, rating, review, or performance claims.", "“লাইভ” মানে এই রিলিজের জন্য পর্যালোচিত একটি প্রকাশ্য পণ্য গন্তব্য তালিকায় রয়েছে। “নির্মাণাধীন” মানে উদ্যোগটি StartBD অপারেটিং পোর্টফোলিওর অংশ, কিন্তু এখানে এখনও যাচাইকৃত পণ্য গন্তব্য প্রকাশ করেনি। পাবলিক উৎস-ভিত্তিক প্রিভিউ হলো স্থির পেজ ক্যাপচার; এগুলো StartBD মালিকানা, গ্রাহক আকর্ষণ, বুকিং প্রাপ্যতা, পণ্যের মান বা বাণিজ্যিক কর্মদক্ষতার স্বতন্ত্র প্রমাণ নয়। পোর্টফোলিও ইচ্ছাকৃতভাবে অযাচাইকৃত গ্রাহক, রাজস্ব, কমপ্লায়েন্স, রেটিং, রিভিউ বা পারফরম্যান্স দাবি এড়িয়ে চলে।")}</p>
      </section>

      <footer className="ecosystem-footer"><div><span className="ecosystem-brand__mark" aria-hidden="true"><i></i><i></i></span><span><b>StartBD {tx("Ecosystem", "ইকোসিস্টেম")}</b><small>{tx("Global AI + Bangladesh digital infrastructure", "বৈশ্বিক AI + বাংলাদেশ ডিজিটাল অবকাঠামো")}</small></span></div><Link href="/">{tx("Return to Bangladesh Tech & AI", "বাংলাদেশ Tech & AI-তে ফিরুন")} <ArrowUpRight size={15} /></Link></footer>
    </main>
  );
}
