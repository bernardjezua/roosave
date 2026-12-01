# 🐓 RooSave

A frontend-only wallet and expense tracker. List every e-wallet, bank, card, cash stash, credit card and loan you have; record expenses, income, transfers and payments; and see exactly where each peso moved. Inspired by the Agila Finance Coach wallet screen, built as an independent React app.

## Features

**Wallet**
- Net worth summary: assets, liabilities (credit cards and loans count as money owed) and net balance
- Add / edit / delete accounts: E-Wallet, Bank, Debit Card, Cash, Credit Card, Loan
- Card skin customizer with live preview: gradient presets, custom colors (palette + hex), angle, pattern, card network, chip, text color
- Quick-start dropdown (grouped Banks / E-Wallets / Other) with 25+ presets: GCash, Maya, GoTyme, BPI, BDO, Metrobank, Security Bank, PNB, Landbank, UnionBank, RCBC, CIMB, MariBank, ShopeePay, GrabPay, PayPal, Wise and more. Add as many accounts as you like, including several of the same bank
- Real card images: drop files in `src/assets/cards/` (named after the preset id, e.g. `gcash.png`) or upload one per account
- Drag & drop reordering, grid / list view, filter by type, hide balances

**Transactions & liabilities**
- Record **expenses, income and transfers** with category, note and date
- **Credit cards and loans are liabilities**: an expense on a credit card increases what you owe; a transfer *to* one is a payment that lowers both the funding account and the debt
- Every transaction stores **where the money moved**, with balances before → after (for example `GCash: ₱5,356.00 → ₱5,056.00`)
- Live preview in the form, with clear errors (not enough balance, paying more than you owe)
- Transactions tab grouped by day, filterable by account and type
- Spending-by-category summary for the month, and a "What you owe" breakdown
- Deleting a transaction restores the balances; manual balance edits are logged as adjustments
- Per-account activity with **Add expense** and **Make payment** shortcuts

**Data**
- Auto-saved to `localStorage` (with a versioned migration from the earlier data format)
- Responsive: sidebar dashboard on desktop, single column on phones

## Tech

React 18 · Vite · **Zustand** (state + `persist` middleware) · **Tailwind CSS v4** · **shadcn/ui** (Radix) · **lucide-react** icons · Inter font · Vitest. No backend.

## Run it

Requires Node 18+.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # ledger unit tests
npm run build    # production build in dist/
```

## State management

One Zustand store ([useWalletStore.js](src/store/useWalletStore.js)) holds `accounts`, `transactions` and preferences, and exposes the actions that change them (`addAccount`, `saveAccount`, `addTransaction`, `deleteTransaction`, ...). The money rules live in pure functions in [ledger.js](src/utils/ledger.js), so the store only orchestrates and the rules can be unit tested without React.

- Balances are stored as positive numbers; the account *type* decides whether it is an asset (money you have) or a liability (money you owe).
- "Money out" lowers an asset but raises a liability; "money in" does the opposite.
- Every transaction keeps a snapshot of the affected accounts (`effects`), so history stays readable even if an account is later renamed or deleted.

## Project structure

```
src/
  App.jsx                      layout, tabs, dialogs
  store/useWalletStore.js      Zustand store + persistence + migration
  utils/
    ledger.js                  transaction rules (+ ledger.test.js)
    money.js  dates.js  stats.js  image.js
  data/                        presets, categories, card images
  components/
    NetWorthCard  SpendingSummary  Breakdown      sidebar
    WalletGrid  CardSkin  AccountModal  ColorField  wallets
    TransactionList  TransactionRow  TransactionDialog  transactions
    ui/                        shadcn/ui components
```

## Submission documents

- [PROMPTS.md](PROMPTS.md): prompts used with the AI assistant
- [AI_ASSISTANCE.md](AI_ASSISTANCE.md): how AI helped across the implementation
- [MANUAL_IMPROVEMENTS.md](MANUAL_IMPROVEMENTS.md): corrections and refactors made after reviewing AI-generated code

Preset brand colors are approximations for demo purposes, not official brand assets.
