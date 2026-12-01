import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

// A scroll container whose scrollbar appears while scrolling and fades out ~1s after you stop.
export default function AutoHideScroll({ className, children }) {
  const [scrolling, setScrolling] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const onScroll = () => {
    setScrolling(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setScrolling(false), 1000);
  };

  return (
    <div className={cn('autohide-scroll', className)} data-scrolling={scrolling} onScroll={onScroll}>
      {children}
    </div>
  );
}
