import { describe, expect, it } from 'vitest';
import { adjustmentTransaction, applyTransaction, reverseTransaction } from './ledger';
import { computeTotals } from './money';

const accounts = () => [
  { id: 'gcash', name: 'GCash', type: 'ewallet', balance: 1000 },
  { id: 'bank', name: 'Bank', type: 'bank', balance: 5000 },
  { id: 'cc', name: 'Credit Card', type: 'credit', balance: 0 },
  { id: 'loan', name: 'Loan', type: 'loan', balance: 2000 },
];
const date = '2026-12-01';
const bal = (list, id) => list.find((a) => a.id === id).balance;

describe('expenses', () => {
  it('deducts from an asset account and records before/after', () => {
    const { accounts: next, transaction } = applyTransaction(accounts(), {
      type: 'expense', accountId: 'gcash', amount: 250.5, category: 'food', date,
    });
    expect(bal(next, 'gcash')).toBe(749.5);
    expect(transaction.effects).toMatchObject([{ accountId: 'gcash', before: 1000, after: 749.5, liability: false }]);
  });

  it('increases what you owe when charged to a credit card', () => {
    const { accounts: next } = applyTransaction(accounts(), {
      type: 'expense', accountId: 'cc', amount: 1800, category: 'shopping', date,
    });
    expect(bal(next, 'cc')).toBe(1800);
  });

  it('rejects spending more than an asset account holds', () => {
    expect(() =>
      applyTransaction(accounts(), { type: 'expense', accountId: 'gcash', amount: 1000.01, date })
    ).toThrow(/Not enough balance/);
  });

  it('rejects zero, negative and non-numeric amounts', () => {
    for (const amount of [0, -5, 'abc', NaN]) {
      expect(() => applyTransaction(accounts(), { type: 'expense', accountId: 'gcash', amount, date })).toThrow();
    }
  });

  it('avoids floating-point drift', () => {
    let list = [{ id: 'a', name: 'A', type: 'cash', balance: 0.3 }];
    list = applyTransaction(list, { type: 'expense', accountId: 'a', amount: 0.1, date }).accounts;
    list = applyTransaction(list, { type: 'expense', accountId: 'a', amount: 0.2, date }).accounts;
    expect(list[0].balance).toBe(0);
  });
});

describe('income', () => {
  it('adds to an asset', () => {
    const { accounts: next } = applyTransaction(accounts(), { type: 'income', accountId: 'bank', amount: 100, category: 'gift', date });
    expect(bal(next, 'bank')).toBe(5100);
  });
  it('acts as a refund on a liability (reduces owed) but cannot exceed it', () => {
    const next = applyTransaction(accounts(), { type: 'income', accountId: 'loan', amount: 500, date }).accounts;
    expect(bal(next, 'loan')).toBe(1500);
    expect(() => applyTransaction(accounts(), { type: 'income', accountId: 'loan', amount: 2500, date })).toThrow(/you owe/);
  });
});

describe('transfers and payments', () => {
  it('moves money between assets and keeps the total unchanged', () => {
    const before = computeTotals(accounts()).net;
    const { accounts: next, transaction } = applyTransaction(accounts(), {
      type: 'transfer', accountId: 'bank', toAccountId: 'gcash', amount: 700, date,
    });
    expect(bal(next, 'bank')).toBe(4300);
    expect(bal(next, 'gcash')).toBe(1700);
    expect(transaction.category).toBe('transfer');
    expect(computeTotals(next).net).toBe(before);
  });

  it('paying a credit card lowers the asset and the amount owed', () => {
    let list = applyTransaction(accounts(), { type: 'expense', accountId: 'cc', amount: 1800, date }).accounts;
    const { accounts: next, transaction } = applyTransaction(list, {
      type: 'transfer', accountId: 'bank', toAccountId: 'cc', amount: 1000, date,
    });
    expect(bal(next, 'bank')).toBe(4000);
    expect(bal(next, 'cc')).toBe(800);
    expect(transaction.category).toBe('payment');
  });

  it('rejects overpaying a liability and same-account transfers', () => {
    expect(() => applyTransaction(accounts(), { type: 'transfer', accountId: 'bank', toAccountId: 'loan', amount: 2001, date })).toThrow(/you owe/);
    expect(() => applyTransaction(accounts(), { type: 'transfer', accountId: 'bank', toAccountId: 'bank', amount: 1, date })).toThrow(/different/);
  });
});

describe('net worth', () => {
  it('a credit-card purchase lowers net worth by the amount', () => {
    const before = computeTotals(accounts()).net;
    const { accounts: next } = applyTransaction(accounts(), { type: 'expense', accountId: 'cc', amount: 300, date });
    expect(computeTotals(next).net).toBe(before - 300);
  });
});

describe('deleting / adjusting', () => {
  it('reverses an expense and a credit-card payment', () => {
    const a = applyTransaction(accounts(), { type: 'expense', accountId: 'gcash', amount: 400, date });
    expect(bal(reverseTransaction(a.accounts, a.transaction), 'gcash')).toBe(1000);

    const b = applyTransaction(accounts(), { type: 'transfer', accountId: 'bank', toAccountId: 'loan', amount: 500, date });
    const undone = reverseTransaction(b.accounts, b.transaction);
    expect(bal(undone, 'bank')).toBe(5000);
    expect(bal(undone, 'loan')).toBe(2000);
  });

  it("refuses to delete income that has already been spent", () => {
    const inc = applyTransaction(accounts(), { type: 'income', accountId: 'gcash', amount: 500, date });
    const spent = applyTransaction(inc.accounts, { type: 'expense', accountId: 'gcash', amount: 1400, date });
    expect(() => reverseTransaction(spent.accounts, inc.transaction)).toThrow(/negative/);
  });

  it('records manual balance edits as adjustments, and ignores no-ops', () => {
    const acc = accounts()[0];
    expect(adjustmentTransaction(acc, 1000, date)).toBeNull();
    const adj = adjustmentTransaction(acc, 1250, date);
    expect(adj).toMatchObject({ type: 'adjustment', amount: 250 });
    expect(adj.effects[0]).toMatchObject({ before: 1000, after: 1250 });
  });
});
