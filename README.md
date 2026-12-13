# Memphis Best Soul Food — website

- **Live:** https://saiharshilk.github.io/memphis-best-soul-food/
- **Repo:** https://github.com/saiharshilk/memphis-best-soul-food

A single-page site for Memphis Best Soul Food, a soul food restaurant at 1499 S Third St, Memphis, TN 38106.
Built with Vite, React, TypeScript, Tailwind CSS, Three.js (react-three-fiber) and Framer Motion.
Design notes are in [DESIGN.md](DESIGN.md).

> **Status: concept preview.** Until the owner approves it, the site carries a `noindex` tag and a
> "Concept site — not yet affiliated with or approved by Memphis Best Soul Food" footer line.

## Lighthouse (mobile, live URL)

Measured Dec 13, 2026 with Lighthouse 13.8 (mobile emulation), two runs on the live URL:

| Category | Score |
|---|---|
| Performance | 98–99 (LCP 1.7 s, TBT 20–80 ms, CLS 0.03) |
| Accessibility | 100 |
| Best practices | 100 |
| SEO | 63 live (lowered only by the intentional `noindex`); **100** with `isApprovedByOwner: true` (local build) |

The 3D scenes load after the visitor first scrolls, taps or moves the pointer; until then (and
without WebGL, or with reduced motion) the pre-rendered posters and a 2D SVG plate builder are shown.

## What we found at memphisbestsoulfood.com

Google lists `http://memphisbestsoulfood.com/` as the menu link. Checked once on Dec 13, 2026:
the domain does **not resolve** (no DNS records), so the site is unreachable. As a result
`menuLinkLive` and `menuLinkConfirmed` are `false`, the "See our menu" link is hidden, the mobile bar
shows **Call · Directions · Favorites** (Favorites jumps to the on-page list), and JSON-LD has no `menu`.
Nothing was copied from that domain.

## Develop

```bash
npm install
npm run dev
```

`npm run build && npm run preview` serves the production build at `http://localhost:4173/memphis-best-soul-food/`.

## Deploy

Push to `main`. `.github/workflows/deploy.yml` builds and publishes to GitHub Pages automatically.

## Editing content

Every fact lives in **`src/content/business.ts`**. Nothing else needs to change.

| To do | Edit in business.ts |
|---|---|
| Owner approves the site | `isApprovedByOwner: true` (removes `noindex` and the concept line) |
| Menu link is live and theirs | set `menuUrl`, then `menuLinkConfirmed: true` |
| Show "Black-owned" badge | `blackOwnedDisplayConfirmed: true` |
| Hours | fill every day in `hours` as `{ open: '11:00', close: '18:00' }`; list fully closed days in `closedDays`. When all seven days are accounted for, the open/closed badge (America/Chicago), hours table and JSON-LD `openingHoursSpecification` turn on by themselves. |
| Daily specials | `specials: { fri: ['Fried catfish', 'Mac and cheese'] }` — the "Today's specials" board appears automatically and shows today's list |
| Neighborhood wording | `neighborhood: { value: '…', confirmed: true }` |
| Socials | `socials: [{ label: 'Facebook', url: '…' }]` |
| Prices | not built in yet on purpose — add once the owner provides a current menu |

### Owner photos
Put files (WebP or JPG, ~1600px wide) in `public/photos/`, list them in `photos` in business.ts
with real alt text, and they can replace the 3D posters. Only use photos the owner has given permission for.

### Re-render the 3D posters
```bash
npm run build && npx vite preview --port 4173 &
npm run posters && npm run build
```

### Custom domain later
1. Add `public/CNAME` containing the domain (e.g. `memphisbestsoulfood.com`).
2. At the DNS host: `A` records for the apex to 185.199.108.153, .109.153, .110.153, .111.153 and/or a
   `CNAME` for `www` to `saiharshilk.github.io`.
3. In repo Settings → Pages set the custom domain and enable HTTPS.
4. Change `base` in `vite.config.ts` to `'/'` and `siteUrl` in business.ts.

If the owner controls `memphisbestsoulfood.com` (currently not resolving), it could point here so
Google's existing menu link starts working.

## Questions to ask the owner
1. What are your full weekly hours? (Google only shows Sunday closing at 6 PM.)
2. Can you share your current menu and prices?
3. Do you run daily specials? Which ones on which weekday?
4. Is memphisbestsoulfood.com yours? It doesn't load right now — what should be on it?
5. Google shows the business "Identifies as Black-owned." Would you like that shown on the site?
6. How would you like the neighborhood described (e.g. "South Memphis")?
7. Do you have Facebook, Instagram or other pages to link?
8. May we use your photos of the food and the room?
9. Is there a story you'd like told, in your own words?
10. Your Google Business Profile appears unclaimed. Would you like to claim it so hours, specials and the website link show up on Google?

## License
Code: MIT (see [LICENSE](LICENSE)). The business name, its information and any owner photos belong to
Memphis Best Soul Food and are not covered by the license. Fonts and credits: [CREDITS.md](CREDITS.md).
