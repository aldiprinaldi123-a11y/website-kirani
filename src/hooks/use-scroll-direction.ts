'use client';

import { useEffect, useRef, useState } from 'react';

interface ScrollDirectionState {
  scrolled: boolean;
  hidden: boolean;
}

export function useScrollDirection(): ScrollDirectionState {
  const [state, setState] = useState<ScrollDirectionState>({
    scrolled: false,
    hidden: false,
  });
  const lastYRef = useRef(0);
  const upFromRef = useRef<number | null>(null);

  useEffect(() => {
    lastYRef.current = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      const last = lastYRef.current;
      const scrolled = y > 36;
      let hidden = false;

      if (y < 90) {
        hidden = false;
        upFromRef.current = null;
      } else if (y > last) {
        hidden = true;
        upFromRef.current = null;
      } else if (y < last) {
        if (upFromRef.current === null) {
          upFromRef.current = last;
        }
        hidden = upFromRef.current - y <= 10;
      }

      lastYRef.current = y;
      setState((prev) =>
        prev.scrolled === scrolled && prev.hidden === hidden
          ? prev
          : { scrolled, hidden }
      );
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return state;
}
