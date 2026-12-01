import { useMemo } from 'react';
import { useWalletStore } from '../store/useWalletStore';
import { monthSummary } from '../utils/stats';
import { formatMoney } from '../utils/money';
import { formatMonth, todayISO } from '../utils/dates';
import { Card, CardContent } from '@/components/ui/card';

// "Where did my money go this month?" - expenses by category.
export default function SpendingSummary() {
  const transactions = useWalletStore((s) => s.transactions);
  const hidden = useWalletStore((s) => s.hideBalances);
  const today = todayISO();

  const { rows, totalSpent, income } = useMemo(
    () => monthSummary(transactions, today.slice(0, 7)),
    [transactions, today]
  );
  const money = (n) => (hidden ? '••••' : formatMoney(n));

  return (
    <Card className="gap-0 rounded-3xl py-0 shadow-sm" aria-label="Spending this month">
      <CardContent className="space-y-4 p-5">
        <div>
          <h2 className="type-section">Spending</h2>
          <p className="type-caption">{formatMonth(today)}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-red-50 p-3">
            <div className="type-caption text-red-700/80">Spent</div>
            <div className="type-money truncate text-sm text-red-700">{money(totalSpent)}</div>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-3">
            <div className="type-caption text-emerald-700/80">Income</div>
            <div className="type-money truncate text-sm text-emerald-700">{money(income)}</div>
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="type-caption">No expenses yet this month.</p>
        ) : (
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <r.icon className="size-4" style={{ color: r.color }} /> {r.label}
                  </span>
                  <b className="type-money">{money(r.amount)}</b>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(r.amount / totalSpent) * 100}%`, background: r.color }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
