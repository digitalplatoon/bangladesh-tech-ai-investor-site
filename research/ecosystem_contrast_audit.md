# Ecosystem WCAG AA contrast audit

**Audit date:** 15 November 2026

The live `/ecosystem` page was audited at desktop and mobile-responsive breakpoints using rendered computed foreground/background colors, WCAG relative-luminance contrast calculations, keyboard focus inspection, and a source review of the page stylesheet. Normal text was evaluated against the 4.5:1 AA threshold; large text (18px regular or 14px bold) used the 3:1 threshold.

## Findings and fixes

The audit found several light-surface combinations below AA: muted portfolio footer text and item numbers, small operating metadata, warm featured-card item numbers, status colors on light cards, and the source-preview label. These were darkened to accessible slate/brown/green values while retaining the Delta Ledger palette. The visual-fallback cards also received a dark bottom overlay so their light labels remain readable over every portion of the diagonal gradient rather than only the darkest gradient stops.

The restored full Ecosystem stylesheet was retained from the last complete visual release, with the current summary-panel, skip-link, and accessibility additions preserved. The prior stylesheet had been reduced to a small fragment during earlier incremental edits, which caused the live page to render without its intended visual treatment; restoring it was necessary for a meaningful contrast audit.

## Verification

The post-fix rendered audit reported no ordinary-text or large-text failures after corrected surface colors. Gradient fallback text was separately checked against all three gradient stops and is protected by the dark bottom overlay. Keyboard focus remains visible, inline external links remain usable under the WCAG target-size inline-content exception, and the page continues to expose meaningful image alternatives and accessible names.
