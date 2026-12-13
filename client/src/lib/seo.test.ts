import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const homeSource = readFileSync(new URL("../pages/Home.tsx", import.meta.url), "utf8");
const ecosystemSource = readFileSync(new URL("../pages/Ecosystem.tsx", import.meta.url), "utf8");
const viteSource = readFileSync(new URL("../../../server/_core/vite.ts", import.meta.url), "utf8");
const prefetchSource = readFileSync(new URL("../ssr/prefetch.ts", import.meta.url), "utf8");

describe("homepage SEO safeguards", () => {
  it("publishes six focused crawler-visible keywords", () => {
    const match = viteSource.match(/const fallbackKeywords = \[([^\]]+)\]/);
    expect(match?.[1]?.split(",").filter(Boolean)).toHaveLength(6);
    expect(viteSource).toContain('<meta name="keywords" content="${escapeHtml(keywords)}" />');
  });

  it("publishes route-specific social previews and crawl directives", () => {
    expect(prefetchSource).toContain("keywords: siteKeywords");
    expect(prefetchSource).toContain('keywords: ["StartBD Ecosystem", "Bangladesh digital infrastructure", "global AI portfolio", "Bangladesh startups", "AI ventures", "venture portfolio"]');
    expect(prefetchSource).toContain('const siteImagePath = "/manus-storage/bangladesh-map-3d_3c60f287.png"');
    expect(prefetchSource).toContain("imagePath: siteImagePath");
    expect(prefetchSource).toContain('imagePath: "/manus-storage/bangladesh-regional-infrastructure-map_672bfb6e.png"');
    expect(viteSource).toContain('<meta property="og:image" content="${escapeHtml(image)}" />');
    expect(viteSource).toContain('<meta name="twitter:image" content="${escapeHtml(image)}" />');
    expect(viteSource).toContain('<meta name="robots" content="${head.noindex || head.notFound ? "noindex, follow" : "index, follow"}" />');
  });

  it("gives every homepage image an alt attribute", () => {
    expect(homeSource.match(/<img\b/g)).toHaveLength(homeSource.match(/\balt=/g)?.length ?? 0);
    expect(homeSource).not.toContain('<img src={assets.logo} alt=""');
  });

  it("uses the source-based 3D Bangladesh map as the hero visual", () => {
    expect(homeSource).toContain('hero: "/manus-storage/bangladesh-map-3d_3c60f287.png"');
    expect(homeSource).toContain("3D relief map of Bangladesh with connected AI data nodes");
  });

  it("keeps map motion and attribution visible in the source-controlled UI", () => {
    expect(homeSource).toContain('className="hero-network"');
    expect(homeSource).toContain("Natural Earth 10m Admin 0 Countries");
    expect(ecosystemSource).toContain('/manus-storage/bangladesh-regional-infrastructure-map_672bfb6e.png');
    expect(ecosystemSource).toContain("Illustrative strategic lens");
  });

  it("provides accessible interactive context for all regional map nodes", () => {
    expect(ecosystemSource.match(/className=\{`regional-map-node/g)).toHaveLength(1);
    for (const node of ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"]) expect(ecosystemSource).toContain(`name: "${node}"`);
    expect(ecosystemSource).toContain("aria-pressed={selectedRegionalNode === node.id}");
    expect(ecosystemSource).toContain("Hover or focus a node for context.");
  });

  it("provides a touch-friendly reset and selected connector emphasis", () => {
    expect(ecosystemSource).toContain('className="regional-map-reset"');
    expect(ecosystemSource).toContain("Reset map selection");
    expect(ecosystemSource).toContain("setSelectedRegionalNode(null)");
    expect(ecosystemSource).toContain("className={`regional-map-connector");
    expect(ecosystemSource).toContain("is-emphasized");
  });

  it("exposes filter state and map selection changes semantically", () => {
    expect(ecosystemSource).toContain('role="group" aria-label={tx("Filter ventures by market scope"');
    expect(ecosystemSource).toContain("aria-pressed={filter === item.value}");
    expect(ecosystemSource).toContain('className="regional-map-status"');
    expect(ecosystemSource).toContain("No regional node selected.");
  });

  it("provides a live summary panel for the selected regional node", () => {
    expect(ecosystemSource).toContain("regional-map-summary");
    expect(ecosystemSource).toContain('aria-labelledby="regional-map-summary-heading" aria-live="polite"');
    expect(ecosystemSource).toContain("Selected node brief");
    expect(ecosystemSource).toContain("Choose a regional node");
    expect(ecosystemSource).toContain("Illustrative lens");
  });

  it("supports keyboard navigation and clear external-link announcements", () => {
    expect(ecosystemSource).toContain('className="ecosystem-skip-link" href="#catalogue-heading"');
    expect(ecosystemSource).toContain("opens in a new tab");
    expect(ecosystemSource).toContain('aria-labelledby="disclosure-heading"');
    expect(ecosystemSource).toContain('id="disclosure-heading"');
    expect(ecosystemSource).toContain('role="status" aria-live="polite"');
    expect(ecosystemSource).toContain('role="alert"');
  });

  it("keeps Ecosystem images and new-tab links accessible", () => {
    expect(ecosystemSource.match(/<img\b/g)).toHaveLength(ecosystemSource.match(/\balt=/g)?.length ?? 0);
    expect(ecosystemSource).toContain('target="_blank" rel="noreferrer" aria-label={tx(');
  });
});
