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
    href: 'https://www.youtube.com/@pramuka_smkn1soreang',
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
    <div className="zine-card px-4 py-10 text-center sm:px-8 sm:py-14">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1F5A36]">
        Kanal Resmi
      </p>
      <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-[#0A130D] sm:text-3xl">
        Ikuti Kegiatan Kami
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#4A524D]">
        Arahkan kursor ke salah satu tautan untuk melihat pratinjau kanal resmi Pramuka
        SMKN 1 Soreang.
      </p>

      <div className="mt-12 flex flex-wrap items-center justify-center gap-3 sm:gap-5">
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
                'relative inline-flex flex-col items-center border-[1.5px] border-transparent px-5 py-3 transition-opacity duration-200 hover:border-[#0A130D] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400',
                isDimmed ? 'opacity-40' : 'opacity-100'
              )}
            >
              {/* Floating Print-Zine badge preview */}
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
                  isHovered ? 'opacity-100' : 'opacity-0'
                )}
                style={{
                  transform: isHovered
                    ? `translate(-50%, -10px) rotate(${rotation}deg) scale(1)`
                    : 'translate(-50%, 6px) rotate(0deg) scale(0.85)',
                }}
              >
                <span
                  className={cn(
                    'flex h-12 w-12 items-center justify-center border-[2px] border-[#0A130D] shadow-[4px_4px_0_#0A130D]',
                    item.badgeClass,
                    poppedId === item.id && 'social-pop-anim'
                  )}
                >
                  <Icon className="h-6 w-6" />
                </span>
              </span>

              <span className="font-heading text-xl font-bold text-[#0A130D] sm:text-2xl">
                {item.label}
              </span>
              <span className="mt-0.5 text-xs font-medium text-[#4A524D]">
                {item.handle}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
