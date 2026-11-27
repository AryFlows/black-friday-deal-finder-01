[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/AryFlows/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/AryFlows/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Frost Friday — Black Friday 2026 Deal Finder

A fast, static deal finder for Black Friday 2026. Every price was checked on
27 November 2026 from the store's own Black Friday release or a deals roundup
that names the store and the price it showed. Each deal shows the product,
store, sale price, usual price, discount, check time, source — and an honest
verdict (NEW LOW / STRONG PRICE / ROUTINE SALE / MODEST CUT) with the
evidence behind it.

## What it does

- **37 real deals** across 12 categories (TVs, laptops, audio, wearables,
  tablets & e-readers, smart home, gaming, home, kitchen, PC parts,
  accessories, streaming) and 6 stores (Amazon, Best Buy, Walmart, Apple,
  Paramount+, Peacock).
- **Working search and filters**: text search, category, store, minimum
  discount, verdict, and sorting (best deal first, biggest discount, most
  money saved, lowest/highest price).
- **Cross-store comparison**: the detail view for a product listed at two
  stores shows both prices side by side (MacBook Air M5, AirPods Pro 3).
- **No network at runtime**: every script, stylesheet and image is a file
  under `app/` (product art is original inline SVG). Store links are plain
  `<a href>` links to the store.

## Layout

- `app/index.html` — page shell and toolbar
- `app/deals.js` — the deal data (price, store, source, check time, verdict)
- `app/render.js` — deal cards, detail panel, price formatting
- `app/filters.js` — pure filter and sort logic
- `app/main.js` — page wiring: state, events, detail panel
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

## Verification (done 27 Nov 2026, in the build session)

- **Data**: 37 deals; every sale price, usual price, store and source was
  read from a named deals source on 27 Nov 2026 (see the `source` field on
  each deal). Discount % is computed from the two prices, never typed.
- **Browser**: rendered in real Chromium (desktop 1280×860 and phone
  390×844). Search, category/store/discount/verdict filters and all five
  sorts were clicked and confirmed to change the list (e.g. 50%+ filter →
  10 of 37 deals; search "airpods" → 3 deals).
- **Network**: zero external requests, zero console errors (the page loads
  only its own files under `app/`).
- **Determinism**: `main.ts` run twice into a private output dir produces
  byte-identical trees, including `dossier.json`.
- **Screenshots**: 4 real renders in `screenshots/` — grid, filtered view,
  detail view with cross-store comparison, phone layout — each under 256 KiB.

## License

MIT — see `LICENSE`.
