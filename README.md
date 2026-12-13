# Snack Quest

A web app helping people choose a snack — browse savory bites, sweet treats, and drinks, filter by category, or tap **Surprise me** to let fate choose.

## Features

- **9 photo cards** — 3 savory, 3 sweet, 3 drinks, with local photos in `public/images/`
- **Filters with counts** — All 9 · Savory 3 · Sweet 3 · Drinks 3, derived from the data (never hard-coded in the UI logic), `aria-pressed` buttons, visible + screen-reader announcements
- **Surprise me** — randomly highlights one item from the **active** category (repeats avoid the current pick when possible), ring + badge highlight, polite live-region announcement, reduced-motion-aware scrolling
- **Image fallback** — if a photo fails to load, the card shows a letter fallback block instead of a broken image
- **Responsive, rounded cards** — plain CSS grid: 1 column <640px, 2 columns ≥640px, 3 columns ≥1024px; images use `aspect-ratio: 4/3` + `object-fit: cover` (no layout shift)
- **Accessible** — skip link, landmarks, `:focus-visible` outlines, ≥44px touch targets, `prefers-reduced-motion` respected in CSS and JS
- **Reload-safe** — fully static page; reload simply resets to the All filter (no storage, no URL state)

## Tech Stack

| Component | Version | Notes |
|---|---|---|
| Node.js | v24.22.1 (this environment) | Latest LTS line; `engines` not pinned — Next 15.5 requires ≥18.18 |
| Next.js | 15.5.29 (`^15.5.29`) | App Router, React Server + Client Components |
| React / React DOM | ~19.1.10 | Required peer of Next 15.5 |
| TypeScript | ^5.9.3 | `tsconfig.json`: `resolveJsonModule`, `@/* → src/*` |
| Express | ^4.22.3 | Standalone local mirror server (`server/express.mjs`) — see tradeoff below |
| @opennextjs/cloudflare | ^1.21.0 | Adapts `next build` output to Cloudflare Workers (`.open-next/worker.js`) |
| Wrangler | ^4.173.1 | Workers config/preview/deploy (`wrangler.jsonc`) |
| CSS | plain CSS | `app/globals.css` only — no Tailwind, no component library, no webfonts |
| Data | JSON + TS | `src/data/snacks.json` → deep-frozen typed wrapper in `src/data/snacks.ts` |

**No database, no login, no runtime AI API calls.**

### Express vs. Cloudflare Workers tradeoff

A custom Express server cannot run as the Workers entrypoint, so the app serves `GET /get` two equivalent ways from the same data:

- **Deployable app (Cloudflare Workers via OpenNext):** Next.js Route Handler at `app/get/route.ts`.
- **Local Node proof:** standalone Express server at `server/express.mjs` (`npm run express`, default port 3001) mirrors `GET /get` + `GET /health` exactly.

## Quick Start

```bash
npm install

# Next.js dev server → http://localhost:3000
npm run dev

# Production build + start
npm run build
npm run start

# Express mirror only → http://localhost:3001/get
npm run express            # PORT=8080 npm run express to override

# Verify (data/image asserts need no server; HTTP asserts need the Next server running)
npm run start &            # terminal 1: PORT=3100 npm run start for a custom port
SNACK_QUEST_BASE_URL=http://127.0.0.1:3100 npm run verify
```

### Cloudflare Workers (OpenNext)

```bash
npm run cf:build           # opennextjs-cloudflare build → .open-next/worker.js + assets
npm run preview            # build + local Workers preview (wrangler dev, port 8787)
npm run deploy             # build + deploy (requires: npx wrangler login)
```

`wrangler.jsonc`: `main: .open-next/worker.js`, Worker name `snack-quest`, `compatibility_date: 2025-03-25`, flags `nodejs_compat` + `global_fetch_strictly_public`, `ASSETS` binding (`.open-next/assets`), `WORKER_SELF_REFERENCE`, `IMAGES` binding. No `export const runtime = "edge"` anywhere (unsupported by OpenNext).

**No R2 bucket is needed:** `open-next.config.ts` uses `staticAssetsIncrementalCache` from `@opennextjs/cloudflare` — correct for this fully static/immutable app with no revalidation. `public/_headers` sets immutable caching for `/_next/static/*`.

## API: `GET /get`

Response `200 application/json`, `Cache-Control: public, max-age=60`:

```json
{
  "app": "Snack Quest",
  "filter": "all",
  "total": 9,
  "counts": { "all": 9, "savory": 3, "sweet": 3, "drinks": 3 },
  "items": [ { "id": "truffle-parmesan-fries", "name": "Truffle Parmesan Fries", "category": "savory", "description": "...", "tags": ["..."], "image": "/images/truffle-parmesan-fries.jpg", "alt": "..." } ]
}
```

| Request | Result |
|---|---|
| `GET /get` or `?category=all` | all 9 items |
| `?category=savory` / `sweet` / `drinks` | the 3 items in that category |
| `?category=bogus` | `400` — `{ "error": "Invalid category \"bogus\". Valid categories are: all, savory, sweet, drinks." }` |

