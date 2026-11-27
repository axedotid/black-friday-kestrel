# Kestrel Deal Desk

An original, static Black Friday / Cyber Monday price board. Every deal was read from a named deals source on 27 November 2026, with its store link, sale price, usual price, discount, check time and an honest "is this really a deal" verdict.

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/axedotid/black-friday-kestrel/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/axedotid/black-friday-kestrel/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

## What it does

- 18 hand-checked deals from Amazon, Best Buy, Walmart and OWC.
- Live search plus filters by category, store and minimum discount; four sort orders.
- Each card shows the product, store, store link, sale price, usual price, discount, check time and the source where the price was read.
- A four-tier verdict — TRUE LOW, DEEP CUT, SOLID SAVE, ROUTINE — with the evidence behind it, not just a percentage.
- Works offline from `app/index.html`; no build step, no framework, no network requests.

## Run locally

```
node serve.ts --port 8080
# open http://localhost:8080
```

Or open `app/index.html` directly in a browser.

## Hand-in

`main.ts` copies `app/` and `screenshots/` into the output directory and writes `dossier.json` with the kit's vendored `buildDossier`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `app/data.js` — checked deals and their sources
- `app/score.js` — discount maths, verdicts and filtering
- `app/views.js` — board, deal and method markup
- `app/main.js` — routes and controls
- `app/style.css` — the original visual design
- `screenshots/` — four real browser renders, including a 390×844 phone view
- `vendor/makefun-frontend.ts` — the kit's unchanged dossier library

See this entry and the competition on [make.fun](https://make.fun/c/black-friday-deal-finder-01).

Licensed under MIT — see [LICENSE](LICENSE).
