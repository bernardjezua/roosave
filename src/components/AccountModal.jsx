import { useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useWalletStore } from '../store/useWalletStore';
import {
  ACCOUNT_TYPES, BRAND_PRESETS, DEFAULT_SKIN, GRADIENTS, NETWORKS, PATTERNS, PRESET_GROUPS,
} from '../data/presets';
import { CARD_IMAGES, resolveSkinImage } from '../data/cardImages';
import { fileToCardDataUrl } from '../utils/image';
import { cn } from '@/lib/utils';
import CardSkin from './CardSkin';
import ColorField from './ColorField';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import TransactionRow from './TransactionRow';
import AutoHideScroll from './AutoHideScroll';
import { isLiability } from '../utils/money';

const blank = { name: '', type: 'ewallet', balance: '', skin: { ...DEFAULT_SKIN } };

// Small wrapper so every dropdown in the form is the same shadcn Select.
function OptionSelect({ id, value, onChange, options }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function Field({ label, htmlFor, className, children }) {
  return (
    <div className={cn('min-w-0 space-y-1.5', className)}>
      <Label htmlFor={htmlFor} className="type-label">{label}</Label>
      {children}
    </div>
  );
}

export default function AccountModal({ account, onClose, onAddTransaction }) {
  const isEdit = Boolean(account);
  const { addAccount, saveAccount, deleteAccount } = useWalletStore.getState();
  const allTransactions = useWalletStore((s) => s.transactions);
  const recent = account
    ? allTransactions.filter((t) => t.effects.some((e) => e.accountId === account.id)).slice(0, 5)
    : [];
  const [form, setForm] = useState(
    isEdit ? { ...account, balance: String(account.balance), skin: { ...account.skin } } : blank
  );
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setSkin = (patch) => setForm((f) => ({ ...f, skin: { ...f.skin, ...patch } }));

  const applyPreset = (p) =>
    setForm((f) => ({
      ...f,
      name: p.name,
      type: p.type,
      // imageKey points at src/assets/cards/<id>.* when such a file exists.
      skin: { ...p.skin, imageKey: CARD_IMAGES[p.id] ? p.id : '', image: '' },
    }));

  const onImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setSkin({ image: await fileToCardDataUrl(file), imageKey: '' });
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const save = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const balance = Number(form.balance === '' ? 0 : form.balance);
    if (!name) return setError('Please give this account a name.');
    if (!Number.isFinite(balance) || balance < 0) return setError('Balance must be 0 or more.');
    const data = { name, type: form.type, balance, skin: form.skin };
    if (isEdit) saveAccount(account.id, data);
    else addAccount(data);
    toast.success(isEdit ? 'Changes saved' : `${name} added`);
    onClose();
  };

  const remove = () => {
    deleteAccount(account.id);
    toast.success(`${account.name} deleted`);
    onClose();
  };

  const preview = { ...form, balance: Number(form.balance) || 0 };
  const hasImage = Boolean(resolveSkinImage(form.skin));

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
          <AutoHideScroll className="max-h-[92vh]">
          <form onSubmit={save} className="space-y-4 p-6">
            <DialogHeader>
              <DialogTitle className="type-title">{isEdit ? 'Edit account' : 'Add account'}</DialogTitle>
              <DialogDescription className="type-caption">
                {isEdit ? 'Update the balance or restyle the card.' : 'Pick a preset or build your own card.'}
              </DialogDescription>
            </DialogHeader>

            <div className="mx-auto w-full max-w-xs"><CardSkin account={preview} /></div>

            {!isEdit && (
              <div className="space-y-1.5">
                <Label className="type-label">Quick start</Label>
                <Select value="" onValueChange={(id) => applyPreset(BRAND_PRESETS.find((p) => p.id === id))}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Choose a bank, e-wallet or card…" /></SelectTrigger>
                  <SelectContent className="max-h-72">
                    {PRESET_GROUPS.map((g) => (
                      <SelectGroup key={g.label}>
                        <SelectLabel>{g.label}</SelectLabel>
                        {g.items.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            <span className="size-3.5 rounded-full" style={{ background: `linear-gradient(135deg, ${p.skin.c1}, ${p.skin.c2})` }} />
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
                <p className="type-caption">You can add as many banks and wallets as you like, including several of the same kind.</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Name" htmlFor="acc-name">
                <Input id="acc-name" value={form.name} maxLength={30} placeholder="e.g. GCash" autoFocus onChange={(e) => set({ name: e.target.value })} />
              </Field>
              <Field label="Type" htmlFor="acc-type">
                <OptionSelect id="acc-type" value={form.type} onChange={(type) => set({ type })} options={ACCOUNT_TYPES} />
              </Field>
            </div>

            <Field label={isLiability(form) ? 'Amount owed (₱)' : 'Balance (₱)'} htmlFor="acc-bal">
              <Input id="acc-bal" className="num" type="number" inputMode="decimal" min="0" step="0.01" placeholder="0.00" value={form.balance} onChange={(e) => set({ balance: e.target.value })} />
            </Field>

            {isEdit && (
              <div className="space-y-2 rounded-2xl border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="type-section">Activity</h3>
                  <div className="flex gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => onAddTransaction({ type: 'expense', accountId: account.id })}>
                      Add expense
                    </Button>
                    {isLiability(account) && (
                      <Button type="button" size="sm" onClick={() => onAddTransaction({ type: 'transfer', toAccountId: account.id })}>
                        Make payment
                      </Button>
                    )}
                  </div>
                </div>
                {recent.length === 0 ? (
                  <p className="type-caption">No transactions for this account yet.</p>
                ) : (
                  <div className="divide-y">
                    {recent.map((tx) => <TransactionRow key={tx.id} tx={tx} showBalances={false} />)}
                  </div>
                )}
                <p className="type-caption">Editing the balance below is saved to the history as an adjustment.</p>
              </div>
            )}

            <h3 className="type-section pt-2">Customize skin</h3>

            <div className="space-y-1.5">
              <Label className="type-label">Card image (optional)</Label>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="outline" size="sm" asChild>
                  <label className="cursor-pointer">
                    <ImagePlus /> Upload image
                    <input type="file" accept="image/*" hidden onChange={onImage} />
                  </label>
                </Button>
                {hasImage && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setSkin({ image: '', imageKey: '' })}>
                    <X /> Remove image
                  </Button>
                )}
                <span className="type-caption">Use your own card photo instead of the gradient.</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="type-label">Gradient</Label>
              <div className="flex flex-wrap gap-2">
                {GRADIENTS.map((g) => {
                  const active = form.skin.c1 === g.c1 && form.skin.c2 === g.c2;
                  return (
                    <button
                      type="button"
                      key={g.name}
                      title={g.name}
                      aria-label={`${g.name} gradient`}
                      aria-pressed={active}
                      onClick={() => setSkin({ c1: g.c1, c2: g.c2 })}
                      className={cn('size-9 rounded-full ring-1 ring-black/10 transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-ring', active && 'ring-2 ring-primary ring-offset-2')}
                      style={{ background: `linear-gradient(135deg, ${g.c1}, ${g.c2})` }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Color 1" htmlFor="c1"><ColorField id="c1" value={form.skin.c1} onChange={(c1) => setSkin({ c1 })} /></Field>
              <Field label="Color 2" htmlFor="c2"><ColorField id="c2" value={form.skin.c2} onChange={(c2) => setSkin({ c2 })} /></Field>
            </div>

            <Field label={`Angle (${form.skin.angle}°)`} htmlFor="angle">
              <Slider id="angle" min={0} max={360} step={1} value={[form.skin.angle]} onValueChange={([angle]) => setSkin({ angle })} className="py-2" />
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label="Pattern" htmlFor="pattern">
                <OptionSelect id="pattern" value={form.skin.pattern} onChange={(pattern) => setSkin({ pattern })} options={PATTERNS} />
              </Field>
              <Field label="Card network" htmlFor="network">
                <OptionSelect id="network" value={form.skin.network} onChange={(network) => setSkin({ network })} options={NETWORKS} />
              </Field>
              <Field label="Text" htmlFor="text">
                <OptionSelect id="text" value={form.skin.text} onChange={(text) => setSkin({ text })} options={[{ id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }]} />
              </Field>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox id="chip" checked={form.skin.chip} onCheckedChange={(v) => setSkin({ chip: v === true })} />
              <Label htmlFor="chip" className="type-body font-normal">Show card chip</Label>
            </div>

            {error && <p className="type-body font-medium text-destructive" role="alert">{error}</p>}

            <DialogFooter className="gap-2 pt-2 sm:justify-between">
              {isEdit ? (
                <Button type="button" variant="ghost" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setConfirmDelete(true)}>
                  <Trash2 /> Delete
                </Button>
              ) : <span />}
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                <Button type="submit">{isEdit ? 'Save changes' : 'Add account'}</Button>
              </div>
            </DialogFooter>
          </form>
          </AutoHideScroll>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{account?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>This removes the account and its balance from your wallet.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={remove}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
