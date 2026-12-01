# Manual Improvements, Corrections & Refactors

Issues found while reviewing and running the AI-generated code, and what was changed. Each entry: what was generated, what was wrong, what was done.

## 1. State and data layer

- **`importAccounts` parsed the JSON twice** (`JSON.parse(json).accounts ?? JSON.parse(json)`) and, for an object without `accounts`, passed that object on, giving a confusing error. Refactored into `importData`: parse once, accept either `{ accounts, transactions }` or a bare array, validate/sanitise, and throw a clear error so a bad file never wipes saved data.
- **Saved data format changed** when transactions were added. Rather than discarding existing users' accounts, the persist config was versioned (`version: 2`) with a `migrate` function that keeps accounts and starts an empty history.
- **Money rounding (verified by test).** Plain JavaScript arithmetic gives `0.3 - 0.1 - 0.2 !== 0`. All balance maths is routed through `round2`, and a unit test locks the behavior in.
- **Business rules kept out of the store.** The money rules live in pure functions in `ledger.js` rather than inside store actions, so they can be unit tested (14 tests) and the store only orchestrates.
- **Reversal safety.** Deleting a transaction restores balances, but deleting income that was already spent would produce a negative balance. `reverseTransaction` refuses with an explanatory message instead.
- **Sample data goes through the ledger.** Demo transactions are created with `applyTransaction`, so the sample balances always match the sample history.

## 2. shadcn/ui integration (CLI output that had to be corrected)

- **Wrong import generated in every component.** `npx shadcn add ...` wrote `import { cn } from "cn"` into the files in `src/components/ui/` and installed an unrelated npm package named `cn`. The build failed ("Rollup failed to resolve import"). Fixed by pointing all imports to the project's own `@/lib/utils` and uninstalling the stray package (the same fix was needed again for each later `add`).
- **Invalid Tailwind v4 usage.** A custom `.type-money` class used `@apply num`, but `num` is a plain class, not a utility. Rewritten with real utilities plus `font-variant-numeric: tabular-nums`.
- **Next.js-only dependency.** The generated `sonner.jsx` imported `next-themes`. Removed it from the component and from `package.json`.
- **Two competing component systems.** The hand-built Select/Dialog/Icon components were deleted once shadcn became a requirement, rather than keeping both.

## 3. Findings from running the app in a browser

- **Phone layout buried the wallets.** Stacked on a phone, the wallets sat below ~1,800 px of summary cards. The sidebar now dissolves into the page flow on small screens (`contents` plus `order-*`) so the order is net worth → wallets → spending → breakdown, while desktop keeps the sticky sidebar.
- **Two-column cards were cramped on phones** ("BPI C…" truncated, the balance colliding with the VISA logo). The grid is one column below 520 px.
- **Icon-only header buttons had no accessible name** on mobile. Labels are kept as screen-reader text (`sr-only sm:not-sr-only`).
- **"Make payment" preselected the wrong account.** The first account was the default funding source, which could be the credit card itself and trigger "choose two different accounts". The default is now the first real asset account.
- **A failed end-to-end assertion was the test's fault, not the app's.** The check expected GCash at ₱5,356 after deleting an expense, but a ₱1,000 payment had also come from GCash, so ₱4,356 was correct. The expectation was corrected instead of changing the app.

## 4. Scope decisions

- **No scraped card artwork.** Official pages were script-rendered or blocked automated requests, and the Agila screenshots were low-resolution with the app's own text baked in. A card-image slot (`src/assets/cards/<id>.png` or per-account upload) was added instead of using unverified images.
- **Native drag-and-drop is desktop only.** Reordering uses HTML5 drag-and-drop, which does not fire on touch screens. Left as a documented limitation rather than adding a library for this scope.
