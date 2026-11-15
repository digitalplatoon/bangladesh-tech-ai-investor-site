import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const ecosystemCss = readFileSync(new URL("../ecosystem.css", import.meta.url), "utf8");

describe("Ecosystem contrast safeguards", () => {
  it("keeps the complete visual stylesheet and dark fallback overlay", () => {
    expect(ecosystemCss.length).toBeGreaterThan(16000);
    expect(ecosystemCss).toContain(".portfolio-card__visual-fallback:after");
    expect(ecosystemCss).toContain("background:linear-gradient(180deg,transparent,#0a192f 90%)");
  });

  it("uses AA-safe darkened light-surface metadata colors", () => {
    expect(ecosystemCss).toContain(".portfolio-card__footer>span{color:#526273");
    expect(ecosystemCss).toContain(".portfolio-card__footer b{color:#526273");
    expect(ecosystemCss).toContain(".portfolio-card__visual-label{min-height:14px;margin:8px 0 0;color:#526273");
    expect(ecosystemCss).toContain(".featured-project__top>span{color:#8c4f0f");
  });
});
