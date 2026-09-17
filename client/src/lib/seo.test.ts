import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const homeSource = readFileSync(new URL("../pages/Home.tsx", import.meta.url), "utf8");
const viteSource = readFileSync(new URL("../../../server/_core/vite.ts", import.meta.url), "utf8");

describe("homepage SEO safeguards", () => {
  it("publishes six focused crawler-visible keywords", () => {
    const match = viteSource.match(/const siteKeywords = \"([^\"]+)\"/);
    expect(match?.[1]?.split(", ").filter(Boolean)).toHaveLength(6);
    expect(viteSource).toContain('<meta name="keywords" content="${siteKeywords}" />');
  });

  it("gives every homepage image an alt attribute", () => {
    expect(homeSource.match(/<img\b/g)).toHaveLength(homeSource.match(/\balt=/g)?.length ?? 0);
    expect(homeSource).not.toContain('<img src={assets.logo} alt=""');
  });

  it("uses the source-based 3D Bangladesh map as the hero visual", () => {
    expect(homeSource).toContain('hero: "/manus-storage/bangladesh-map-3d_3c60f287.png"');
    expect(homeSource).toContain("3D relief map of Bangladesh with connected AI data nodes");
  });
});
