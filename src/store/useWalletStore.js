import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ACCOUNT_TYPES, BRAND_PRESETS, DEFAULT_SKIN } from '../data/presets';
import { adjustmentTransaction, applyTransaction, reverseTransaction, round2 } from '../utils/ledger';
import { daysAgoISO, todayISO } from '../utils/dates';
import { sortTransactions } from '../utils/stats';

const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const fromPreset = (presetId, balance) => {
  const p = BRAND_PRESETS.find((b) => b.id === presetId);
  return { id: uid(), name: p.name, type: p.type, balance, skin: { ...p.skin } };
};

/**
 * Demo data. Transactions are created through the same ledger rules as real ones,
 * so every balance in the sample wallet is consistent with its history.
 */
function buildSeed() {
  let accounts = [
    fromPreset('gcash', 3000),
    fromPreset('maya', 1500),
    fromPreset('gotyme', 5000),
    fromPreset('cash', 500),
    { ...fromPreset('credit', 0), name: 'BPI Credit Card' },
  ];
  const [gcash, maya, gotyme, cash, credit] = accounts.map((a) => a.id);

  const steps = [
    [14, { type: 'income', accountId: gotyme, amount: 15000, category: 'salary', note: 'Monthly salary' }],
    [12, { type: 'transfer', accountId: gotyme, toAccountId: gcash, amount: 3000, note: 'Load GCash' }],
    [10, { type: 'expense', accountId: gcash, amount: 245, category: 'food', note: 'Jollibee' }],
    [9, { type: 'expense', accountId: credit, amount: 2499, category: 'shopping', note: 'Running shoes' }],
    [7, { type: 'expense', accountId: gotyme, amount: 1450, category: 'bills', note: 'Electric bill' }],
    [5, { type: 'expense', accountId: maya, amount: 120, category: 'transport', note: 'Grab' }],
    [3, { type: 'expense', accountId: credit, amount: 860, category: 'food', note: 'Dinner with friends' }],
    [2, { type: 'transfer', accountId: gotyme, toAccountId: credit, amount: 1500, note: 'Credit card payment' }],
    [1, { type: 'expense', accountId: cash, amount: 95, category: 'food', note: 'Lunch' }],
    [0, { type: 'expense', accountId: gcash, amount: 399, category: 'fun', note: 'Netflix' }],
  ];

  const transactions = [];
  for (const [ago, input] of steps) {
    const result = applyTransaction(accounts, { ...input, date: daysAgoISO(ago) });
    accounts = result.accounts;
    transactions.push(result.transaction);
  }
  return { accounts, transactions: sortTransactions(transactions) };
}

// ---- import helpers: never trust a file from disk ----
function sanitizeAccounts(list) {
  if (!Array.isArray(list)) throw new Error('Expected a list of accounts.');
  const validTypes = ACCOUNT_TYPES.map((t) => t.id);
  return list.map((a) => ({
    id: typeof a.id === 'string' && a.id ? a.id : uid(),
    name: String(a.name ?? 'Untitled').slice(0, 30),
    type: validTypes.includes(a.type) ? a.type : 'bank',
    balance: Math.max(0, round2(Number(a.balance) || 0)),
    skin: { ...DEFAULT_SKIN, ...(a.skin ?? {}) },
  }));
}

function sanitizeTransactions(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(
      (t) =>
        t &&
        ['expense', 'income', 'transfer', 'adjustment'].includes(t.type) &&
        Number.isFinite(Number(t.amount)) &&
        /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
        Array.isArray(t.effects)
    )
    .map((t) => ({
      id: typeof t.id === 'string' && t.id ? t.id : uid(),
      type: t.type,
      amount: round2(Number(t.amount)),
      category: String(t.category ?? 'other_expense'),
      note: String(t.note ?? '').slice(0, 80),
      date: t.date,
      createdAt: Number(t.createdAt) || Date.now(),
      effects: t.effects.map((e) => ({
        accountId: String(e.accountId),
        name: String(e.name ?? ''),
        liability: Boolean(e.liability),
        before: Number(e.before) || 0,
        after: Number(e.after) || 0,
      })),
    }));
}

