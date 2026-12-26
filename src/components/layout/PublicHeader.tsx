'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Moon, Sun } from 'lucide-react';
import { useScrollDirection } from '@/hooks/use-scroll-direction';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/Sheet';

const NAV_ITEMS = [
  { href: '/', label: 'Beranda' },
  { href: '/profil', label: 'Profil' },
  { href: '/berita', label: 'Berita' },
  { href: '/galeri', label: 'Galeri' },
  { href: '/jadwal', label: 'Jadwal' },
  { href: '/kontak', label: 'Kontak' },
];

export function PublicHeader() {
  const pathname = usePathname();
  const { scrolled, hidden } = useScrollDirection();
  const { theme, mounted, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header
      className={cn(
        'fixed inset-x-3 top-3 z-50 mx-auto flex h-[64px] max-w-[1280px] items-center gap-4 rounded-full px-3 pl-5 transition-[transform,background-color,border-color] duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] will-change-transform sm:inset-x-6',
        scrolled
          ? 'border border-[var(--page-rule)] bg-[var(--glass)] shadow-[inset_0_1px_0_var(--line-hi),0_20px_40px_-22px_rgba(0,0,0,0.6)] backdrop-blur-sm'
          : 'border border-transparent bg-transparent',
        hidden && !mobileOpen && '-translate-y-[140%]'
      )}
    >
      <Link
        href="/"
        className="flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400"
      >
        <Image
          src="/images/kirani-color.png"
          alt="Logo Ambalan KIRANI"
          width={32}
          height={37}
          priority
          className="h-9 w-auto shrink-0 object-contain"
        />
        <span className="silver font-sans text-xl font-extrabold tracking-[-0.04em]">
          KIRANI
        </span>
      </Link>

      <nav
        className="ml-auto hidden items-center gap-5 lg:flex"
        aria-label="Navigasi utama"
      >
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400',
                active
                  ? 'zine-tlink font-semibold text-[var(--page-ink)]'
                  : 'text-[var(--page-ink-2)] hover:text-[var(--page-ink)]'
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-2 lg:ml-4">
        <button
          type="button"
          onClick={(e) => toggleTheme(e)}
          aria-label={
            mounted && theme === 'light'
              ? 'Ubah ke mode gelap'
              : 'Ubah ke mode terang'
          }
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--page-rule)] bg-[var(--page)]/80 text-[var(--page-ink)] transition-colors hover:border-secondary-400 hover:text-secondary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400"
        >
          {mounted && theme === 'light' ? (
            <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
        </button>

        <Link href="/admin" className="zine-btn zine-btn-sm hidden sm:inline-flex">
          <span>Admin</span>
        </Link>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Buka menu navigasi"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--page-rule)] bg-[var(--page)]/80 text-[var(--page-ink)] lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <div className="flex items-center gap-3 pr-8">
                <Image
                  src="/images/kirani-color.png"
                  alt="Logo KIRANI"
                  width={32}
                  height={37}
                  className="h-9 w-auto object-contain"
                />
                <div>
                  <SheetTitle className="font-sans font-extrabold tracking-tight">
                    KIRANI
                  </SheetTitle>
                  <SheetDescription>Gudep 04.105 - 04.106</SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <nav className="flex flex-1 flex-col gap-1 p-4" aria-label="Navigasi seluler">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex h-12 items-center border-b border-neutral-200 px-3 text-lg font-semibold tracking-tight transition-colors',
                      active
                        ? 'bg-primary-500 text-on-primary'
                        : 'text-neutral-900 hover:bg-neutral-100'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="mt-6">
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="zine-btn w-full justify-center"
                >
                  <span className="w-full justify-center">Masuk Panel Admin</span>
                </Link>
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
