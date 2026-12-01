# Prompt Log

**AI assistant:** Claude Code (VS Code extension)
**Project:** RooSave, a frontend-only wallet tracker built with React

This log lists the prompts used during development in chronological order. Each entry states the goal and constraints given to the AI, followed by the outcome. Wording of prompts 2 onward has been tidied for readability; the intent of each request is unchanged.

---

## Phase 1: Project definition

### Prompt 1: Initial brief

> **Context:** This is an internship task: build an independent React application using AI as a development assistant. The submission must include the completed application, the prompts used, a short explanation of how AI assisted, and examples of manual improvements made after reviewing AI-generated code.
>
> **Reference:** https://github.com/ishak-dev/Internship-React-Session, together with two screenshots of the Agila Finance Coach wallet screen (for reference only; do not copy them).
>
> **Goal:** Build a similar application as a web app, frontend only, with state management. It should list my current money and let me customize multiple e-wallets, banks and card skins, and save them.
>
> **Name:** RooSave (a rooster that saves money).

**Outcome:** A Vite + React application with a Zustand store persisted to `localStorage`. Features: net-worth summary, add/edit/delete accounts, a card-skin customizer with live preview, brand presets, drag-and-drop reordering, grid/list views, type filter, balance hiding and JSON export/import.

---

## Phase 2: Environment and verification

### Prompt 2: Guided setup

> Proceed step by step.

**Outcome:** The AI installed a current Node.js version in WSL (the default v12 could not run Vite) and the project dependencies, then provided the command to start the dev server.

### Prompt 3: Testing

> Continue with step 3 (testing the application).

**Outcome:** The AI first completed pending changes so the test covered the final version, then supplied a checklist: add/edit/delete, dropdowns, drag-and-drop, persistence after refresh, export/import, and a phone-width layout.

---

## Phase 3: Layout and imagery

### Prompt 4: Responsive layout and real card imagery

> **Goal:** On desktop the interface looks like a narrow mobile screen. Redesign the layout to use the available width on larger screens while remaining usable on phones.
>
> **Additional task:** Source high-quality images of the cards most Filipino users hold and that Agila currently displays (for example GCash, Maya, GoTyme). Do not design these cards yourself; locate existing images instead.
>
> **Also:** Update the prompt log to reflect this request.

**Outcome:** A two-column dashboard (sticky summary sidebar plus a wider card area) that collapses to one column on phones. The AI could not find downloadable official card artwork and did not substitute unverified images; it added a card-image slot (`src/assets/cards/<preset-id>.png`, or an upload per account).

### Prompt 5: Card assets follow-up

> The card assets have not been included yet.

**Outcome:** The AI retried retrieval from the official product pages and evaluated the supplied Agila screenshots. Neither produced usable images (pages were script-rendered or bot-blocked; screenshots were low resolution and contained baked-in interface text), so it documented the limitation and the manual steps to add images.

### Prompt 6: Logo adjustment

> Remove the peso sign (₱) from the icon next to "RooSave".

**Outcome:** The currency glyph was removed from `RooLogo.jsx`.

---

## Phase 4: Component quality

### Prompt 7: Custom components and consistent typography

> **Goal:** Ensure every UI component is fully customized rather than using browser defaults (for example, native dropdowns and system dialogs), and that typography is consistent across the application.

**Outcome:** Native `<select>`, color pickers, `confirm()` and `alert()` were replaced with styled components, and emoji icons with a single icon set. A shared type scale (`type-title`, `type-section`, `type-label`, `type-caption`, `type-money` in `index.css`) and one typeface (Inter) now govern all text, with tabular figures for monetary values.

### Prompt 8: Adopt shadcn/ui

> **Goal:** Use the shadcn/ui component library and its icon set (lucide-react) for the interface components and icons.

**Outcome:** Migration to Tailwind CSS v4 with shadcn/ui (Button, Select, Dialog, AlertDialog, Popover, DropdownMenu, Slider, Checkbox, ToggleGroup, Card, Sonner) and lucide-react icons. The earlier hand-built controls were removed to avoid maintaining two component systems.

---

## Phase 5: Documentation

### Prompt 9: Formalize this log

> Revise the prompt section to be more formal, written as direction given to the AI, and combine the separate follow-up lists into one.

**Outcome:** This document.

---

---

## Phase 6: Completion

### Prompt 10: Finish the app, add transactions and liabilities

> **Goal:** Finish the application and remove any parts of the documentation that ask for my input. Add state management for the new features. For liabilities, add a way to record expenses and see them: where an amount was deducted, and so on.

**Outcome:** A transaction ledger in the Zustand store (expenses, income, transfers, credit-card payments), credit cards and loans as liabilities, a Transactions tab with filters, a spending summary, and per-account activity with "Add expense" and "Make payment". The ledger rules have 14 unit tests, and the running app was exercised in headless Chrome (expense, overspend blocked, credit-card charge, payment, delete, reload, mobile). All documentation was finalized.

