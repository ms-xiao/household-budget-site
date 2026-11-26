# Hearth & Ledger — Household Budget Site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ms-xiao/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ms-xiao/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site that runs in a browser from static files, with no
network request, on a desktop and on a phone. Built for the make.fun
competition **Make the best household budget site** ($50, top 10 paid).

## What it does

- **Dashboard** — income, spending, savings and what is left for November
  2026, a spending-by-category donut, budget-vs-actual bars, a six-month
  spending trend, and the latest transactions.
- **Budget** — plan the month per category with sliders or typed amounts;
  totals and the unallocated buffer move at once, and saving keeps the plan.
- **Transactions** — every transaction for the month, filterable by category
  and searchable; add a transaction or delete one, and the whole site
  updates. Three months of history (September–November 2026).
- **Goals** — four savings goals with progress bars; add money to any goal
  or add a new goal of your own.
- **Insights** — the six-month trend as a line chart, the biggest categories
  and single costs, and tips worked out from the household's own figures.

Everything is stored on the device only (localStorage, with the seed figures
as fallback) and can be reset from the footer. No accounts, no tracking,
no network.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the kit's `vendor/makefun-frontend.ts` library.
Screenshots are real renders of the site in a browser (see `shots.json`
for the views).

## Layout

- `app/index.html` — the shell: header, navigation, footer
- `app/main.js` — router, state (localStorage + seed), all interactions
- `app/views.js` — the five pages, rendered from the state
- `app/data.js` — the household's figures: budgets, transactions, goals
- `app/charts.js` — small hand-rolled SVG charts (donut, bars, line)
- `app/style.css` — the whole design, one system font stack
- `screenshots/` — 3 desktop + 1 phone render of the site
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
