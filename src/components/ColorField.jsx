import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const PALETTE = [
  '#6a1fd0', '#2a1250', '#0b6ef0', '#0a2f8f', '#5ec8ff', '#3a6cf0',
  '#d6246e', '#6b0f3a', '#d6242e', '#ff6b6b', '#ff9a1f', '#f0501a',
  '#f7d56b', '#c98a12', '#9fe870', '#1faa6b', '#0b4d3a', '#2b2b33',
  '#050507', '#ffffff',
];
const HEX = /^#[0-9a-f]{6}$/i;

/** Color picker built from shadcn Popover + Input (the native color popup can't be styled). */
export default function ColorField({ id, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  const commit = (v) => {
    const hex = v.startsWith('#') ? v : `#${v}`;
    setDraft(hex);
    if (HEX.test(hex)) onChange(hex.toLowerCase());
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button id={id} type="button" variant="outline" className="w-full justify-start gap-2 font-normal">
          <span className="size-4 rounded-full ring-1 ring-black/15" style={{ background: value }} />
          <span className="num uppercase">{value}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 space-y-3 p-3">
        <div className="grid grid-cols-5 gap-2">
          {PALETTE.map((c) => (
            <button
              type="button"
              key={c}
              aria-label={c}
              onClick={() => { onChange(c); setOpen(false); }}
              className={cn(
                'size-8 rounded-full ring-1 ring-black/15 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-ring',
                c === value && 'ring-2 ring-primary ring-offset-2'
              )}
              style={{ background: c }}
            />
          ))}
        </div>
        <Input
          value={draft}
          maxLength={7}
          spellCheck={false}
          aria-label="Hex color"
          placeholder="#6a1fd0"
          className="num h-9"
          onChange={(e) => commit(e.target.value)}
        />
      </PopoverContent>
    </Popover>
  );
}
