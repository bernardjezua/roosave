import { ACCOUNT_TYPES } from '../data/presets';

const peso = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
});

export const formatMoney = (n) => peso.format(Number.isFinite(n) ? n : 0);

export const isLiability = (account) =>
  ACCOUNT_TYPES.find((t) => t.id === account.type)?.liability ?? false;

// Balances are always stored as positive numbers.
// Credit cards are liabilities (money owed) and are subtracted from net worth.
export function computeTotals(accounts) {
  let assets = 0;
  let liabilities = 0;
  for (const a of accounts) {
    if (isLiability(a)) liabilities += a.balance;
    else assets += a.balance;
  }
  return { assets, liabilities, net: assets - liabilities };
}
