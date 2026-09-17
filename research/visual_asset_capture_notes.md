# Visual Asset Capture Notes — StartBD Ecosystem

**Initial review date:** 18 September 2026  
**Use rule:** These are source-attributed public-page previews, not owner-authored marketing assets or evidence of ownership, traction, bookings, performance, compliance, or customer outcomes.

| Venture | Source page / local capture | Review finding | Publication treatment |
|---|---|---|---|
| Interior of AI | `https://interiorofai.com/` / `processed/interior-of-ai.webp` | Current landing-page capture presents the product identity and navigation. | Retain as a source-attributed preview. No visible marketing metrics are reused as portfolio claims. |
| AgentsAI.tools | `https://agentsai.tools/` / no publishable capture | Direct HTTPS rendering failed with `ERR_CONNECTION_CLOSED` during this release. | Do not display the browser-error image. Use the designed **Visual forthcoming** fallback and retain the building status. |
| CopyAI.tools | `https://copyai.tools/` / `processed/copyai-tools.webp` | Current landing-page capture presents the copywriting-tool discovery interface. | Retain as a source-attributed preview. The screenshot is not a basis to publish visible count, pricing, rating, creator, or productivity claims. |
| MedicalAI.tools | `https://medicalai.tools/` / `processed/medicalai-tools.webp` | Current landing-page capture presents a healthcare-related AI tool directory. | Retain as a source-attributed preview. Do not repeat the page's clinical, regulatory, safety, compliance, or self-reported organization claims. |
| SEO Copilot Pro | `https://seocopilot.pro/` / `processed/seo-copilot-pro.webp` | Current landing-page capture presents an SEO audit and management platform. | Retain as a source-attributed preview. Do not repeat the visible self-reported usage, uptime, scan-time, customer, or improvement figures. |
| BanglaAgent | `https://www.banglaagent.com/` / `processed/bangla-agent.webp` | Readable Bengali-language public guide page headed “Bangla Agent,” with guide and business-example links. It is sparse but accurately communicates the observed Bangla AI guide positioning. | Retain as a source-attributed preview after a consistent crop/resize. Do not infer StartBD ownership from it. |
| VisitBD | `https://visitbd.org/` / `processed/visitbd.webp` | Readable public VisitBD landing page with destination, tours, hotels, travel-discovery navigation, and “Discover Bangladesh” hero. | Retain as a source-attributed preview after a consistent crop/resize. Do not repeat visible prices, ratings, testimonials, or bookings claims. |
| Sylheti.com | `https://sylheti.com/` / excluded `sylheti_2026-09-17_07-37-05_1671.webp` | The domain is a bare title/no usable product content. | Explicitly excluded. Use the designed **Visual forthcoming** fallback rather than a parked-domain visual. |

## Processing and retention

Seven reviewed source-page previews were resized to **1200 × 900 WebP** with a centred 4:3 crop for consistent portfolio-card framing. Originals and processed copies are retained outside the source repository at `/home/ubuntu/webdev-static-assets/startbd-portfolio/`; only the resulting platform storage URLs are stored in the project database. The browser-error capture for AgentsAI.tools and the bare-domain capture for Sylheti.com are intentionally not uploaded or referenced.

## Release QA

The public `/ecosystem` route was reviewed at **1440 × 1000** and **390 × 844** viewports on 18 September 2026. Six source-attributed previews render within responsive 4:3 card frames; the two unavailable visuals render the designed `Visual forthcoming` state without a broken-image control. Server-rendered HTML includes the BanglaAgent and VisitBD source-page URLs, six storage-backed preview references, and two visual-forthcoming fallbacks.

## Homepage hero replacement

The homepage hero now uses `/manus-storage/bangladesh-map-3d_3c60f287.png`, a deterministic 3D relief rendering built from the Bangladesh country feature in [Natural Earth 10m Admin 0 countries](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/). The source distribution is [CC0-licensed GeoJSON](https://github.com/martynafford/natural-earth-geojson), and the page uses descriptive bilingual alt text. The map is a visual asset, not a claim about current administrative or disputed boundaries; Natural Earth’s de facto-boundary disclaimer remains applicable.

The hero’s existing three topic markers are now joined by subtle, reduced-motion-safe SVG flow lines. The lines communicate the site’s conceptual data-flow narrative only; they do not represent verified network routes, physical links, or commercial coverage. A concise bilingual Natural Earth / CC0 disclosure now appears in the homepage Sources section.

## Ecosystem regional-infrastructure map

The `/ecosystem` route now uses `/manus-storage/bangladesh-regional-infrastructure-map_672bfb6e.png`, another deterministic rendering from the same Natural Earth CC0 Bangladesh boundary. It depicts Dhaka, Chattogram, Sylhet, Rajshahi, and Khulna as an **illustrative strategic working lens**. The adjoining bilingual copy, legend, figure caption, and alt text expressly state that it is not a facility census, operating footprint, or ownership claim.
