[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/AryFlows/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/AryFlows/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Frost Friday — Black Friday 2026 Deal Finder

A fast, static deal finder for Black Friday 2026. Every price was checked on
27 November 2026 from the store's own Black Friday release or a deals roundup
that names the store and the price it showed. Each deal shows the product,
store, sale price, usual price, discount, check time, source — and an honest
verdict (NEW LOW / STRONG PRICE / ROUTINE SALE / MODEST CUT) with the
evidence behind it. v2 rebuilds the presentation around one idea: the best
deals should hit you in the first two seconds, before you ever scroll.

## What changed in v2 (28 Nov 2026)

- **"Today's biggest savings" hero**: the four deals that save the most
  dollars, ranked and priced up front — HP OmniBook 5 (save $350), Dyson V9
  Motorbar (save $330), MacBook Air M5 at Amazon (save $310), Shark
  PowerDetect (save $300). Computed from the deal data, never typed in.
- **"Same product, cheaper somewhere else" strip**: the two products listed
  at two stores, side by side — MacBook Air M5, Amazon $989 vs Best Buy
  $1,049; AirPods Pro 3, Amazon $149 vs Walmart $179.
- **Savings summary in the header**: 37 deals · 6 stores · 12 categories ·
  $3,936 total savings · 4 new lows · deepest cut 79% off — all computed
  from the same 37 prices the grid shows.
- **Category pills with counts** above the toolbar (All 37, Audio 6, Smart
  home 4, Accessories 4, …). Clicking one filters the grid and stays in
  sync with the category dropdown.
- **Cards redesigned for scanning**: the art band now leads with the
  discount in large type (−79%, −60%…) beside the category icon, and the
  grid is denser — four cards across at desktop width.
- **Same 37 deals, same prices, same sources.** v2 changes nothing about
  the data; `deals.js` was only rewritten into a shorter shape (one compact
  row per deal, shared sources and check time hoisted out) and verified
  field-by-field against v1 — every price, URL and source identical.

## What it does

- **37 real deals** across 12 categories (TVs, laptops, audio, wearables,
  tablets & e-readers, smart home, gaming, home, kitchen, PC parts,
  accessories, streaming) and 6 stores (Amazon, Best Buy, Walmart, Apple,
  Paramount+, Peacock).
- **Working search and filters**: text search, category pills and dropdown,
  store, minimum discount, verdict, and sorting (best deal first, biggest
  discount, most money saved, lowest/highest price). Press `/` to jump to
  search.
- **Cross-store comparison**: the hero strip and the detail view for a
  product listed at two stores both show the prices side by side and name
  the cheapest one outright.
- **No network at runtime**: every script, stylesheet and image is a file
  under `app/` (product art is original inline SVG). Store links are plain
  `<a href>` links to the store.

## Layout

- `app/index.html` — page shell: masthead, biggest-savings hero, comparison
  strip, category pills, toolbar, grid, detail panel, method notes
- `app/deals.js` — the deal data in compact rows (price, store, source,
  check time, verdict), expanded to full deal objects by a small mapper
- `app/render.js` — grid cards, hero cards, comparison cards, detail panel,
  price formatting
- `app/filters.js` — pure filter and sort logic, plus the aggregates the
  hero uses (total savings, new-low count, top savers, comparison pairs,
  category counts)
- `app/main.js` — page wiring: hero/pills/grid rendering, toolbar state,
  detail panel, deep links (`#deal-d03` opens the MacBook Air)
- `app/style.css` — the whole look
- `main.ts` — hand-in program: copies `app/` + `screenshots/` to the output
  directory and writes `dossier.json` via the kit's `buildDossier`
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `screenshots/` — real browser renders of the running site

## Run it locally

```sh
node serve.ts 4173
# open http://127.0.0.1:4173/
```

## Build the hand-in

```sh
MAKEFUN_OUTPUT_DIR=/tmp/frost-friday-out node main.ts
```

Run it twice and compare the two outputs — they are byte-identical.

## Verification (done 28 Nov 2026, in the v2 build session)

- **Data**: the v2 `deals.js` was checked by script against the v1 file,
  field by field (id, name, store, category, sale, was, unit, url, checked,
  source, signal, evidence, compare) — all 37 deals identical. Total
  one-off savings $3,935.99; 4 new lows. Discount % is computed from the
  two prices, never typed.
- **Browser**: rendered in real Chromium 157 (desktop 1280×860 and phone
  390×844). Hero shows the 4 biggest savers in order; comparison strip
  shows both pairs; stats line reads "37 deals · 6 stores · 12 categories
  · $3,936 total savings · 4 new lows · deepest cut 79% off". Search
  "airpods" → 3 of 37 deals; 50%+ filter → 10 of 37; Audio pill → 6 of 37;
  sort by savings puts the HP OmniBook 5 first; the `#deal-d03` deep link
  opens the MacBook Air detail with its 1-row comparison table. Phone
  layout has no horizontal overflow.
- **Network**: 15 requests total, zero external, zero console errors (the
  page loads only its own files under `app/`).
- **Load**: first load 6 files, 48,745 bytes raw (15,870 bytes gzip-9);
  whole app 7 files, 48,999 bytes.
- **Determinism**: `main.ts` run twice into private output dirs produces
  byte-identical trees, including `dossier.json` (685,623 bytes).
- **Screenshots**: 4 real renders in `screenshots/`, each viewed and
  confirmed a real render of the working site — hero cover (147,184 B),
  50%+ filtered grid (158,644 B), MacBook detail with comparison
  (110,320 B), phone layout (57,877 B) — each under the 256 KiB cap.

## License

MIT — see `LICENSE`.
