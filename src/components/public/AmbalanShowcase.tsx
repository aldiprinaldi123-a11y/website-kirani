'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Shield } from 'lucide-react';
import { AMBALAN_LIST } from '@/data/ambalan-profile';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

export function AmbalanShowcase() {
  const [activeId, setActiveId] = useState<'Ki Hajar' | 'R.A Kartini'>('Ki Hajar');
  const current = AMBALAN_LIST.find((item) => item.id === activeId) ?? AMBALAN_LIST[0];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-5">
        <h2 className="font-heading text-[28px] font-bold leading-tight text-[var(--page-ink)] sm:text-[38px]">
          Dua Satuan, Satu Semangat Penegak
        </h2>
        <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-[var(--page-ink-2)] sm:text-base">
          Pilih satuan untuk melihat semboyan, fokus pembinaan, serta nilai utama
          masing-masing ambalan.
        </p>

        <div
          className="mt-6 flex flex-col gap-2.5"
          role="tablist"
          aria-label="Pilih Ambalan"
        >
          {AMBALAN_LIST.map((ambalan) => {
            const active = ambalan.id === activeId;
            return (
              <button
                key={ambalan.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(ambalan.id)}
                className={cn(
                  'relative flex items-center justify-between rounded-2xl border px-5 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400',
                  active
                    ? 'border-secondary-400 text-primary-900'
                    : 'border-[var(--page-rule)] bg-[var(--page-surface)] text-[var(--page-ink)] hover:border-secondary-400/60'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="ambalan-tab"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    className="absolute inset-0 rounded-[15px] bg-secondary-400"
                  />
                )}
                <div className="relative z-10">
                  <p className="font-heading text-base font-bold">{ambalan.name}</p>
                  <p
                    className={cn(
                      'mt-0.5 text-xs font-medium',
                      active ? 'text-primary-800' : 'text-[var(--page-ink-2)]'
                    )}
                  >
                    {ambalan.genderLabel} · {ambalan.gudepNumber}
                  </p>
                </div>
                <Shield
                  className={cn(
                    'relative z-10 h-5 w-5 shrink-0',
                    active ? 'text-primary-800' : 'text-[var(--page-ink-accent)]'
                  )}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="folder-card p-6 sm:p-8">
          <span className="folder-tab">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-secondary-400 text-primary-900">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            {current.gudepNumber}
          </span>
          <span className="texture-hatch" aria-hidden="true" />

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <Badge variant={current.id === 'Ki Hajar' ? 'primary' : 'secondary'}>
                {current.genderLabel}
              </Badge>

              <h3 className="mt-4 font-heading text-2xl font-bold text-primary-600 sm:text-[30px]">
                {current.name}
              </h3>

              <blockquote className="mt-4 border-l-[3px] border-secondary-500 pl-4 font-heading text-base italic text-neutral-800 sm:text-lg">
                &ldquo;{current.tagline}&rdquo;
              </blockquote>

              <p className="mt-5 max-w-[65ch] text-sm leading-relaxed text-neutral-600 sm:text-base">
                {current.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-neutral-200 pt-5 pr-12 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                    Fokus Pembinaan
                  </p>
                  <p className="mt-1 text-sm font-medium text-neutral-800">
                    {current.focus}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                    Nilai Utama
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {current.values.map((val) => (
                      <Badge key={val} variant="neutral">
                        {val}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <Link
            href="/profil#pengurus"
            className="folder-corner"
            aria-label="Lihat Struktur Pengurus"
          >
            <span>
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
