export type SiteLanguage = "en" | "bn";

export const LANGUAGE_STORAGE_KEY = "bd-tech-ai-language";

export function resolveLanguage(value: string | null): SiteLanguage {
  return value === "bn" ? "bn" : "en";
}

export function nextLanguage(current: SiteLanguage): SiteLanguage {
  return current === "en" ? "bn" : "en";
}
