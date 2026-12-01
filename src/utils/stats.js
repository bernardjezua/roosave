import { CATEGORY_BY_ID } from '../data/categories';

/** Expenses grouped by category for one month ('YYYY-MM'), biggest first. */
export function monthSummary(transactions, month) {
  const inMonth = transactions.filter((t) => t.date.startsWith(month));
  const spent = {};
  let income = 0;
  for (const t of inMonth) {
    if (t.type === 'expense') spent[t.category] = (spent[t.category] ?? 0) + t.amount;
    else if (t.type === 'income') income += t.amount;
  }
  const rows = Object.entries(spent)
    .map(([id, amount]) => ({ id, amount, ...(CATEGORY_BY_ID[id] ?? CATEGORY_BY_ID.other_expense) }))
    .sort((a, b) => b.amount - a.amount);
  const totalSpent = rows.reduce((s, r) => s + r.amount, 0);
  return { rows, totalSpent, income };
}

/** Group a (date-sorted) list of transactions into [{ date, items }]. */
export function groupByDate(transactions) {
  const groups = [];
  for (const t of transactions) {
    const last = groups[groups.length - 1];
    if (last && last.date === t.date) last.items.push(t);
    else groups.push({ date: t.date, items: [t] });
  }
  return groups;
}

export const sortTransactions = (list) =>
  [...list].sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1));
