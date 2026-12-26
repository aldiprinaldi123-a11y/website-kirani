'use client';

import React, { useState } from 'react';
import { Instagram, Mail, Music2, Youtube } from 'lucide-react';
import { SCHOOL_INFO } from '@/data/ambalan-profile';
import { cn } from '@/lib/utils';

interface SocialItem {
  id: string;
  label: string;
  handle: string;
  href: string;
  icon: typeof Instagram;
  badgeClass: string;
  external?: boolean;
}

const SOCIAL_ITEMS: SocialItem[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: SCHOOL_INFO.instagram,
    href: 'https://instagram.com/pramuka_smkn1soreang',
    icon: Instagram,
    badgeClass: 'bg-secondary-400 text-primary-900 border-secondary-300',
    external: true,
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    handle: '@pramuka_smkn1soreang',
    href: 'https://tiktok.com/@pramuka_smkn1soreang',
    icon: Music2,
    badgeClass: 'bg-primary-500 text-on-primary border-primary-300',
    external: true,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: 'Pramuka SMKN 1 Soreang',
    href: 'https://youtube.com',
    icon: Youtube,
    badgeClass: 'bg-danger text-on-primary border-danger',
    external: true,
  },
  {
    id: 'email',
    label: 'Email',
    handle: SCHOOL_INFO.email,
    href: `mailto:${SCHOOL_INFO.email}`,
    icon: Mail,
    badgeClass: 'bg-primary-600 text-secondary-300 border-primary-400',
  },
];

export function SocialLinksPreview() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [poppedId, setPoppedId] = useState<string | null>(null);

  const handleEnter = (id: string) => {
    setRotation(Number((Math.random() * 16 - 8).toFixed(1)));
    setHoveredId(id);
  };

  const handleClick = (id: string) => {
    setPoppedId(id);
    window.setTimeout(() => setPoppedId(null), 320);
  };

  return (
    <div className="rounded-[24px] border border-[var(--page-rule)] bg-[var(--page-surface)] px-4 py-12 text-center sm:px-8 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--page-ink-accent)]">
        Kanal Resmi
      </p>
      <h2 className="mt-2 font-heading text-2xl font-bold text-[var(--page-ink)] sm:text-3xl">
        Ikuti Kegiatan Kami
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--page-ink-2)]">
        Arahkan kursor ke salah satu tautan untuk melihat pratinjau kanal resmi Pramuka
        SMKN 1 Soreang.
      </p>

      <div className="mt-14 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
        {SOCIAL_ITEMS.map((item) => {
          const Icon = item.icon;
          const isHovered = hoveredId === item.id;
          const isDimmed = hoveredId !== null && hoveredId !== item.id;

          return (
            <a
              key={item.id}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              onMouseEnter={() => handleEnter(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => handleEnter(item.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => handleClick(item.id)}
              className={cn(
                'relative inline-flex flex-col items-center rounded-xl px-5 py-3 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400',
                isDimmed ? 'opacity-40' : 'opacity-100'
              )}
            >
              {/* Floating 3D badge preview */}
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
                  isHovered ? 'opacity-100' : 'opacity-0'
                )}
                style={{
                  transform: isHovered
                    ? `translate(-50%, -10px) rotate(${rotation}deg) scale(1)`
                    : 'translate(-50%, 6px) rotate(0deg) scale(0.85)',
                  filter: isHovered ? 'blur(0px)' : 'blur(2px)',
                }}
              >
                <span
                  className={cn(
                    'flex h-14 w-14 items-center justify-center rounded-2xl border shadow-xl',
                    item.badgeClass,
                    poppedId === item.id && 'social-pop-anim'
                  )}
                >
                  <Icon className="h-7 w-7" />
                </span>
              </span>

              <span className="font-heading text-xl font-bold text-[var(--page-ink)] sm:text-2xl">
                {item.label}
              </span>
              <span className="mt-0.5 text-xs font-medium text-[var(--page-ink-2)]">
                {item.handle}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
