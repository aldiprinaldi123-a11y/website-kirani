'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Calendar,
  ExternalLink,
  GripVertical,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Newspaper,
  Sun,
  Users,
} from 'lucide-react';
import type { AdminRole } from '@/types/database';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/Sheet';

interface AdminShellProps {
  userName: string;
  userEmail: string;
  userRole: AdminRole;
  children: React.ReactNode;
}

const MIN_SIDEBAR_WIDTH = 210;
const MAX_SIDEBAR_WIDTH = 340;
const DEFAULT_SIDEBAR_WIDTH = 256;

const ADMIN_NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/berita', label: 'Kelola Berita', icon: Newspaper },
  { href: '/admin/jadwal', label: 'Kelola Jadwal', icon: Calendar },
  { href: '/admin/galeri', label: 'Kelola Galeri', icon: ImageIcon },
  { href: '/admin/pengurus', label: 'Kelola Pengurus', icon: Users },
];

export function AdminShell({
  userName,
  userEmail,
  userRole,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, mounted, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_SIDEBAR_WIDTH);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (clientX: number) => {
      const clamped = Math.min(
        MAX_SIDEBAR_WIDTH,
        Math.max(MIN_SIDEBAR_WIDTH, clientX)
      );
      setSidebarWidth(clamped);
    };

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handleMove(e.touches[0].clientX);
    };
    const onEnd = () => {
      setIsDragging(false);
      document.body.classList.remove('no-select');
      document.body.style.cursor = '';
    };

    document.body.classList.add('no-select');
    document.body.style.cursor = 'col-resize';
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onEnd);

    return () => {
      document.body.classList.remove('no-select');
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onEnd);
    };
  }, [isDragging]);

  const handleResizeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSidebarWidth((w) => Math.max(MIN_SIDEBAR_WIDTH, w - 16));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSidebarWidth((w) => Math.min(MAX_SIDEBAR_WIDTH, w + 16));
    }
  };

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page)] text-[var(--page-ink)]">
      {/* Resizable Sidebar Desktop */}
      <aside
        className="hidden shrink-0 flex-col border-r border-[var(--page-rule)] bg-[var(--page-surface)] lg:flex"
        style={{ width: `${sidebarWidth}px` }}
      >
        <div className="flex h-16 items-center gap-3 border-b border-[var(--page-rule)] px-5">
          <Image
            src="/images/kirani-color.png"
            alt="Logo KIRANI"
            width={32}
            height={37}
            className="h-8 w-auto shrink-0 object-contain"
          />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-heading text-sm font-bold text-[var(--page-ink)]">
              Panel Admin
            </p>
            <p className="truncate text-xs text-[var(--page-ink-2)]">
              KIRANI SMKN 1 Soreang
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Menu Admin">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400',
                  active
                    ? 'bg-secondary-400 text-primary-900'
                    : 'text-[var(--page-ink-2)] hover:bg-[var(--page-rule)]/40 hover:text-[var(--page-ink)]'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--page-rule)] p-4">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--page-ink)]">
                {userName}
              </p>
              <p className="truncate text-xs text-[var(--page-ink-2)]">{userEmail}</p>
              <div className="mt-1.5">
                <Badge variant={userRole === 'pembina' ? 'primary' : 'secondary'}>
                  {userRole === 'pembina' ? 'Pembina' : 'Pengurus'}
                </Badge>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => toggleTheme(e)}
              aria-label={
                mounted && theme === 'light'
                  ? 'Ubah ke mode gelap'
                  : 'Ubah ke mode terang'
              }
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--page-rule)] text-[var(--page-ink)] transition-colors hover:bg-secondary-400 hover:text-primary-900"
            >
              {mounted && theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <Button asChild variant="secondary" size="sm" className="w-full">
              <Link href="/">
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="truncate">Portal Publik</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              loading={loggingOut}
              onClick={handleLogout}
              className="w-full border-[var(--page-rule)] text-[var(--page-ink)] hover:bg-[var(--page-rule)]/30"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Keluar
            </Button>
          </div>
        </div>
      </aside>

      {/* Draggable Resizable Handle (Desktop) */}
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="Ubah lebar sidebar admin"
        aria-valuemin={MIN_SIDEBAR_WIDTH}
        aria-valuemax={MAX_SIDEBAR_WIDTH}
        aria-valuenow={sidebarWidth}
        onMouseDown={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onTouchStart={() => setIsDragging(true)}
        onKeyDown={handleResizeKeyDown}
        className={cn(
          'relative hidden w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-transparent transition-colors hover:bg-secondary-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400 lg:flex',
          isDragging && 'bg-secondary-400/70'
        )}
      >
        <span className="flex h-7 w-4 items-center justify-center rounded border border-[var(--page-rule)] bg-[var(--page-surface)] text-[var(--page-ink-2)] shadow-sm">
          <GripVertical className="h-3 w-3" aria-hidden="true" />
        </span>
      </div>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--page-rule)] bg-[var(--page-surface)] px-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Buka menu admin"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--page-rule)] text-[var(--page-ink)] hover:bg-[var(--page-rule)]/30"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0">
                <SheetHeader>
                  <div className="flex items-center gap-3 pr-8">
                    <Image
                      src="/images/kirani-color.png"
                      alt="Logo KIRANI"
                      width={28}
                      height={32}
                      className="h-8 w-auto object-contain"
                    />
                    <div>
                      <SheetTitle className="text-base">Panel Admin</SheetTitle>
                      <SheetDescription>KIRANI SMKN 1 Soreang</SheetDescription>
                    </div>
                  </div>
                </SheetHeader>
                <nav className="flex-1 space-y-1 p-3" aria-label="Menu Admin seluler">
                  {ADMIN_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          'flex h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold',
                          active
                            ? 'bg-primary-500 text-on-primary'
                            : 'text-neutral-700 hover:bg-neutral-100'
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
                <div className="border-t border-neutral-200 p-4">
                  <p className="truncate text-sm font-semibold text-neutral-900">
                    {userName}
                  </p>
                  <p className="truncate text-xs text-neutral-500">{userEmail}</p>
                  <Button asChild variant="secondary" size="sm" className="mt-3 w-full">
                    <Link href="/">
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Lihat Portal Publik
                    </Link>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
            <span className="font-heading text-sm font-bold text-[var(--page-ink)]">
              Panel Admin
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => toggleTheme(e)}
              aria-label={
                mounted && theme === 'light'
                  ? 'Ubah ke mode gelap'
                  : 'Ubah ke mode terang'
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--page-rule)] text-[var(--page-ink)]"
            >
              {mounted && theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <Button variant="secondary" size="sm" loading={loggingOut} onClick={handleLogout}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Keluar
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
