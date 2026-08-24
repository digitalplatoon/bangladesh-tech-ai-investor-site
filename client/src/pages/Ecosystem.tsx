import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, CircleDotDashed, Globe2, Layers3, MapPin, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { portfolioMatchesMarketScope, portfolioStatusLabels, type PortfolioFilter, type PortfolioStatus } from "@/lib/portfolioPresentation";

const filters: Array<{ value: PortfolioFilter; label: string }> = [
  { value: "all", label: "All ventures" },
  { value: "global", label: "Global AI" },
  { value: "bangladesh", label: "Bangladesh infrastructure" },
];

function StatusBadge({ status }: { status: PortfolioStatus }) {
  return <span className={`portfolio-status status-${status}`}><CircleDotDashed size={13} />{portfolioStatusLabels[status]}</span>;
}

export default function Ecosystem() {
  const [filter, setFilter] = useState<PortfolioFilter>("all");
  const portfolioQuery = trpc.portfolio.list.useQuery();
  const projects = portfolioQuery.data ?? [];

  useEffect(() => {
    const description = document.querySelector('meta[name="description"]');
    const originalTitle = document.title;
    const originalDescription = description?.getAttribute("content") ?? "";
    document.title = "StartBD Ecosystem — Global AI & Bangladesh Digital Infrastructure";
    description?.setAttribute("content", "StartBD Ecosystem: selected global AI products and Bangladesh digital-infrastructure ventures from the operator behind Bangladesh Tech & AI.");
    return () => {
      document.title = originalTitle;
      description?.setAttribute("content", originalDescription);
    };
  }, []);

  const filteredProjects = useMemo(
    () => projects.filter((project) => portfolioMatchesMarketScope(project.marketScope, filter)),
    [filter, projects],
  );
  const featuredProjects = useMemo(() => projects.filter((project) => project.featured).slice(0, 3), [projects]);
  const liveCount = projects.filter((project) => project.status === "live").length;
  const categoryCount = new Set(projects.map((project) => project.category)).size;

  return (
    <main className="ecosystem-page" id="top">
      <header className="ecosystem-header">
        <Link href="/" className="ecosystem-brand"><span className="ecosystem-brand__mark" aria-hidden="true"><i></i><i></i></span><span><b>StartBD</b> Ecosystem<small>OPERATING PORTFOLIO</small></span></Link>
        <Link href="/" className="ecosystem-back"><ArrowLeft size={15} /> Bangladesh Tech &amp; AI brief</Link>
      </header>

      <section className="ecosystem-hero">
        <div className="ecosystem-hero__copy">
          <p className="ecosystem-kicker"><span></span>Curated operating portfolio / August 2026</p>
          <h1>Build local intelligence.<br /><em>Earn global relevance.</em></h1>
          <p className="ecosystem-hero__summary">StartBD connects global AI product experiments with Bangladesh digital-infrastructure ventures. Each entry is labelled by operating status so partners can distinguish a live product from a platform under construction.</p>
        </div>
        <div className="ecosystem-hero__panel" aria-label="Portfolio overview">
          <div className="ecosystem-panel__header"><span>01 / PORTFOLIO SIGNALS</span><Sparkles size={16} /></div>
          <div className="ecosystem-stat-grid">
            <article><strong>{projects.length || "–"}</strong><span>Selected ventures</span></article>
            <article><strong>{liveCount || "–"}</strong><span>Live products</span></article>
            <article><strong>{categoryCount || "–"}</strong><span>Portfolio categories</span></article>
          </div>
          <p><i></i>Live links are shown only for destinations validated as publicly available. Building ventures remain visible without a public product link.</p>
        </div>
      </section>

      <section className="ecosystem-featured" aria-labelledby="featured-heading">
        <div className="ecosystem-section-heading"><div><p className="ecosystem-kicker"><span></span>Featured operator assets</p><h2 id="featured-heading">Three ventures that frame the portfolio.</h2></div><p>Selected for their role in the global-AI and Bangladesh-infrastructure tracks—not as comparable performance claims.</p></div>
        {portfolioQuery.isLoading && <div className="portfolio-loading">Loading the curated venture catalogue…</div>}
        {portfolioQuery.isError && <div className="portfolio-loading portfolio-loading--error">The catalogue is temporarily unavailable. Please return to the investor brief while this record is restored.</div>}
        {!portfolioQuery.isLoading && !portfolioQuery.isError && <div className="featured-project-grid">
          {featuredProjects.map((project, index) => <article className={`featured-project featured-project--${index + 1}`} key={project.id}>
            <div className="featured-project__top"><span>{String(index + 1).padStart(2, "0")}</span><StatusBadge status={project.status} /></div>
            <div><p className="featured-project__category">{project.category} / {project.marketScope}</p><h3>{project.name}</h3><p>{project.shortDescription}</p></div>
            {project.status === "live" && project.canonicalUrl ? <a href={project.canonicalUrl} target="_blank" rel="noreferrer">Visit product <ArrowUpRight size={15} /></a> : <span className="featured-project__building">Portfolio record active <CircleDotDashed size={15} /></span>}
          </article>)}
        </div>}
      </section>

      <section className="ecosystem-catalogue" aria-labelledby="catalogue-heading">
        <div className="ecosystem-section-heading ecosystem-section-heading--catalogue"><div><p className="ecosystem-kicker"><span></span>All selected ventures</p><h2 id="catalogue-heading">A portfolio designed to keep context visible.</h2></div><div className="portfolio-filter" aria-label="Filter ventures by market scope">{filters.map((item) => <button type="button" key={item.value} className={filter === item.value ? "selected" : ""} onClick={() => setFilter(item.value)}>{item.label}</button>)}</div></div>
        {!portfolioQuery.isLoading && !portfolioQuery.isError && <div className="portfolio-grid">
          {filteredProjects.map((project) => <article className="portfolio-card" key={project.id}>
            <div className="portfolio-card__rule" aria-hidden="true"><i></i><i></i><i></i></div>
            <div className="portfolio-card__top"><StatusBadge status={project.status} /><span>{project.marketScope === "Global" ? <Globe2 size={15} /> : <MapPin size={15} />}{project.marketScope}</span></div>
            <p className="portfolio-card__category">{project.category}</p>
            <h3>{project.name}</h3>
            <p className="portfolio-card__description">{project.shortDescription}</p>
            {project.proofText && <p className="portfolio-card__proof"><Layers3 size={14} />{project.proofText}</p>}
            <div className="portfolio-card__footer">{project.status === "live" && project.canonicalUrl ? <a href={project.canonicalUrl} target="_blank" rel="noreferrer">Open product <ArrowUpRight size={15} /></a> : <span>External link pending verification</span>}<b>#{String(project.sortOrder).padStart(2, "0")}</b></div>
          </article>)}
        </div>}
      </section>

      <section className="ecosystem-disclosure">
        <div><p className="ecosystem-kicker"><span></span>Portfolio disclosure</p><h2>Operational status is a diligence signal.</h2></div>
        <p>“Live” means that the catalogue contains a publicly available product destination reviewed for this release. “Building” means the venture is part of the StartBD operating portfolio but does not yet publish a validated product destination here. The portfolio intentionally avoids unverified customer, revenue, compliance, rating, review, or performance claims.</p>
      </section>

      <footer className="ecosystem-footer"><div><span className="ecosystem-brand__mark" aria-hidden="true"><i></i><i></i></span><span><b>StartBD Ecosystem</b><small>Global AI + Bangladesh digital infrastructure</small></span></div><Link href="/">Return to Bangladesh Tech &amp; AI <ArrowUpRight size={15} /></Link></footer>
    </main>
  );
}
