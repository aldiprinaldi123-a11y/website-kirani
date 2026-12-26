'use client';

import { useCallback, useEffect, useState } from 'react';
import type React from 'react';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'kirani-theme';

interface ViewTransitionLike {
  ready: Promise<void>;
}

type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const isLight = document.documentElement.dataset.theme === 'light';
    setTheme(isLight ? 'light' : 'dark');
    setMounted(true);
  }, []);

  const applyTheme = useCallback((next: ThemeMode) => {
    if (next === 'light') {
      document.documentElement.dataset.theme = 'light';
    } else {
      delete document.documentElement.dataset.theme;
    }
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Abaikan bila localStorage tidak tersedia
    }
    setTheme(next);
  }, []);

  const toggleTheme = useCallback(
    (event?: React.MouseEvent<HTMLElement>) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const reduceMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const doc = document as DocumentWithVT;

      if (!doc.startViewTransition || reduceMotion) {
        applyTheme(next);
        return;
      }

      const x = event ? event.clientX : window.innerWidth / 2;
      const y = event ? event.clientY : 32;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      document.documentElement.style.setProperty('--reveal-x', `${x}px`);
      document.documentElement.style.setProperty('--reveal-y', `${y}px`);
      document.documentElement.style.setProperty('--reveal-r', `${endRadius}px`);

      doc.startViewTransition(() => {
        applyTheme(next);
      });
    },
    [applyTheme, theme]
  );

  return { theme, mounted, toggleTheme };
}
