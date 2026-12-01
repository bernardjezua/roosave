import { useMemo, useState } from 'react';
import { Plus, ReceiptText } from 'lucide-react';
import { toast } from 'sonner';
import { useWalletStore } from '../store/useWalletStore';
import { groupByDate } from '../utils/stats';
import { dayHeading } from '../utils/dates';
import TransactionRow from './TransactionRow';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const TYPE_FILTERS = [
  { id: 'all', label: 'All types' },
  { id: 'expense', label: 'Expenses' },
  { id: 'income', label: 'Income' },
  { id: 'transfer', label: 'Transfers & payments' },
  { id: 'adjustment', label: 'Adjustments' },
];

export default function TransactionList({ onAdd }) {
  const accounts = useWalletStore((s) => s.accounts);
  const transactions = useWalletStore((s) => s.transactions);
  const hidden = useWalletStore((s) => s.hideBalances);
  const deleteTransaction = useWalletStore((s) => s.deleteTransaction);
  const [accountFilter, setAccountFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [pending, setPending] = useState(null);

  const groups = useMemo(() => {
    const filtered = transactions.filter(
      (t) =>
        (typeFilter === 'all' || t.type === typeFilter) &&
        (accountFilter === 'all' || t.effects.some((e) => e.accountId === accountFilter))
    );
    return groupByDate(filtered);
  }, [transactions, accountFilter, typeFilter]);

  const confirmDelete = () => {
    try {
      deleteTransaction(pending.id);
      toast.success('Transaction deleted and balances restored');
    } catch (err) {
      toast.error(err.message);
    }
    setPending(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="type-caption">{transactions.length} transaction{transactions.length === 1 ? '' : 's'} recorded</p>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={accountFilter} onValueChange={setAccountFilter}>
            <SelectTrigger className="w-[170px]" aria-label="Filter by account"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All accounts</SelectItem>
              {accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]" aria-label="Filter by type"><SelectValue /></SelectTrigger>
            <SelectContent>
              {TYPE_FILTERS.map((t) => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <div className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
            <ReceiptText className="size-7" />
          </div>
          <p className="type-section">No transactions to show</p>
          <p className="type-caption">Record an expense to see where your money goes.</p>
          <Button className="mt-2" onClick={onAdd}><Plus /> Add transaction</Button>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.date} aria-label={dayHeading(g.date)}>
            <h3 className="type-eyebrow mb-1 text-muted-foreground">{dayHeading(g.date)}</h3>
            <Card className="gap-0 rounded-2xl py-0 shadow-sm">
              <CardContent className="divide-y px-4">
                {g.items.map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} hidden={hidden} onDelete={setPending} />
                ))}
              </CardContent>
            </Card>
          </section>
        ))
      )}

      <AlertDialog open={Boolean(pending)} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              Its effect on your balances will be undone, so the money goes back to where it came from.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
