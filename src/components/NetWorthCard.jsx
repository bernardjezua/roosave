import { Eye, EyeOff } from 'lucide-react';
import { useWalletStore } from '../store/useWalletStore';
import { computeTotals, formatMoney } from '../utils/money';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function NetWorthCard() {
  const accounts = useWalletStore((s) => s.accounts);
  const hidden = useWalletStore((s) => s.hideBalances);
  const toggleHide = useWalletStore((s) => s.toggleHideBalances);

  const { assets, liabilities, net } = computeTotals(accounts);
  const show = (n) => (hidden ? '••••••' : formatMoney(n));

  return (
    <Card className="gap-0 rounded-3xl border-0 bg-gradient-to-br from-[#6a1fd0] to-[#2a1250] py-0 text-white shadow-xl shadow-primary/25">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <span className="type-eyebrow text-white/80">Total net balance</span>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/15 hover:text-white"
            onClick={toggleHide}
            aria-label={hidden ? 'Show balances' : 'Hide balances'}
          >
            {hidden ? <EyeOff /> : <Eye />}
          </Button>
        </div>

        <div className={cn('type-money break-words text-4xl', net < 0 && 'text-red-300')}>{show(net)}</div>

        <div className="grid grid-cols-2 gap-2.5">
          {[['Assets', assets], ['Liabilities', liabilities]].map(([label, value]) => (
            <div key={label} className="min-w-0 rounded-2xl border border-white/20 bg-white/15 p-3">
              <div className="text-xs text-white/80">{label}</div>
              <div className="type-money truncate text-sm">{show(value)}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-white/70">{accounts.length} {accounts.length === 1 ? 'account' : 'accounts'}</p>
      </CardContent>
    </Card>
  );
}
