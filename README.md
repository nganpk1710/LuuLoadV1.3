# Lưu Load — V1.3 demo

Landing page demo built from the Figma frame **LuuLoad V1.3** (`ALL-IN`, node `2779:786`).
Static site: Vite + vanilla JS, GSAP/ScrollTrigger, Lenis, Matter.js.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
```

Pushing to `main` deploys `dist/` to GitHub Pages (`.github/workflows/deploy.yml`).

## Layout

`1rem = 100 design px` (`html { font-size: 100vw / 19.2 }`), so the 1920 frame scales to any width.
Elements read Figma coordinates directly from CSS vars: `style="--x:347;--y:27;--fs:240;--lh:229.129"`.
`.t` reproduces Figma's *text-box-trim cap/alphabetic* (element top = cap top) using font metrics.

## Motion map

| Section | Effect | File |
|---|---|---|
| Header menu | Vertical roll text (stagger 18 ms) | `modules/ui.js`, `style.css .roll` |
| CTA pills | Roll pill (slush.app), light / dark | `modules/ui.js`, `style.css .pill` |
| Hero | Slot-machine **Text morph**: CREAT → DREAM → GREAT → BREAK, 2–3 random letters before landing, hold 1.8 s | `modules/hero.js` |
| Break | Lines reveal → pin → stickers fly in from the right one by one and slap down (squash + elastic) | `modules/break.js` |
| Projects | Pin; active name swaps the card with a direction-aware clip-path **Reveal** | `modules/projects.js` |
| Break Community | DES-style slices (scrub): spread → Figma layout → collapse into COMMUNITY | `modules/communityBreak.js` |
| Community | Reveal, mark pop, cards stagger, **flip card** with micro-text marquee | `modules/community.js` |
| Footer | FINE ACTS-style physics wordmark: falls, collides, cursor shoves, drag & throw | `modules/footer.js` |

`prefers-reduced-motion` disables pins, rolls and physics.

## Notes
- Body font: Figma uses **Aeonik** (commercial). Demo substitutes **Inter**; drop Aeonik woff2 files in and swap `.in`.
- Project names are placeholders (Figma has "Art director / Project name / Counter sleep").
- Desktop-first: below ~1024 px everything scales down proportionally; a dedicated mobile layout is the next step.
