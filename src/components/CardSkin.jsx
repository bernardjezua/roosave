import { cn } from '@/lib/utils';
import { formatMoney } from '../utils/money';
import { ACCOUNT_TYPES } from '../data/presets';
import { resolveSkinImage } from '../data/cardImages';
import { isLiability } from '../utils/money';

function Pattern({ id }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 10 };
  return (
    <svg
      className="pointer-events-none absolute inset-0 size-full opacity-[0.14]"
      viewBox="0 0 200 126"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
    >
      {id === 'rings' && (
        <g {...common}>
          <circle cx="160" cy="63" r="70" />
          <circle cx="160" cy="63" r="42" />
        </g>
      )}
      {id === 'waves' && (
        <g {...common} strokeWidth="8">
          <path d="M0 80 Q50 40 100 80 T200 80" />
          <path d="M0 105 Q50 65 100 105 T200 105" />
          <path d="M0 55 Q50 15 100 55 T200 55" />
        </g>
      )}
      {id === 'stripes' && (
        <g {...common} strokeWidth="12">
          <path d="M60 140 L160 -10" />
          <path d="M100 140 L200 -10" />
          <path d="M140 140 L240 -10" />
        </g>
      )}
      {id === 'dots' && (
        <g fill="currentColor">
          {Array.from({ length: 5 }).flatMap((_, r) =>
            Array.from({ length: 8 }).map((__, c) => (
              <circle key={`${r}-${c}`} cx={90 + c * 16} cy={20 + r * 22} r="3.5" />
            ))
          )}
        </g>
      )}
      {id === 'blob' && (
        <path fill="currentColor" d="M170 10 C210 20 215 70 185 100 C160 125 110 120 105 85 C100 55 130 0 170 10Z" />
      )}
    </svg>
  );
}

function Network({ id }) {
  if (id === 'visa') return <span className="text-xl font-extrabold italic tracking-tight">VISA</span>;
  if (id === 'mastercard')
    return (
      <span className="inline-flex" aria-label="Mastercard">
        <i className="size-6 rounded-full bg-[#eb001b]" />
        <i className="-ml-2.5 size-6 rounded-full bg-[#f79e1b] mix-blend-hard-light" />
      </span>
    );
  return null;
}

const SHELL = 'relative overflow-hidden rounded-2xl shadow-lg shadow-black/20 transition-transform';

/**
 * Renders one wallet "card". Used in the grid, the list view and the live
 * preview inside the editor dialog.
 */
export default function CardSkin({ account, hidden = false, compact = false }) {
  const { name, type, balance, skin } = account;
  const typeLabel = ACCOUNT_TYPES.find((t) => t.id === type)?.label ?? '';
  const amount = hidden ? '••••••' : formatMoney(balance);
  const image = resolveSkinImage(skin);

  // Real card artwork already contains the logo, chip and network, so only overlay the balance.
  // (The compact list row keeps the gradient version; an image would be cropped to a sliver.)
  if (image && !compact) {
    return (
      <div
        className={cn(SHELL, 'flex aspect-[1.586] flex-col justify-end bg-cover bg-center')}
        style={{ backgroundImage: `url("${image}")` }}
      >
        <div className="flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-6 text-white">
          <span className="truncate text-sm font-semibold">{name || 'Account'}</span>
          <span className="type-money text-base">{amount}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        SHELL,
        'flex flex-col justify-between p-4 sm:p-5',
        skin.text === 'dark' ? 'text-neutral-900' : 'text-white',
        compact ? 'min-h-[84px] gap-2' : 'aspect-[1.586]'
      )}
      style={{ background: `linear-gradient(${skin.angle}deg, ${skin.c1}, ${skin.c2})` }}
    >
      {skin.pattern !== 'none' && <Pattern id={skin.pattern} />}

      <div className="relative flex items-start justify-between gap-2">
        <span className="truncate text-lg font-bold tracking-tight">{name || 'Account name'}</span>
        <span className="whitespace-nowrap text-xs font-medium opacity-80">{typeLabel}</span>
      </div>

      {skin.chip && !compact && (
        <div className="relative h-7 w-10 rounded-md bg-gradient-to-br from-[#f5e3a1] to-[#c9a23d] ring-1 ring-black/20" />
      )}

      <div className="relative flex items-end justify-between gap-2">
        <div>
          <div className="type-eyebrow text-[10px] opacity-85">{isLiability({ type }) ? 'Amount owed' : 'Balance'}</div>
          <div className="type-money text-xl">{amount}</div>
        </div>
        {!compact && <Network id={skin.network} />}
      </div>
    </div>
  );
}
