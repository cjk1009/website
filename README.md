# QingKong Environmental Website

Static site for qingkongenv.com (GitHub Pages + Cloudflare CDN).

## Structure

- `*.html`, `products/`, `articles/` — site pages
- `assets/css/style.css` — **single source of truth for styles** (already inlined into every page)
- `assets/js/main.js` — site-wide interactions + visitor tracking beacon
- `tools/inline_css.py` — inlines/minifies `style.css` into all HTML pages (run after editing CSS)

## After editing style.css

```bash
python tools/inline_css.py
```

Then commit and push.

## Visitor analytics

Self-hosted on Cloudflare (Worker + D1, no third-party tracker): open
`https://track.qingkongenv.com/report`.
