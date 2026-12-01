# How AI Assisted the Implementation

Claude Code (in VS Code) was used as a pair-programmer throughout. Product decisions were made by the developer: the name RooSave, the scope (frontend only, with state management), the customizable e-wallet / bank / card-skin concept, the requirement to use shadcn/ui, and the expense and liability tracking. The AI turned those decisions into working code, ran it, and the results were reviewed at each step.

| Phase | What the AI did | Developer direction / review |
|---|---|---|
| **Analysis** | Read the Agila reference screenshots and extracted the features: net-worth card, hide toggle, grid/list/filter toolbar, skinned cards, add button. | Chose what to keep (the wallet screen) and what to leave out (Home, Goals tabs). |
| **Architecture** | Proposed Vite + React + Zustand with `data/`, `store/`, `utils/`, `components/` folders. | Chose Zustand over Context/Redux for its small API and built-in `persist` middleware. |
| **State layer** | Wrote the store: account actions, `localStorage` persistence, JSON import/export with input sanitising. | Reviewed the data model (positive balances; account type decides asset vs liability). |
| **UI** | Built the net-worth card, the card-skin renderer (gradient + SVG patterns + chip + network), grid/list, and the add/edit dialog with live preview. | Checked against the references; asked for a wide-screen layout, fully custom controls and consistent typography. |
| **Design system** | Migrated to Tailwind v4 + shadcn/ui + lucide-react, with one type scale and one typeface. | Required shadcn/ui components and icons. |
| **Liabilities & expenses** | Designed the ledger: expense / income / transfer, credit cards and loans as liabilities, payments, before→after snapshots on every transaction, reversal on delete, manual edits logged as adjustments. | Specified the behavior: expenses must be recorded, show where they were deducted, and work with liabilities. |
| **Testing** | Wrote 14 unit tests for the ledger rules (charges, payments, overpaying, insufficient funds, floating-point drift, reversal) and drove the running app in headless Chrome: add expense, overspend blocked, credit-card charge, payment, delete, reload persistence, mobile overflow. | Reviewed results; two findings changed the UI (see MANUAL_IMPROVEMENTS.md). |
| **Documentation** | Drafted the README, prompt log and these notes. | Reviewed and edited. |

## What the AI was good at
- Boilerplate: project config, forms, CSS and component wiring, with consistent naming and structure.
- Surfacing edge cases early: untrusted imported JSON, negative balances, reordering while filtered, deleting income that was already spent, floating-point rounding of money.
- Running the code instead of assuming it works: the build, the unit tests and a browser run each caught issues that reading the code did not.

## Where human review mattered
- **Product scope and naming**: the AI proposes; the developer decides.
- **Honesty about gaps**: the AI could not obtain official card artwork (pages are script-rendered or block automated requests, and the Agila screenshots are low resolution with baked-in UI), so instead of substituting unverified images it added a card-image slot.
- **Generated code is not automatically correct**: the shadcn CLI produced broken imports and an unneeded dependency (see MANUAL_IMPROVEMENTS.md).
