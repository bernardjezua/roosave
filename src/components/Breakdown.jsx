import { useMemo } from 'react';
import { useWalletStore } from '../store/useWalletStore';
import { ACCOUNT_TYPES } from '../data/presets';
import { formatMoney, isLiability } from '../utils/money';
import { Card, CardContent } from '@/components/ui/card';

// "Where is my money?" (assets by type) and "What do I owe?" (liabilities by account).
export default function Breakdown() {
  const accounts = useWalletStore((s) => s.accounts);
  const hidden = useWalletStore((s) => s.hideBalances);
  const money = (n) => (hidden ? '••••' : formatMoney(n));

  const { assetRows, debts } = useMemo(() => {
    const assets = accounts.filter((a) => !isLiability(a));
    const total = assets.reduce((sum, a) => sum + a.balance, 0);
    const assetRows = ACCOUNT_TYPES.filter((t) => !t.liability)
      .map((t) => {
        const amount = assets.filter((a) => a.type === t.id).reduce((sum, a) => sum + a.balance, 0);
        return { ...t, amount, pct: total ? (amount / total) * 100 : 0 };
      })
      .filter((r) => r.amount > 0)
      .sort((a, b) => b.amount - a.amount);
    const debts = accounts.filter((a) => isLiability(a) && a.balance > 0).sort((a, b) => b.balance - a.balance);
    return { assetRows, debts };
  }, [accounts]);

  return (
    <Card className="gap-0 rounded-3xl py-0 shadow-sm" aria-label="Money breakdown">
      <CardContent className="space-y-5 p-5">
        <section className="space-y-4">
          <h2 className="type-section">Where your money is</h2>
          {assetRows.length === 0 ? (
            <p className="type-caption">Add an account with a balance to see the breakdown.</p>
          ) : (
            <ul className="space-y-3.5">
              {assetRows.map((r) => (
                <li key={r.id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-sm">
                    <span>{r.label}</span>
                    <b className="type-money">{money(r.amount)}</b>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-orange-400" style={{ width: `${r.pct}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3 border-t pt-5">
          <h2 className="type-section">What you owe</h2>
          {debts.length === 0 ? (
            <p className="type-caption">No outstanding credit card or loan balances.</p>
          ) : (
            <ul className="space-y-2.5">
              {debts.map((d) => (
                <li key={d.id} className="flex items-baseline justify-between text-sm">
                  <span>
                    {d.name}
                    <span className="type-caption"> · {ACCOUNT_TYPES.find((t) => t.id === d.type)?.label}</span>
                  </span>
                  <b className="type-money text-destructive">{money(d.balance)}</b>
                </li>
              ))}
            </ul>
          )}
        </section>
      </CardContent>
    </Card>
  );
}
