import { describe, expect, it } from "vitest";
import { nextLanguage, resolveLanguage } from "./site-language";

describe("site language utilities", () => {
  it("resolves a persisted Bangla preference and defaults safely to English", () => {
    expect(resolveLanguage("bn")).toBe("bn");
    expect(resolveLanguage("en")).toBe("en");
    expect(resolveLanguage(null)).toBe("en");
  });

  it("toggles predictably between English and Bangla", () => {
    expect(nextLanguage("en")).toBe("bn");
    expect(nextLanguage("bn")).toBe("en");
  });
});