```bash
curl http://localhost:3000/get
curl 'http://localhost:3000/get?category=sweet'
curl -i 'http://localhost:3000/get?category=bogus'   # expect 400
curl http://localhost:3001/get                       # Express mirror
```

## Data & Images

Single source of truth: `src/data/snacks.json` (9 items, exactly 3 per category). `src/data/snacks.ts` copies it into a deep-frozen `SNACKS` array and derives `CATEGORY_COUNTS`, `getSnacksByCategory()`, and `pickRandomSnack(list, { rng, excludeId })`. Nothing mutates the data.

| Category | Items |
|---|---|
| Savory | Truffle Parmesan Fries · Loaded Spicy Nachos · Garlic Butter Pretzel Bites |
| Sweet | Chocolate Croissant · Strawberry Glazed Donut · Cinnamon Sugar Churros |
| Drinks | Iced Orange Sparkler · Mango Smoothie · Iced Caramel Latte |

Photos are saved locally as `public/images/<id>.jpg`. **Generation note (honest):** the `ai-image-generation` skill was followed first, but the inference.sh `belt` CLI is not installed/authenticated in this sandbox, so no AI generation occurred. All 9 photos are real Wikimedia Commons photographs (CC0 / CC BY / CC BY-SA) downloaded locally; per-image source, license, and match caveats (weakest: the orange sparkler stand-in) are documented in [`docs/image-sources.md`](docs/image-sources.md).

## Project Structure

```
app/
  layout.tsx              Root layout (metadata, globals.css)
  page.tsx                Home page → <SnackExplorer />
  globals.css             Cream/orange tokens, responsive grid, a11y, reduced motion
  get/route.ts            GET /get Route Handler (Workers-deployable endpoint)
src/
  components/
    SnackExplorer.tsx     Client: filters+counts, Surprise me, live region, grid
    SnackCard.tsx         Client: photo card + image-error fallback
  data/
    snacks.json           Immutable source data (9 items)
    snacks.ts             Frozen typed wrapper: SNACKS, CATEGORIES, CATEGORY_COUNTS,
                          getSnacksByCategory(), pickRandomSnack()
server/
  express.mjs             Standalone Express mirror: GET /get, GET /health (PORT||3001)
public/
  _headers                Immutable cache headers for /_next/static/*
  images/                 9 local JPEGs (see docs/image-sources.md for sources)
docs/
  image-sources.md        Per-image source URL, license, and generation/fallback note
scripts/
  verify.mjs              Zero-dependency proof script (data/image + HTTP asserts)
next.config.ts            Next config + initOpenNextCloudflareForDev()
open-next.config.ts       OpenNext Cloudflare config (static-assets incremental cache)
wrangler.jsonc            Cloudflare Workers configuration
.dev.vars                 NEXTJS_ENV=development (gitignored)
package.json              Scripts: dev, build, start, express, cf:build, preview,
                          deploy, upload, cf-typegen, typecheck, verify
```

Generated/ignored (see `.gitignore`): `node_modules/`, `.next/`, `.open-next/`, `.wrangler/`, `next-env.d.ts`, `*.tsbuildinfo`, `cloudflare-env.d.ts`.

## Proof / Verification

`scripts/verify.mjs` (Node built-ins only) asserts: exactly 9 items / 3 per category / unique ids / required fields; each image exists locally, >15KB, valid JPEG magic bytes; `GET /get` counts `{all:9,savory:3,sweet:3,drinks:3}`; each `?category=` returns its 3; bogus category → 400; `/` HTML contains all 9 names, “Surprise me”, pill labels `All · 9 / Savory · 3 / Sweet · 3 / Drinks · 3`, and 9 distinct image srcs; every image serves `200 image/jpeg`. `pickRandomSnack` exclude/rng-clamping behavior was unit-checked with deterministic RNGs.

Latest full run (this sandbox): `typecheck` ✅ · `build` ✅ (routes `/` static, `/get` dynamic) · `cf:build` ✅ (`.open-next/worker.js`) · Next server `verify.mjs` **34 PASS / 0 FAIL** · kill+restart reload re-check ✅ · Express `/health`, `/get`, `?category=drinks`, bogus→400 ✅ · Workers preview via `wrangler dev`: `/` and `/get` 200 with correct counts ✅.

**Limitation:** no browser (Chromium/Firefox/Playwright) exists in this sandbox, so filter/Surprise click-through and the mobile layout were verified via SSR HTML, CSS breakpoint inspection (1/2/3 columns at 640/1024px, ≥44px targets, focus-visible, reduced-motion), and logic unit checks — not by clicking in a real browser. Re-verify visually at ~390px width after `npm run dev` on a machine with a browser.

## Constraints Respected

- ✅ Node.js latest (v24), Next.js, Express, plain HTML/CSS/JS-style implementation (plain CSS, semantic HTML, minimal client JS)
- ✅ `GET /get` endpoint (Route Handler for Workers + Express mirror for local Node)
- ✅ Data immutable (deep-frozen), no database, no login, no runtime AI API
- ✅ Deployable to Cloudflare Workers via OpenNext (`cf:build` / `preview` / `deploy`)
- ✅ 9 locally saved food photos, cream/orange responsive rounded cards, filters with counts, Surprise me from the active category
