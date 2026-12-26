'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({ children, className, delay = 0, y = 12 }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  // Start visible on SSR so content is never blank before hydration or if JS fails
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.98) {
      return;
    }

    setHidden(true);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHidden(false);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: !hidden && delay ? `${delay * 1000}ms` : undefined,
        transform: hidden ? `translate3d(0, ${y}px, 0)` : 'translate3d(0, 0, 0)',
      }}
      className={cn(
        'transition-[opacity,transform] duration-300 ease-out will-change-[opacity,transform]',
        hidden ? 'opacity-0' : 'opacity-100',
        className
      )}
    >
      {children}
    </div>
  );
}
