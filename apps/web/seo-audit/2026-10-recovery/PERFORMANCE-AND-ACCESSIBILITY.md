# Performance and accessibility

## Field data (real users): Search Console Core Web Vitals, 11 Oct 2026
- Mobile: **4 good URLs, 0 need improvement, 0 poor.**
- Desktop: not enough usage data.

## Lab / static measurements (test conditions: curl from macOS over home broadband, and the static build)
- Homepage: TTFB 0.71 s, 19.9 KB gzip transfer (113 KB uncompressed HTML). gzip enabled.
- `cache-control: public, max-age=0, must-revalidate` on HTML (fine for HTML). Hashed `_astro/` assets are served by Cloudflare's asset cache.
- Images: all `<img>` have `width`/`height` and `alt` (0 failures across 1,228 pages). AVIF/WebP sources are used in the hero. The hero video is 868 KB.
- Third-party scripts on every page: Google Fonts (render-blocking CSS), gtag (GA4 `G-367QQMKX05`), Microsoft Clarity, AdSense. All load before consent (see the 30 Sep report).
- Lighthouse was not run; there's no browser lab run in this pass.

## Recommendations (not implemented; they need product decisions)
1. Self-host the two Google Fonts (removes a render-blocking third-party request; also a privacy item).
2. Remove AdSense from the marketing site (performance plus content-quality perception).
3. Gate Clarity, GA and AdSense behind consent.

## Accessibility
Static checks pass: one H1 per page, alt attributes present, no images without dimensions, breadcrumb `nav` has `aria-label`, menu buttons set `aria-expanded`. A manual keyboard/contrast pass was not run in this session. The 30 Sep app report covers responsive checks for the app, not the marketing site.
