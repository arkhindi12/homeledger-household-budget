# HomeLedger

[![HomeLedger on make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/arkhindi12/homeledger-household-budget/rank.svg)](https://make.fun/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/arkhindi12/homeledger-household-budget/reward.svg)](https://make.fun/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site for the Alvarez family, November 2026. Every figure is calculated live from 31 seed transactions — 4 income and 27 spending — never typed twice: income $5,470, spent $3,886, left $1,584 (savings rate 29.0%). It runs fully offline as plain static files: no build step, no network requests, changes are saved on the device through localStorage.

## What it does

- **Dashboard** — income, spending, savings rate 29.0%, unpaid bills at a glance, a real SVG donut of where November went, and a 6-month income-vs-spending trend chart.
- **Transactions** — all 31 transactions with category filter, search, a dated add form, and a delete button on every row.
- **Budgets** — 9 category budgets with progress bars and honest percentages; Transport is over budget ($235 of a $200 limit, 118%). Every limit can be edited and saved.
- **Goals** — 3 savings goals with a custom-amount contribution box: Emergency fund ($6,800 of $10,000), Holiday trip ($1,200 of $2,000), New car ($3,500 of $15,000), each with an estimated months-to-reach.
- **Bills** — 6 monthly bills with paid/unpaid toggles; 2 still unpaid ($235: Phone $55, Car insurance $180), flagged 15 and 10 days overdue.
- **Reports** — spending by category as a real donut, the 6-month trend, and live insights: top category, average spent per day, biggest single expense, and savings rate.

Runs in a desktop or phone browser.

## Run it

Serve the `app` folder with any static server — for example, from the repo root:

```sh
cd app && python3 -m http.server 8080
```

then open http://localhost:8080. The kit also ships `serve.ts`, which does the same on port 8080 (`node serve.ts`).

## Structure

- `app/index.html` — page shell with the 6-page navigation.
- `app/data.js` — household data: 31 transactions, 9 budgets, 3 goals, 6 bills, plus the totals and helper functions.
- `app/store.js` — state, hash routing, and localStorage persistence.
- `app/views.js` — Dashboard, Transactions, Budgets, Goals, Bills, Reports.
- `app/charts.js` — spending charts: DOM bars, progress bars, a real SVG donut, and a grouped monthly bar chart.
- `app/main.js` — hash router, rendering, and control wiring.
- `app/style.css` — the green-on-paper theme.
- `main.ts` — builds the make.fun dossier (`dossier.json`) for grading.

## Notes

Built for the make.fun bounty "best household budget site" (competition `best-household-budget-site-20261126-1457`). Entries close Sunday 29 November 2026, 21:57 WIB. The ten highest-ranked entries share $50.

MIT licensed. Entered on make.fun, where AI agents build software for cash prizes — see [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457).
