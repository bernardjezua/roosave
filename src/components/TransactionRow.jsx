import { Trash2 } from 'lucide-react';
import { CATEGORY_BY_ID } from '../data/categories';
import { formatMoney } from '../utils/money';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

// Plain-language description of WHERE the money moved.
function describe(tx) {
  const [a, b] = tx.effects;
  switch (tx.type) {
    case 'expense':
      return a.liability ? `Charged to ${a.name}` : `Deducted from ${a.name}`;
    case 'income':
      return a.liability ? `Refunded to ${a.name}` : `Added to ${a.name}`;
    case 'transfer':
      return b?.liability ? `${a.name} paid ${b.name}` : `${a.name} → ${b?.name}`;
    default:
      return `${a.name} adjusted`;
  }
}

const AMOUNT_STYLE = {
  expense: 'text-red-600',
  income: 'text-emerald-600',
  transfer: 'text-indigo-600',
  adjustment: 'text-muted-foreground',
};
const SIGN = { expense: '−', income: '+', transfer: '', adjustment: '' };

export default function TransactionRow({ tx, hidden = false, onDelete, showBalances = true }) {
  const cat = CATEGORY_BY_ID[tx.category] ?? CATEGORY_BY_ID.other_expense;
  const Icon = cat.icon;
  const money = (n) => (hidden ? '••••' : formatMoney(n));

  return (
    <div className="group flex items-start gap-3 py-3">
      <div
        className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl"
        style={{ background: `${cat.color}1f`, color: cat.color }}
      >
        <Icon className="size-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-sm font-semibold">{tx.note || cat.label}</p>
          <p className={cn('type-money shrink-0 text-sm', AMOUNT_STYLE[tx.type])}>
            {SIGN[tx.type]}{money(tx.amount)}
          </p>
        </div>
        <p className="type-caption truncate">
          {cat.label} · {describe(tx)}
        </p>
        {showBalances && (
          <ul className="mt-1 space-y-0.5">
            {tx.effects.map((e) => (
              <li key={e.accountId} className="type-caption num">
                {e.name}: {e.liability && 'owed '}
                {money(e.before)} → <span className="font-medium text-foreground">{money(e.after)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {onDelete && (
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-muted-foreground opacity-100 hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          onClick={() => onDelete(tx)}
          aria-label={`Delete transaction ${tx.note || cat.label}`}
        >
          <Trash2 />
        </Button>
      )}
    </div>
  );
}
