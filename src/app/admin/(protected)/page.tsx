import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Calendar, Image as ImageIcon, Newspaper, Users } from 'lucide-react';
import { getBoardMembersList } from '@/services/board-members.service';
import { getEventsList } from '@/services/events.service';
import { getGalleryList } from '@/services/gallery.service';
import { getNewsList } from '@/services/news.service';
import { HealthPingButton } from '@/components/admin/HealthPingButton';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Dashboard Admin',
};

export default async function AdminDashboardPage() {
  const [news, events, gallery, members] = await Promise.all([
    getNewsList().catch(() => []),
    getEventsList().catch(() => []),
    getGalleryList().catch(() => []),
    getBoardMembersList().catch(() => []),
  ]);

  const stats = [
    {
      label: 'Berita',
      sub: 'Berita & pengumuman',
      value: news.length,
      href: '/admin/berita',
      icon: Newspaper,
      highlight: true,
    },
    {
      label: 'Jadwal',
      sub: 'Agenda & kalender',
      value: events.length,
      href: '/admin/jadwal',
      icon: Calendar,
      highlight: false,
    },
    {
      label: 'Galeri',
      sub: 'Foto dokumentasi',
      value: gallery.length,
      href: '/admin/galeri',
      icon: ImageIcon,
      highlight: false,
    },
    {
      label: 'Pengurus',
      sub: 'Dewan Ambalan',
      value: members.length,
      href: '/admin/pengurus',
      icon: Users,
      highlight: false,
    },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-[var(--page-rule)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[30px] font-bold tracking-tight text-[var(--page-ink)]">
            Dashboard{' '}
            <em className="font-serif font-normal italic text-[var(--page-ink-accent)]">
              admin
            </em>
          </h1>
          <p className="mt-1 text-sm text-[var(--page-ink-2)]">
            Kelola berita, jadwal kegiatan, dokumentasi galeri, dan struktur pengurus
            Ambalan Ki Hajar Dewantara &amp; R.A Kartini.
          </p>
        </div>
        <HealthPingButton />
      </header>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.href}
              href={stat.href}
              className="zine-card flex flex-col justify-between p-5 transition-transform hover:-translate-y-1"
              style={
                stat.highlight
                  ? ({ background: '#E5B22B', '--sh': '#0A130D' } as React.CSSProperties)
                  : undefined
              }
            >
              <div className="flex items-start justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A524D]">
                  {stat.label}
                </span>
                <Icon className="h-4 w-4 text-[#0A130D]" aria-hidden="true" />
              </div>

              <p className="my-4 text-5xl font-extrabold leading-none tracking-[-0.05em] text-[#0A130D] tabular-nums">
                {stat.value}
              </p>

              <div className="flex items-center justify-between border-t border-[#0A130D]/20 pt-3 text-xs font-semibold text-[#0A130D]">
                <span>{stat.sub}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </section>

      <div className="border-[2px] border-[var(--page-rule)] bg-[var(--page-surface)] p-6">
        <h2 className="text-lg font-bold text-[var(--page-ink)]">
          Pemeliharaan Anti-Sleep Database
        </h2>
        <p className="mt-1.5 max-w-[70ch] text-sm leading-relaxed text-[var(--page-ink-2)]">
          Arahkan layanan cron gratis seperti cron-job.org atau UptimeRobot ke endpoint{' '}
          <code className="border border-[var(--page-rule)] bg-[var(--page)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--page-ink)]">
            GET /api/ping
          </code>{' '}
          secara berkala agar database Supabase tidak sleep otomatis.
        </p>
      </div>
    </div>
  );
}
