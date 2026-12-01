import { useState } from 'react';
import { Wallet } from 'lucide-react';
import { useWalletStore } from '../store/useWalletStore';
import { cn } from '@/lib/utils';
import CardSkin from './CardSkin';

export default function WalletGrid({ accounts, onSelect, canReorder }) {
  const view = useWalletStore((s) => s.view);
  const hidden = useWalletStore((s) => s.hideBalances);
  const allAccounts = useWalletStore((s) => s.accounts);
  const moveAccount = useWalletStore((s) => s.moveAccount);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);

  if (accounts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-16 text-center">
        <div className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
          <Wallet className="size-7" />
        </div>
        <p className="type-section">No accounts here yet</p>
        <p className="type-caption">Use “Add account” to create your first wallet.</p>
      </div>
    );
  }

  // Reorder against the FULL list so a filtered view can't corrupt the order.
  const handleDrop = (targetId) => {
    if (dragId && dragId !== targetId) {
      moveAccount(
        allAccounts.findIndex((a) => a.id === dragId),
        allAccounts.findIndex((a) => a.id === targetId)
      );
    }
    setDragId(null);
    setOverId(null);
  };

  return (
    <div
      className={cn(
        view === 'grid'
          ? 'grid grid-cols-1 gap-4 min-[520px]:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] sm:gap-5 2xl:grid-cols-[repeat(auto-fill,minmax(330px,1fr))]'
          : 'flex flex-col gap-3'
      )}
    >
      {accounts.map((a) => (
        <div
          key={a.id}
          draggable={canReorder}
          onDragStart={() => setDragId(a.id)}
          onDragOver={(e) => { e.preventDefault(); setOverId(a.id); }}
          onDragEnd={() => { setDragId(null); setOverId(null); }}
          onDrop={() => handleDrop(a.id)}
          className={cn(
            'rounded-2xl transition',
            dragId === a.id && 'opacity-40',
            overId === a.id && dragId !== a.id && 'scale-[1.02] outline-2 outline-offset-4 outline-dashed outline-primary'
          )}
        >
          <button
            type="button"
            onClick={() => onSelect(a)}
            aria-label={`Edit ${a.name}`}
            className="group block w-full rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <div className="transition-transform group-hover:-translate-y-0.5">
              <CardSkin account={a} hidden={hidden} compact={view === 'list'} />
            </div>
          </button>
        </div>
      ))}
    </div>
  );
}