const seed = buildSeed();

export const useWalletStore = create(
  persist(
    (set, get) => ({
      // ---------- state ----------
      accounts: seed.accounts,
      transactions: seed.transactions,
      hideBalances: false,
      view: 'grid', // 'grid' | 'list'

      // ---------- accounts ----------
      addAccount: (data) =>
        set((s) => ({ accounts: [...s.accounts, { ...data, id: uid() }] })),

      // Saves edits. If the balance was changed by hand, an "adjustment" entry is added
      // to the history so the numbers stay explainable.
      saveAccount: (id, data) =>
        set((s) => {
          const current = s.accounts.find((a) => a.id === id);
          if (!current) return s;
          const adj = adjustmentTransaction(current, data.balance, todayISO());
          return {
            accounts: s.accounts.map((a) => (a.id === id ? { ...a, ...data, balance: round2(data.balance) } : a)),
            transactions: adj ? [adj, ...s.transactions] : s.transactions,
          };
        }),

      // Transactions stay in the history (with the account name saved on them) after an account is deleted.
      deleteAccount: (id) =>
        set((s) => ({ accounts: s.accounts.filter((a) => a.id !== id) })),

      moveAccount: (from, to) =>
        set((s) => {
          if (from === to || from < 0 || to < 0) return s;
          const next = [...s.accounts];
          const [item] = next.splice(from, 1);
          next.splice(to, 0, item);
          return { accounts: next };
        }),

      // ---------- transactions (ledger) ----------
      // Throws a user-friendly Error when the input is invalid; callers show it in the form.
      addTransaction: (input) => {
        const { accounts, transaction } = applyTransaction(get().accounts, input);
        set((s) => ({ accounts, transactions: sortTransactions([transaction, ...s.transactions]) }));
        return transaction;
      },

      // Deleting a transaction reverses its effect on the balances.
      deleteTransaction: (id) => {
        const tx = get().transactions.find((t) => t.id === id);
        if (!tx) return;
        const accounts = reverseTransaction(get().accounts, tx);
        set((s) => ({ accounts, transactions: s.transactions.filter((t) => t.id !== id) }));
      },

      // ---------- preferences ----------
      toggleHideBalances: () => set((s) => ({ hideBalances: !s.hideBalances })),
      setView: (view) => set({ view }),

      // ---------- data management ----------
      exportData: () =>
        JSON.stringify(
          { app: 'RooSave', version: 2, accounts: get().accounts, transactions: get().transactions },
          null,
          2
        ),

      // Accepts our export ({ accounts, transactions }) or a bare array of accounts.
      // Throws on bad input so the UI can show an error instead of wiping data.
      importData: (json) => {
        const parsed = JSON.parse(json);
        const accounts = sanitizeAccounts(Array.isArray(parsed) ? parsed : parsed?.accounts);
        const transactions = Array.isArray(parsed) ? [] : sanitizeTransactions(parsed?.transactions);
        set({ accounts, transactions: sortTransactions(transactions) });
      },

      clearAll: () => set({ accounts: [], transactions: [] }),
      resetSamples: () => set(buildSeed()),
    }),
    {
      name: 'roosave-wallet-v1',
      version: 2,
      // v1 had no transactions; keep the user's accounts and start with an empty history.
      migrate: (persisted, version) => (version < 2 ? { ...persisted, transactions: [] } : persisted),
      partialize: (s) => ({
        accounts: s.accounts,
        transactions: s.transactions,
        hideBalances: s.hideBalances,
        view: s.view,
      }),
    }
  )
);

// ---------- selectors ----------
export const selectAccountById = (id) => (s) => s.accounts.find((a) => a.id === id);
