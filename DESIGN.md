# DESIGN — "Sunday Supper on South Third"

Written before any code. The site follows this document; if they disagree, fix the site.

## Concept
A soul food kitchen on South Third Street on a Sunday afternoon: cast iron on the stove, a steam
table full of greens and yams, a hand-lettered specials board, church fans waving, a patchwork
quilt on the back of a chair, soul music on the radio. Warm, generous, proud, dignified.
Never caricature. Illustrations are limited to food, objects, patterns and type.

The page is honest first: every fact comes from `src/content/business.ts`. Anything unknown
(hours, prices, specials, photos) is hidden or replaced by "Call (901) 946-4303".

## Page order (one idea per screen)
1. **Nav** — round record-label logo, anchors Menu · About · Visit · Reviews. Mobile: sticky
   bottom bar Call · Directions (· Menu only when a live menu link exists).
2. **Hero** — full-bleed 3D "Sunday kitchen" behind stacked wood-type showbill:
   MEMPHIS BEST / SOUL FOOD. Line "Soul food on South Third Street", sub-line
   "Dine-in · Takeout · Delivery · $10–20". CTAs Get Directions / Call. Rating badge.
3. **From the steam table** — plate builder. Left: 45 record switcher (Side A Meats, Side B
   Sides, Bonus track Desserts) and the dish list. Right: a speckled enamel plate in 3D that fills
   with taps. "Call in your order" under it.
4. **Today's specials** — marker-on-cardboard board, rendered only when specials exist.
5. **About** — dark cast-iron section, short honest copy, sweet-tea jar icon.
6. **Reviews** — three original church hand-fans carrying the real excerpts; third fan is a
   handwritten order slip.
7. **Visit** — map embed, address + copy, Plus Code, hours (TODO-aware), service chips.
8. **Footer** — exact NAP, "Info from our Google listing", concept line, quilt border.

## Motifs (and where they live)
| Motif | Use |
|---|---|
| Wood-type showbill, split-fountain gradient, rough ink | Hero h1, section headers |
| Church hand-fans | Review cards only |
| Patchwork quilt (log cabin, half-square triangles; original) | Dividers, footer border, card grounds at ~8% contrast |
| Cast iron / gingham / speckleware | Buttons, plate, chips |
| 45 rpm record ("Memphis Best Soul Food · Side A: Meats · Side B: Sides") | Menu switcher |
| Marker on cardboard | Specials board only |
| Mason jar of sweet tea | Small icon in About / Visit |

Avoid: minstrel or caricature imagery, dialect copy, real label logos, landmarks, Elvis,
identifiable people.

## Colour tokens (`src/theme/tokens.css`)
| Token | Hex | Role |
|---|---|---|
| `--cream` | #F8F1E4 | page ground |
| `--cast-iron` | #1F1B18 | text, dark sections |
| `--collard` | #2F5D3A | primary buttons, accents |
| `--yam` | #D9642B | secondary buttons (dark text), showbill |
| `--cornbread` | #E8B84A | showbill, highlights on dark |
| `--cobbler` | #B5563A | patterns |
| `--river` | #2B4C6F | links, patterns |
| `--gingham-red` | #B8282E | accents only |

Body text is `--cast-iron` on `--cream` (≈15:1). Muted text `#5A4E44` (≈7:1). Yam is never used
for body text on cream; yam buttons carry cast-iron lettering.

## Type
- Display: **Alfa Slab One** — h1 clamp(3rem, 11vw, 9.5rem), h2 clamp(2.25rem, 6vw, 4.5rem),
  uppercase, tight leading (0.88), SVG-noise mask for letterpress grain, 2px offset misregistration
  shadow in `--yam`/`--river`.
- Editorial serif: **Fraunces** — subheads 1.5–2rem, dish names 1.25rem.
- Marker: **Permanent Marker** — specials board only.
- Script: **Yellowtail** — at most three tiny flourishes on the page.
- Body: **Source Sans 3** 1.0625rem / 1.6.

## Motion (Framer Motion + CSS)
- Load: hero lines stamp in one at a time (scale 1.06→1, 90ms stagger, < 600ms).
- Record drops onto the turntable and spins (33⅓ feel, ambient loop).
- Scroll: sections rise 24px with fade once; quilt dividers stitch in (stroke-dashoffset); steam
  rises in the hero scene.
- Hover: fans rock ±3°, dish cards lift 3px, buttons press like a stamp (translateY 2px,
  shadow collapses).
- `prefers-reduced-motion`: everything static, record stops, canvases render one frame.

## 3D plan
All procedural (lathe / extrude / instanced meshes), no external models.

**Hero "Sunday kitchen"** (lazy Canvas, poster WebP shown first):
- Steam table: stainless frame, 4 instanced hotel pans — collard greens (instanced leaves),
  candied yams (chunks, glossy clearcoat "syrup"), black-eyed peas (instanced spheres), cabbage
  (pale leaves). Steam: billboard sprites with soft shader, rising loop.
- Front-left cast-iron skillet (lathe) with cornbread wedges (noise-tinted gold).
- Front-right glass banana pudding dish (transmission on desktop, plain transparent on mobile)
  with visible layers, and a mason jar of sweet tea with ice cubes and a lemon wedge.
- Back wall: warm plaster, a blurred specials board, small radio, chair with a quilt
  (plane with wave vertex shader, quilt texture drawn to canvas).
- Light: warm key #FFC98A from the window side, soft fill, `Environment` preset-free
  (Lightformers), ACES tone mapping, gentle Bloom.
- Interaction: pointer parallax; device tilt on mobile behind an explicit button (iOS asks
  permission); hovering a pan shows its name.

**Plate builder**: one speckled enamel plate (cream with dark speckles, cobalt rim), three
compartments implied by layout: meat slot + up to three side slots. Items drop in with a spring.
"Clear plate" resets. Text summary in an `aria-live` region. Fallback: 2D SVG plate.

**Menu switcher**: 3D 45 record on a turntable; changing track rotates the record and moves the
tonearm. Fallback: SVG record.

**Budgets**: DPR ≤ 1.75, < 70k triangles, `frameloop="demand"` when idle/offscreen,
IntersectionObserver pauses canvases, everything instanced where repeated.
