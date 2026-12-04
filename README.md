# GNG 2027 — partnership website

Graffiti na Gradele 2027 (Bol, Brač, 21–25 July 2027). Static Astro site, EN at `/`, HR at `/hr/`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
npm run preview    # serve dist/
```

Live: https://2027.gng.hr (Vercel project `gng-2027`, deploys on every push to `main`;
https://gng-2027.vercel.app serves the same build). DNS: CNAME `2027` → Vercel at freedns.hr.

The site is private (shared with partners by link): every page sends `noindex`
as a meta tag and as an `X-Robots-Tag` header (`vercel.json`). `robots.txt`
deliberately allows crawling, so search engines can see that noindex and drop
the page. Link previews (Open Graph) still work when the link is shared.

Personalised links: `?za=<Brand>` (or `?brand=`) puts the brand into the hero,
partnership and contact titles, the mail subject and the tab title;
`?kat=<id>` preselects an idea category (pice, tech, moda, ljepota, financije,
hrana, putovanja, opce).

## Where things live

| What | Where |
|---|---|
| Copy (EN / HR) | `src/i18n/en.ts`, `src/i18n/hr.ts` |
| Contact, social links, aftermovie IDs | `src/config.ts` |
| Instagram post URLs | `src/data/instagram-posts.json` |
| Sections (one component each) | `src/components/*.astro` |
| Design tokens, type scale, buttons | `src/styles/global.css` |
| Motion (3 easings, reveals, signature moments) | `src/styles/motion.css` |
| Behaviour (reveals, video, picker `?kat=`, IG lazy embeds, aftermovie) | `src/scripts/main.ts` |
| Photos (WebP generated at build, max 1600 px) | `src/assets/photos/` |
| Section backgrounds (landscape + portrait) | `src/assets/bg/` |
| Logos, cloud mask, sparkle | `src/assets/brand/` |
| Images from the previous site (`akt-*`, `medij-*`, `izv-*`, `mural-*`, `merch-*`) | `src/assets/site/` — drop files in, they appear automatically |
| Hero video (muted, faststart) | `public/video/hero-muted.mp4` |

## Design system rules (from the brief)

- Archivo variable, display at `font-stretch: 125%`, 800, uppercase.
- Type scale is locked: 13 / 16 / 18 / 22 / 32 / 40 px + H1/H2 clamps.
- `#FF0470` only for accent words in large headings; white text sits on `#D40062`.
- Adjacent sections never share a background.
- Every number comes from GNG's own 2026 data. Do not add figures without a source.
