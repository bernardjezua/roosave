import { useMemo, useState } from 'react';
import { ArrowLeftRight, LayoutGrid, List, Plus } from 'lucide-react';
import { useWalletStore } from './store/useWalletStore';
import { ACCOUNT_TYPES } from './data/presets';
import RooLogo from './components/RooLogo';
import NetWorthCard from './components/NetWorthCard';
import SpendingSummary from './components/SpendingSummary';
import Breakdown from './components/Breakdown';
import WalletGrid from './components/WalletGrid';
import TransactionList from './components/TransactionList';
import AccountModal from './components/AccountModal';
import TransactionDialog from './components/TransactionDialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Toaster } from '@/components/ui/sonner';

export default function App() {
  const accounts = useWalletStore((s) => s.accounts);
  const view = useWalletStore((s) => s.view);
  const setView = useWalletStore((s) => s.setView);
  const [tab, setTab] = useState('wallets');
  const [filter, setFilter] = useState('all');
  // `undefined` = closed, `null` = adding a new account, object = editing.
  const [editing, setEditing] = useState(undefined);
  // `undefined` = closed, otherwise the prefill for the transaction dialog.
  const [txDialog, setTxDialog] = useState(undefined);

  const visible = useMemo(
    () => (filter === 'all' ? accounts : accounts.filter((a) => a.type === filter)),
    [accounts, filter]
  );

  // Open the transaction dialog from inside the account dialog (e.g. "Make payment").
  const openTransaction = (initial = {}) => {
    setEditing(undefined);
    setTxDialog(initial);
  };

  return (
    <div className="mx-auto max-w-[1480px] px-4 pb-16 pt-5 sm:px-6 lg:px-8 lg:pt-8">
      <header className="mb-5 flex items-center justify-between gap-3 lg:mb-7">
        <div className="flex items-center gap-3">
          <RooLogo size={44} />
          <div>
            <span className="type-eyebrow text-muted-foreground">RooSave</span>
            <h1 className="type-title leading-tight">Wallet</h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="lg" variant="outline" className="rounded-full" onClick={() => openTransaction()}>
            <ArrowLeftRight /> <span className="sr-only sm:not-sr-only">Add transaction</span>
          </Button>
          <Button size="lg" className="rounded-full" onClick={() => setEditing(null)}>
            <Plus /> <span className="sr-only sm:not-sr-only">Add account</span>
          </Button>
        </div>
      </header>

      {/* One column on phones, sidebar + main area on wide screens. */}
      <div className="grid items-start gap-5 lg:grid-cols-[360px_1fr] lg:gap-8">
        {/* On phones the sidebar dissolves (`contents`) so the wallets can sit right under the net-worth card. */}
        <aside className="contents lg:sticky lg:top-8 lg:flex lg:flex-col lg:gap-4">
          <div className="order-1 lg:order-none"><NetWorthCard /></div>
          <div className="order-3 lg:order-none"><SpendingSummary /></div>
          <div className="order-4 lg:order-none"><Breakdown /></div>
        </aside>

        <main className="order-2 min-w-0 lg:order-none">
          <Tabs value={tab} onValueChange={setTab} className="gap-4">
            <TabsList>
              <TabsTrigger value="wallets">Wallets</TabsTrigger>
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
            </TabsList>

            <TabsContent value="wallets" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="type-caption">
                  {filter === 'all' ? 'Drag a card to rearrange.' : 'Clear the filter to rearrange.'}
                </p>
                <div className="flex items-center gap-2">
                  <Select value={filter} onValueChange={setFilter}>
                    <SelectTrigger className="w-[160px]" aria-label="Filter by type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All types</SelectItem>
                      {ACCOUNT_TYPES.map((t) => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <ToggleGroup type="single" variant="outline" value={view} onValueChange={(v) => v && setView(v)} aria-label="View">
                    <ToggleGroupItem value="grid" aria-label="Grid view"><LayoutGrid /></ToggleGroupItem>
                    <ToggleGroupItem value="list" aria-label="List view"><List /></ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </div>
              <WalletGrid accounts={visible} onSelect={setEditing} canReorder={filter === 'all'} />
            </TabsContent>

            <TabsContent value="transactions">
              <TransactionList onAdd={() => openTransaction()} />
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {editing !== undefined && (
        <AccountModal
          key={editing?.id ?? 'new'}
          account={editing}
          onClose={() => setEditing(undefined)}
          onAddTransaction={openTransaction}
        />
      )}
      {txDialog !== undefined && <TransactionDialog initial={txDialog} onClose={() => setTxDialog(undefined)} />}
      <Toaster richColors position="bottom-center" />
    </div>
  );
}
