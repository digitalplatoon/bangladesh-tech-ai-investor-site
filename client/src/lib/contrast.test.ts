import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const ecosystemCss = readFileSync(new URL("../ecosystem.css", import.meta.url), "utf8");
const contrastCss = readFileSync(new URL("../high-contrast.css", import.meta.url), "utf8");
const contrastContext = readFileSync(new URL("../contexts/ContrastContext.tsx", import.meta.url), "utf8");
const homeSource = readFileSync(new URL("../pages/Home.tsx", import.meta.url), "utf8");
const ecosystemSource = readFileSync(new URL("../pages/Ecosystem.tsx", import.meta.url), "utf8");
const settingsSource = readFileSync(new URL("../components/AccessibilitySettings.tsx", import.meta.url), "utf8");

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

describe("High-contrast display preference", () => {
  it("persists the preference and exposes a pressed accessible toggle", () => {
    expect(contrastContext).toContain('const STORAGE_KEY = "bangladesh-tech-ai-high-contrast"');
    expect(contrastContext).toContain('const PREFERS_CONTRAST_QUERY = "(prefers-contrast: more)"');
    expect(contrastContext).toContain("window.matchMedia(query).matches");
    expect(contrastContext).toContain("readSystemPreference(PREFERS_CONTRAST_QUERY)");
    expect(contrastContext).toContain('document.documentElement.classList.toggle("high-contrast", highContrast)');
    expect(contrastContext).toContain('window.localStorage.setItem(STORAGE_KEY, highContrast ? "on" : "off")');
    expect(contrastContext).toContain("aria-pressed={highContrast}");
    expect(homeSource).toContain("<AccessibilitySettings/>");
    expect(ecosystemSource).toContain("<AccessibilitySettings/>");
  });

  it("follows live OS contrast changes only until the user makes an explicit choice", () => {
    expect(contrastContext).toContain("if (hasExplicitPreference || typeof window === \"undefined\" || typeof window.matchMedia !== \"function\") return;");
    expect(contrastContext).toContain('mediaQuery.addEventListener?.("change", handleChange)');
    expect(contrastContext).toContain("setHasExplicitPreference(true)");
    expect(contrastContext).toContain("if (!hasExplicitPreference) return;");
  });

  it("defines a distinct high-contrast palette and active control state", () => {
    expect(contrastCss).toContain("html.high-contrast");
    expect(contrastCss).toContain(".contrast-toggle[aria-pressed=\"true\"]");
    expect(contrastCss).toContain("--line: #5f6b75");
    expect(contrastCss).toContain("background: #000 !important; color: #fff !important");
  });

  it("offers an accessible reset action that returns to the OS default", () => {
    expect(settingsSource).toContain("<details className=\"accessibility-settings\">");
    expect(settingsSource).toContain("Reset accessibility preferences to system defaults");
    expect(settingsSource).toContain("resetAccessibilityPreferences");
    expect(contrastContext).toContain("window.localStorage.removeItem(STORAGE_KEY)");
    expect(contrastContext).toContain("setHasExplicitPreference(false)");
    expect(contrastContext).toContain("setHighContrast(readSystemPreference(PREFERS_CONTRAST_QUERY))");
    expect(contrastCss).toContain(".accessibility-settings__reset");
  });

  it("provides temporary reset confirmation and readability controls", () => {
    expect(settingsSource).toContain("role=\"status\"");
    expect(settingsSource).toContain("Accessibility preferences reset to system defaults.");
    expect(settingsSource).toContain("aria-pressed={largeText}");
    expect(settingsSource).toContain("aria-pressed={reduceMotion}");
    expect(contrastContext).toContain('const TEXT_SIZE_STORAGE_KEY = "bangladesh-tech-ai-large-text"');
    expect(contrastContext).toContain('const MOTION_STORAGE_KEY = "bangladesh-tech-ai-reduce-motion"');
    expect(contrastContext).toContain('document.documentElement.classList.toggle("text-size-large", largeText)');
    expect(contrastContext).toContain('document.documentElement.classList.toggle("reduce-motion", reduceMotion)');
    expect(contrastCss).toContain("html.text-size-large");
    expect(contrastCss).toContain("html.reduce-motion *");
  });

  it("provides brief saved feedback and explanatory tooltips for every setting", () => {
    expect(settingsSource).toContain("Preferences saved.");
    expect(settingsSource).toContain("setSavedMessage(true)");
    expect(settingsSource).toContain("window.setTimeout(() => setSavedMessage(false), 2200)");
    expect(settingsSource).toContain("largeText ? (isBangla ? \"বড়\" : \"Large\") : (isBangla ? \"ডিফল্ট\" : \"Default\")");
    expect(settingsSource).toContain("<Tooltip>");
    expect(settingsSource).toContain("Increase contrast for text and interface elements");
    expect(settingsSource).toContain("Increase the site font size for easier reading");
    expect(settingsSource).toContain("Minimize animations and interface transitions");
    expect(settingsSource).toContain("Return all accessibility choices to system or site defaults");
    expect(contrastContext).toContain("onChanged?: () => void");
    expect(contrastContext).toContain("onChanged?.()");
  });
});
