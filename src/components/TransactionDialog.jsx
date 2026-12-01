import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { ArrowLeftRight, CalendarIcon, TrendingDown, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { useWalletStore } from '../store/useWalletStore';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/categories';
import { applyTransaction } from '../utils/ledger';
import { formatMoney, isLiability } from '../utils/money';
import { toISODate } from '../utils/dates';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import AutoHideScroll from './AutoHideScroll';

const TYPES = [
  { id: 'expense', label: 'Expense', icon: TrendingDown },
  { id: 'income', label: 'Income', icon: TrendingUp },
  { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
];

const ACCOUNT_LABEL = {
  expense: 'Paid with',
  income: 'Deposit to',
  transfer: 'From account',
};

const accountOption = (a) =>
  `${a.name} · ${isLiability(a) ? 'owed ' : ''}${formatMoney(a.balance)}`;

/**
 * Record an expense, income or transfer.
 * Credit cards / loans are accounts too: an expense on one increases what you owe,
 * and a transfer TO one is a payment.
 * `initial` pre-fills the form (e.g. "Make payment" from a credit card).
 */
export default function TransactionDialog({ initial = {}, onClose }) {
  const accounts = useWalletStore((s) => s.accounts);
  const addTransaction = useWalletStore((s) => s.addTransaction);

  const [type, setType] = useState(initial.type ?? 'expense');
  const [amount, setAmount] = useState('');
  // Default to a real asset account (never the liability being paid), so "Make payment" works in one click.
  const defaultAccountId =
    accounts.find((a) => a.id !== initial.toAccountId && !isLiability(a))?.id ??
    accounts.find((a) => a.id !== initial.toAccountId)?.id ??
    '';
  const [accountId, setAccountId] = useState(initial.accountId ?? defaultAccountId);
  const [toAccountId, setToAccountId] = useState(initial.toAccountId ?? '');
  const [category, setCategory] = useState('food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date());
  const [dateOpen, setDateOpen] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const changeType = (next) => {
    if (!next) return;
    setType(next);
    setCategory(next === 'income' ? 'salary' : 'food');
    setSubmitError('');
  };

  const input = { type, amount: Number(amount), accountId, toAccountId, category, note, date: toISODate(date) };

  // Live preview: run the real ledger rules on a copy, show the result or the reason it would fail.
  const preview = useMemo(() => {
    if (!(Number(amount) > 0)) return null;
    try {
      return { effects: applyTransaction(accounts, input).transaction.effects };
    } catch (e) {
      return { error: e.message };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts, type, amount, accountId, toAccountId]);

  const submit = (e) => {
    e.preventDefault();
    try {
      addTransaction(input);
      toast.success(`${TYPES.find((t) => t.id === type).label} recorded`);
      onClose();
    } catch (err) {
      setSubmitError(err.message);
    }
  };

  const noAccounts = accounts.length === 0;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <AutoHideScroll className="max-h-[92vh]">
        <form onSubmit={submit} className="space-y-4 p-6">
          <DialogHeader>
            <DialogTitle className="type-title">Add transaction</DialogTitle>
            <DialogDescription className="type-caption">
              Balances update automatically, and you can see exactly where the money moved.
            </DialogDescription>
          </DialogHeader>

          {noAccounts ? (
            <p className="type-body text-muted-foreground">Add an account first, then record transactions against it.</p>
          ) : (
            <>
              <ToggleGroup type="single" variant="outline" value={type} onValueChange={changeType} className="w-full" aria-label="Transaction type">
                {TYPES.map(({ id, label, icon: Icon }) => (
                  <ToggleGroupItem key={id} value={id} className="flex-1 gap-1.5">
                    <Icon /> {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>

              <div className="space-y-1.5">
                <Label htmlFor="tx-amount" className="type-label">Amount</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-muted-foreground">₱</span>
                  <Input
                    id="tx-amount"
                    className="num h-12 pl-8 text-2xl font-bold"
                    type="number" inputMode="decimal" min="0" step="0.01" placeholder="0.00" autoFocus
                    value={amount} onChange={(e) => { setAmount(e.target.value); setSubmitError(''); }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="type-label">{ACCOUNT_LABEL[type]}</Label>
                <Select value={accountId} onValueChange={(v) => { setAccountId(v); if (v === toAccountId) setToAccountId(''); }}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Choose account" /></SelectTrigger>
                  <SelectContent>
                    {accounts.map((a) => <SelectItem key={a.id} value={a.id}>{accountOption(a)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              {type === 'transfer' && (
                <div className="space-y-1.5">
                  <Label className="type-label">To account (pick a credit card or loan to make a payment)</Label>
                  <Select value={toAccountId} onValueChange={setToAccountId}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Choose account" /></SelectTrigger>
                    <SelectContent>
                      {accounts.filter((a) => a.id !== accountId).map((a) => (
                        <SelectItem key={a.id} value={a.id}>{accountOption(a)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {type !== 'transfer' && (
                  <div className="space-y-1.5">
                    <Label className="type-label">Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            <c.icon style={{ color: c.color }} /> {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className={type === 'transfer' ? 'col-span-2 space-y-1.5' : 'space-y-1.5'}>
                  <Label className="type-label">Date</Label>
                  <Popover open={dateOpen} onOpenChange={setDateOpen}>
                    <PopoverTrigger asChild>
                      <Button type="button" variant="outline" className="w-full justify-start font-normal">
                        <CalendarIcon /> {format(date, 'MMM d, yyyy')}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(d) => { if (d) { setDate(d); setDateOpen(false); } }}
                        disabled={{ after: new Date() }}
                        defaultMonth={date}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tx-note" className="type-label">Note (optional)</Label>
                <Input id="tx-note" maxLength={80} placeholder="e.g. Lunch at Jollibee" value={note} onChange={(e) => setNote(e.target.value)} />
              </div>

              {preview?.effects && (
                <div className="space-y-1 rounded-xl border bg-muted/50 p-3">
                  <p className="type-label">What will happen</p>
                  {preview.effects.map((e) => (
                    <p key={e.accountId} className="type-body num">
                      <b>{e.name}</b>: {e.liability && 'owed '}{formatMoney(e.before)} → <b>{formatMoney(e.after)}</b>
                    </p>
                  ))}
                </div>
              )}
              {(preview?.error || submitError) && (
                <p className="type-body font-medium text-destructive" role="alert">{submitError || preview.error}</p>
              )}
            </>
          )}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={noAccounts || !preview?.effects}>Save transaction</Button>
          </DialogFooter>
        </form>
        </AutoHideScroll>
      </DialogContent>
    </Dialog>
  );
}
