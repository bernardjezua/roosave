import { isLiability } from './money';

/**
 * Ledger rules (pure functions, no React / store imports, so they are easy to test).
 *
 * Balances are always stored as positive numbers:
 *   - asset account (GCash, bank, cash...)  -> balance = money you HAVE
 *   - liability (credit card, loan)         -> balance = money you OWE
 *
 * "Money in"  raises an asset, but REDUCES what you owe on a liability (a payment / refund).
 * "Money out" lowers an asset, but INCREASES what you owe on a liability (a charge / borrowing).
 */

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const EPS = 0.005;

const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const fmt = (n) => `₱${n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Compute one account's new balance for a flow of money `amount` going in (+1) or out (-1).
function move(account, direction, amount) {
  const liability = isLiability(account);
  const signed = liability ? -direction * amount : direction * amount;
  const after = round2(account.balance + signed);

  if (after < -EPS) {
    if (liability) {
      throw new Error(
        `That is more than the ${fmt(account.balance)} you owe on ${account.name}.`
      );
    }
    throw new Error(
      `Not enough balance in ${account.name} (${fmt(account.balance)} available).`
    );
  }
  return {
    accountId: account.id,
    name: account.name,
    liability,
    before: account.balance,
    after: Math.max(0, after),
  };
}

const findAccount = (accounts, id, label) => {
  const a = accounts.find((x) => x.id === id);
  if (!a) throw new Error(`Please choose ${label}.`);
  return a;
};

/**
 * Validate and apply a transaction.
 * input: { type: 'expense'|'income'|'transfer', amount, accountId, toAccountId?, category?, note?, date }
 * returns { accounts: nextAccounts, transaction }; throws Error with a user-friendly message if invalid.
 */
export function applyTransaction(accounts, input) {
  const amount = round2(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter an amount greater than 0.');

  const from = findAccount(accounts, input.accountId, input.type === 'transfer' ? 'a source account' : 'an account');
  let effects;
  let category = input.category;

  if (input.type === 'expense') {
    effects = [move(from, -1, amount)];
  } else if (input.type === 'income') {
    effects = [move(from, +1, amount)];
  } else if (input.type === 'transfer') {
    const to = findAccount(accounts, input.toAccountId, 'a destination account');
    if (to.id === from.id) throw new Error('Choose two different accounts.');
    effects = [move(from, -1, amount), move(to, +1, amount)];
    category = isLiability(to) ? 'payment' : 'transfer'; // paying a credit card / loan
  } else {
    throw new Error('Unknown transaction type.');
  }

  const byId = new Map(effects.map((e) => [e.accountId, e.after]));
  const next = accounts.map((a) => (byId.has(a.id) ? { ...a, balance: byId.get(a.id) } : a));

  return {
    accounts: next,
    transaction: {
      id: uid(),
      type: input.type,
      amount,
      category: category ?? 'other_expense',
      note: (input.note ?? '').trim().slice(0, 80),
      date: input.date, // 'YYYY-MM-DD'
      createdAt: Date.now(),
      effects, // snapshot: where the money moved, with balances before/after
    },
  };
}

/** Record a manual balance edit as an auditable "adjustment" entry. */
export function adjustmentTransaction(account, newBalance, date) {
  const before = account.balance;
  const after = round2(newBalance);
  if (Math.abs(after - before) < EPS) return null;
  return {
    id: uid(),
    type: 'adjustment',
    amount: round2(Math.abs(after - before)),
    category: 'adjustment',
    note: 'Balance edited manually',
    date,
    createdAt: Date.now(),
    effects: [{ accountId: account.id, name: account.name, liability: isLiability(account), before, after }],
  };
}

/**
 * Undo a transaction's effect on the accounts that still exist.
 * Throws if undoing it would make a balance negative (e.g. deleting income that was already spent).
 */
export function reverseTransaction(accounts, tx) {
  const effectById = new Map(tx.effects.map((e) => [e.accountId, e]));
  return accounts.map((a) => {
    const e = effectById.get(a.id);
    if (!e) return a;
    const restored = round2(a.balance - (e.after - e.before));
    if (restored < -EPS) {
      throw new Error(
        `Can't delete this: it would make ${a.name} negative. Delete the later transactions first.`
      );
    }
    return { ...a, balance: Math.max(0, restored) };
  });
}
