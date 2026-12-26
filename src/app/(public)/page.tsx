import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, Shield } from 'lucide-react';
import { SCHOOL_INFO } from '@/data/ambalan-profile';
import { formatDateId, formatDateTimeId } from '@/lib/format';
import { getEventsList, getUpcomingEventsList } from '@/services/events.service';
import { getGalleryList } from '@/services/gallery.service';
import { getNewsList } from '@/services/news.service';
import { Reveal } from '@/components/motion/Reveal';
import { LocationMapCard } from '@/components/public/LocationMapCard';

export const revalidate = 60;

export default async function HomePage() {
  const [allNews, allEvents, upcomingEvents, allGallery] = await Promise.all([
    getNewsList().catch(() => []),
    getEventsList().catch(() => []),
    getUpcomingEventsList(3).catch(() => []),
    getGalleryList().catch(() => []),
  ]);

  const featuredNews = allNews[0] ?? null;
  const recentGallery = allGallery.slice(0, 6);
  const routineMain = SCHOOL_INFO.routineSchedule[0];

  const stats = [
    { value: '2', label: 'satuan ambalan aktif di SMKN 1 Soreang', fill: 'var(--paper)', ink: '#0A130D', rot: '-6deg' },
    { value: String(allNews.length), label: 'berita & buletin terpublikasi', fill: '#C9CCD1', ink: '#0A130D', rot: '5deg' },
    { value: String(allEvents.length), label: 'agenda & jadwal kegiatan', fill: 'var(--green-2)', ink: '#F3F4F6', rot: '-4deg' },
    { value: String(allGallery.length), label: 'dokumentasi foto kegiatan', fill: '#E5B22B', ink: '#0A130D', rot: '7deg' },
  ];

  return (
    <div>
      {/* COVER: Arch Hero ala DOOM x KIRANI */}
      <section className="relative overflow-x-clip px-4 pb-16 pt-4 sm:px-6 sm:pb-24">
        <div className="relative mx-auto flex min-h-[76svh] max-w-[1240px] flex-col justify-between">
          {/* Masthead */}
          <div className="relative z-10 mx-auto w-full max-w-[820px] pt-2 text-center">
            <h1 className="block">
              <span className="silver block text-[clamp(4.4rem,16vw,12.5rem)] font-extrabold leading-[0.8] tracking-[-0.06em]">
                KIRANI
              </span>
              <span className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-left text-sm font-medium text-[var(--page-ink-2)] sm:text-lg">
                <span>
                  Ki Hajar Dewantara &amp;{' '}
                  <em className="font-serif text-[1.22em] font-normal italic text-[var(--page-ink)]">
                    R.A Kartini
                  </em>
                </span>
                <span className="hidden text-right text-sm sm:inline">
                  Pangkalan {SCHOOL_INFO.schoolName}
                </span>
              </span>
            </h1>
          </div>

          {/* Side Columns (Desktop) + Center Arch */}
          <div className="relative my-8 grid grid-cols-1 items-center gap-8 xl:my-10 xl:grid-cols-12">
            {/* Left TOC */}
            <nav
              aria-label="Navigasi cepat halaman"
              className="order-2 hidden xl:col-span-3 xl:order-1 xl:block"
            >
              <ul className="space-y-3">
                {[
                  { href: '#identitas', title: 'Berkas Identitas Ambalan', sub: 'Bab 1' },
                  { href: '/profil#filosofi', title: 'Filosofi Logo KIRANI', sub: 'Profil' },
                  { href: '#buletin', title: 'Buletin & Agenda Terbaru', sub: 'Bab 2' },
                ].map((item) => (
                  <li key={item.href} className="border-b border-[var(--page-rule)] pb-2.5">
                    <Link
                      href={item.href}
                      className="group grid grid-cols-[1fr_auto] items-center gap-x-2"
                    >
                      <b className="text-sm font-medium text-[var(--page-ink)] group-hover:text-[var(--page-ink-accent)]">
                        {item.title}
                      </b>
                      <ChevronRight
                        className="h-4 w-4 text-[var(--page-ink-3)] transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                      <span className="col-span-2 mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--page-ink-3)]">
                        {item.sub}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Center Double-Bordered Arch with Rotating Rays */}
            <div className="order-1 mx-auto w-full max-w-[440px] xl:col-span-6 xl:order-2">
              <div className="relative mx-auto aspect-[4/4.3] w-full">
                {/* Outer border arch */}
                <div
                  className="absolute -inset-3 -bottom-2 rounded-t-[999px] border-[1.5px] border-[var(--page-ink-3)]/70"
                  aria-hidden="true"
                />

                {/* Inner clipped arch with crisp conic rays */}
                <div className="absolute inset-0 overflow-hidden rounded-t-[999px] bg-[var(--page-2)]">
                  <div className="arch-rays" aria-hidden="true" />
                  <div className="arch-dots" aria-hidden="true" />
                </div>

                {/* Tilted Print Card holding real KIRANI Logo */}
                <figure className="absolute left-1/2 top-[14%] z-10 w-[58%] -translate-x-1/2 -rotate-[4deg] bg-[var(--paper)] p-[4.5%] pb-0 shadow-[0_0_0_2px_#0A130D,9px_9px_0_#000]">
                  <div className="flex aspect-square items-center justify-center bg-[#FAF9F5] p-3">
                    <Image
                      src="/images/kirani-color.png"
                      alt="Logo Resmi Ambalan KIRANI SMKN 1 Soreang"
                      width={190}
                      height={219}
                      priority
                      className="h-full w-auto object-contain"
                    />
                  </div>
                  <figcaption className="my-3 bg-[#0A130D] px-2 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.08em] text-[#F3F4F6] sm:text-xs">
                    SMKN 1 Soreang
                  </figcaption>
                </figure>

                {/* Crisp floating keyword plates (safe margins on mobile) */}
                <span className="absolute left-1 top-[56%] z-20 -rotate-[10deg] border-[1.5px] border-[#0A130D] bg-[var(--paper)] px-2.5 py-1 text-xs font-bold uppercase tracking-[0.08em] text-[#0A130D] shadow-[3px_3px_0_#000] sm:-left-6 sm:text-sm">
                  Karya
                </span>
                <span className="absolute right-1 top-[30%] z-20 rotate-[9deg] border-[1.5px] border-[#0A130D] bg-[#E5B22B] px-2.5 py-1 text-xs font-bold uppercase tracking-[0.08em] text-[#0A130D] shadow-[3px_3px_0_#000] sm:-right-6 sm:text-sm">
                  Bakti
                </span>
              </div>
            </div>

            {/* Right Gudep Callout */}
            <div className="order-3 hidden xl:col-span-3 xl:block xl:text-right">
              <p className="silver text-[clamp(2.8rem,4.4vw,4rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">
                04.105
              </p>
              <p className="silver mt-1 text-[clamp(2.8rem,4.4vw,4rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">
                04.106
              </p>
              <p className="mt-3 text-xs leading-relaxed text-[var(--page-ink-2)]">
                Nomor Gugus Depan resmi Ambalan Putra &amp; Putri Pangkalan{' '}
                {SCHOOL_INFO.schoolName}.
              </p>
            </div>
          </div>

          {/* Bottom Bar: Routine Chip + Metal CTA */}
          <div className="relative z-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--page-rule)] pt-5 sm:flex-row sm:items-end">
            <p className="zine-chip">
              <span className="zine-chip-k">Latihan Rutin</span>
              <span>
                {routineMain?.day}, {routineMain?.time}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/jadwal" className="zine-tlink text-sm font-semibold">
                Kalender Agenda
              </Link>
              <Link href="#identitas" className="zine-btn">
                <span>Kenali KIRANI</span>
                <span className="zine-btn-v">3 berkas</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BAB 1: Tiga Berkas Identitas Ambalan (Passport / Decree / Split Card) */}
      <section id="identitas" className="px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-[1240px]">
          <Reveal>
            <div className="mb-12 grid grid-cols-1 items-end gap-6 md:grid-cols-12">
              <div className="md:col-span-7">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
                  Bab 1 · Identitas
                </p>
                <h2 className="mt-3 text-[clamp(2.4rem,5vw,4.6rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-[var(--page-ink)]">
                  Siapa di balik{' '}
                  <em className="font-serif text-[1.08em] font-normal italic text-[var(--page-ink-accent)]">
                    kujang emas
                  </em>
                </h2>
              </div>
              <p className="max-w-sm text-base leading-relaxed text-[var(--page-ink-2)] md:col-span-5">
                Tiga berkas utama Pramuka Penegak SMKN 1 Soreang: pangkalan, piagam visi,
                dan dua satuan ambalan.
              </p>
            </div>
          </Reveal>

          <Reveal className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* 1. Paspor Pangkalan */}
            <article className="zine-card flex flex-col overflow-hidden lg:col-span-5">
              <header className="flex items-center gap-2.5 border-b-[3px] border-[#0A130D] bg-[#1F5A36] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F3F4F6]">
                <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Pangkalan · SMKN 1 Soreang</span>
                <b className="ml-auto text-base font-extrabold tracking-tight">01</b>
              </header>
              <div className="grid grid-cols-[100px_1fr] gap-4 p-5 sm:grid-cols-[120px_1fr]">
                <div className="flex aspect-[3/4] items-center justify-center border-[1.5px] border-[#0A130D] bg-[#FAF9F5] p-2">
                  <Image
                    src="/images/kirani-color.png"
                    alt="Emblem KIRANI"
                    width={120}
                    height={138}
                    className="h-full w-auto object-contain"
                  />
                </div>
                <dl className="space-y-2.5 text-sm">
                  <div className="border-b border-dotted border-[#4A524D] pb-1.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A524D]">
                      Ambalan
                    </dt>
                    <dd className="font-semibold text-[#0A130D]">
                      Ki Hajar Dewantara &amp; R.A Kartini
                    </dd>
                  </div>
                  <div className="border-b border-dotted border-[#4A524D] pb-1.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A524D]">
                      Gugus Depan
                    </dt>
                    <dd className="font-semibold text-[#0A130D]">{SCHOOL_INFO.gudep}</dd>
                  </div>
                  <div className="border-b border-dotted border-[#4A524D] pb-1.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A524D]">
                      Golongan
                    </dt>
                    <dd className="font-semibold text-[#0A130D]">Pramuka Penegak</dd>
                  </div>
                </dl>
              </div>
              <div className="flex items-end justify-between gap-4 px-5 pb-4">
                <p className="text-xs leading-relaxed text-[#4A524D]">
                  {SCHOOL_INFO.address}
                </p>
                <span className="zine-stamp shrink-0 text-[#1F5A36]">
                  Aktif
                </span>
              </div>
              <p className="mt-auto overflow-hidden whitespace-nowrap border-t-[1.5px] border-[#0A130D] bg-white px-4 py-2.5 font-mono text-[11px] tracking-[0.08em] text-[#0A130D]">
                ID&lt;SMKN1SOREANG&lt;&lt;KIRANI&lt;&lt;04105&lt;04106
              </p>
            </article>

            {/* 2. Piagam Visi & Adat (Brushed Metal) */}
            <article
              className="zine-card p-3 lg:col-span-3"
              style={{ background: 'var(--metal)' }}
            >
              <div className="relative flex h-full flex-col items-center border-[1.5px] border-[#0A130D] p-5 text-center outline outline-[1.5px] outline-[#0A130D] -outline-offset-[7px]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A524D]">
                  02 · Piagam
                </p>
                <h3 className="mt-2 text-2xl font-extrabold uppercase tracking-[-0.04em] text-[#0A130D]">
                  Nilai &amp; Adat
                </h3>
                <ol className="mt-5 w-full space-y-2.5 text-left text-xs leading-relaxed text-[#0A130D]">
                  <li className="grid grid-cols-[54px_1fr] gap-2 border-t border-[#4A524D]/50 pt-2">
                    <b className="uppercase tracking-wider">Pilar 1</b>
                    <span>Berlandaskan Tri Satya dan Dasa Darma Pramuka.</span>
                  </li>
                  <li className="grid grid-cols-[54px_1fr] gap-2 border-t border-[#4A524D]/50 pt-2">
                    <b className="uppercase tracking-wider">Pilar 2</b>
                    <span>Latihan rutin disiplin, mandiri, dan bertanggung jawab.</span>
                  </li>
                  <li className="grid grid-cols-[54px_1fr] gap-2 border-t border-[#4A524D]/50 pt-2">
                    <b className="uppercase tracking-wider">Pilar 3</b>
                    <span>Bakti sosial lingkungan dan kesiapsiagaan lapangan.</span>
                  </li>
                </ol>
                <p className="mt-auto self-start pt-5 text-xs text-[#4A524D]">
                  Pangkalan,{' '}
                  <em className="font-serif text-xl italic text-[#0A130D]">
                    Soreang
                  </em>
                </p>
                <span
                  aria-hidden="true"
                  className="zine-burst-shape absolute bottom-3 right-3 grid h-12 w-12 rotate-12 place-items-center bg-[#E5B22B] font-serif text-xl font-bold text-[#0A130D]"
                >
                  K
                </span>
              </div>
            </article>

            {/* 3. Kartu Belah Dua (stacked vertical): Ki Hajar & R.A Kartini */}
            <article className="zine-card flex flex-col overflow-hidden lg:col-span-4">
              <div className="relative flex flex-1 flex-col">
                <div
                  className="flex flex-1 flex-col justify-between p-5 pb-9 text-[#F3F4F6]"
                  style={{
                    background:
                      'repeating-linear-gradient(0deg,transparent 0 21px,rgba(243,244,246,.08) 21px 22px),repeating-linear-gradient(90deg,transparent 0 21px,rgba(243,244,246,.08) 21px 22px),#0B1A11',
                  }}
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A3A7AF]">
                    03 · Putra · 04.105
                  </p>
                  <div className="mt-3">
                    <h3 className="text-xl font-extrabold uppercase leading-tight tracking-[-0.03em] sm:text-2xl">
                      Ki Hajar Dewantara
                    </h3>
                    <p className="mt-2 text-xs font-medium text-[#C6C9CF]">
                      Keteladanan · Kedisiplinan · Tangguh
                    </p>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="zine-burst-shape pointer-events-none absolute left-1/2 top-1/2 z-10 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center bg-[#ECEEF1] text-xl font-extrabold text-[#0A130D]"
                >
                  &amp;
                </span>

                <div
                  className="flex flex-1 flex-col justify-between border-t-[3px] border-[#0A130D] p-5 pt-9 text-[#F3F4F6]"
                  style={{
                    background:
                      'radial-gradient(circle,rgba(10,19,13,.16) 0 28%,transparent 34%) 0 0/10px 10px,#2F7D4C',
                  }}
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#06100A]">
                    Putri · 04.106
                  </p>
                  <div className="mt-3">
                    <h3 className="text-xl font-extrabold uppercase leading-tight tracking-[-0.03em] text-[#F3F4F6] sm:text-2xl">
                      R.A Kartini
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-[#ECEEF1]">
                      Mandiri · Kreatif · Peduli Sesama
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t-[3px] border-[#0A130D] bg-[var(--paper)] px-5 py-3 text-xs font-semibold text-[#0A130D]">
                <span>Dua satuan dalam satu Dewan Ambalan.</span>
                <Link href="/profil#pengurus" className="zine-tlink shrink-0">
                  Pengurus
                </Link>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* ANGKA NYATA: Ledakan Star-Burst */}
      <section
        className="ramp-top bg-[#1F5A36] px-4 py-16 text-[#F3F4F6] sm:px-6 sm:py-24"
        style={{ '--ramp-c': '#1F5A36' } as React.CSSProperties}
      >
        <div className="mx-auto max-w-[1240px]">
          <Reveal>
            <h2 className="max-w-md text-[clamp(2.2rem,4.8vw,4.2rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
              Data pangkalan{' '}
              <em className="font-serif text-[1.08em] font-normal italic text-[#E5B22B]">
                saat ini
              </em>
            </h2>

            <ul className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
              {stats.map((s) => (
                <li
                  key={s.label}
                  className="flex flex-col items-center gap-4 text-center"
                >
                  <div
                    className="relative aspect-square w-full max-w-[190px] drop-shadow-[6px_6px_0_#000]"
                    style={{ transform: `rotate(${s.rot})` }}
                  >
                    <div
                      aria-hidden="true"
                      className="zine-burst-shape pointer-events-none absolute inset-0 bg-[#0A130D]"
                    />
                    <div
                      aria-hidden="true"
                      className="zine-burst-shape pointer-events-none absolute inset-[5px]"
                      style={{ background: s.fill }}
                    />
                    <b
                      className="absolute inset-0 z-10 flex items-center justify-center text-[clamp(2.2rem,3.6vw,3.4rem)] font-extrabold leading-none tracking-[-0.05em] tabular-nums"
                      style={{ color: s.ink }}
                    >
                      {s.value}
                    </b>
                  </div>
                  <span className="max-w-[14em] text-sm font-medium leading-snug text-[#F3F4F6]">
                    {s.label}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* BAB 2: BULETIN KIRANI (Koran) + TIKET AGENDA */}
      <section
        id="buletin"
        className="ramp-top bg-[var(--page-2)] px-4 py-16 sm:px-6 sm:py-24"
        style={{ '--ramp-c': 'var(--page-2)' } as React.CSSProperties}
      >
        <div className="mx-auto max-w-[1240px]">
          <Reveal>
            <article className="zine-news p-5 sm:p-10">
              <div className="border-b-[3px] border-double border-[#0A130D] pb-3 text-center">
                <b className="block text-[clamp(2.3rem,6.6vw,5.8rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.06em] text-[#0A130D]">
                  Buletin KIRANI
                </b>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-[#0A130D] py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0A130D]">
                <span>Edisi Resmi</span>
                <span>
                  {featuredNews
                    ? formatDateId(featuredNews.published_at)
                    : 'Pangkalan SMKN 1 Soreang'}
                </span>
                <span>Bab 2 · Berita &amp; Pengumuman</span>
              </div>

              {featuredNews ? (
                <>
                  <h2 className="mt-6 text-[clamp(1.9rem,4.4vw,4rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.045em] text-[#0A130D]">
                    {featuredNews.title}
                  </h2>
                  <p className="mt-3 font-serif text-xl italic text-[#4A524D] sm:text-2xl">
                    Liputan resmi kegiatan Ambalan Ki Hajar Dewantara &amp; R.A Kartini.
                  </p>
                  <div className="mt-6 grid grid-cols-1 gap-6 border-t-[1.5px] border-[#0A130D] pt-6 md:grid-cols-12">
                    {featuredNews.image_url && (
                      <div className="md:col-span-5">
                        <div className="aspect-[4/3] overflow-hidden border-[1.5px] border-[#0A130D] bg-neutral-200">
                          <img
                            src={featuredNews.image_url}
                            alt={featuredNews.title}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                    )}
                    <div
                      className={
                        featuredNews.image_url
                          ? 'md:col-span-7 md:border-l-[1.5px] md:border-[#0A130D] md:pl-6'
                          : 'md:col-span-12'
                      }
                    >
                      <p className="zine-dropcap text-sm leading-relaxed text-[#0A130D] sm:text-base">
                        {featuredNews.content.slice(0, 420)}
                        {featuredNews.content.length > 420 ? '...' : ''}
                      </p>
                      <div className="mt-6 flex flex-wrap items-center gap-4">
                        <Link
                          href={`/berita/${featuredNews.slug}`}
                          className="zine-btn zine-btn-sm"
                        >
                          <span>Baca Lengkap</span>
                        </Link>
                        <Link
                          href="/berita"
                          className="zine-tlink text-sm font-semibold text-[#0A130D]"
                        >
                          Semua Berita
                        </Link>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-10 text-center">
                  <p className="font-serif text-2xl italic text-[#4A524D]">
                    Belum ada berita yang diterbitkan pada edisi ini.
                  </p>
                  <p className="mt-2 text-sm text-[#4A524D]">
                    Publikasi terbaru dari Dewan Ambalan akan muncul otomatis di halaman
                    depan Buletin KIRANI.
                  </p>
                  <div className="mt-6">
                    <Link href="/berita" className="zine-btn zine-btn-sm">
                      <span>Buka Arsip Berita</span>
                    </Link>
                  </div>
                </div>
              )}
            </article>
          </Reveal>

          {/* Tiket Agenda */}
          <Reveal className="mt-14">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h3 className="text-2xl font-bold tracking-tight text-[var(--page-ink)] sm:text-3xl">
                Tiket{' '}
                <em className="font-serif font-normal italic text-[var(--page-ink-accent)]">
                  agenda terdekat
                </em>
              </h3>
              <Link
                href="/jadwal"
                className="zine-tlink text-sm font-semibold text-[var(--page-ink)]"
              >
                Buka Kalender Lengkap
              </Link>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="border-[2px] border-dashed border-[var(--page-rule)] p-8 text-center">
                <p className="text-sm text-[var(--page-ink-2)]">
                  Belum ada agenda mendatang yang dijadwalkan. Cek kalender lengkap di
                  halaman Jadwal.
                </p>
              </div>
            ) : (
              <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {upcomingEvents.map((ev, i) => (
                  <li
                    key={ev.id}
                    className={`zine-ticket ${i === 0 ? 'zine-ticket-hot' : ''}`}
                  >
                    <Link href="/jadwal" className="zine-ticket-in">
                      <div className="flex flex-col gap-1.5 p-5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4A524D]">
                          {formatDateTimeId(ev.date_start)}
                        </span>
                        <b className="text-xl font-extrabold leading-tight tracking-[-0.03em] text-[#0A130D]">
                          {ev.title}
                        </b>
                        <p className="mt-auto pt-2 text-xs font-medium text-[#4A524D]">
                          {ev.location}
                        </p>
                      </div>
                      <div className="zine-ticket-stub">
                        <span>Agenda</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </div>
      </section>

      {/* BAB 3: Cuplikan Galeri Multi-Panel */}
      <section
        className="ramp-top bg-[var(--page)] px-4 py-16 sm:px-6 sm:py-24"
        style={{ '--ramp-c': 'var(--page)' } as React.CSSProperties}
      >
        <div className="mx-auto max-w-[1240px]">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
                  Bab 3 · Galeri
                </p>
                <h2 className="mt-2 text-[clamp(2.2rem,4.8vw,4.2rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-[var(--page-ink)]">
                  Dokumentasi{' '}
                  <em className="font-serif text-[1.08em] font-normal italic text-[var(--page-ink-accent)]">
                    kegiatan
                  </em>
                </h2>
              </div>
              <Link href="/galeri" className="zine-btn zine-btn-sm">
                <span>Buka Folder 3D</span>
              </Link>
            </div>

            {recentGallery.length === 0 ? (
              <div className="zine-card p-10 text-center">
                <p className="font-serif text-2xl italic text-[#4A524D]">
                  Album galeri masih kosong.
                </p>
                <p className="mt-2 text-sm text-[#4A524D]">
                  Foto dokumentasi kegiatan akan tersusun otomatis dalam panel cetak &amp;
                  folder 3D setelah Admin mengunggah gambar.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 bg-[var(--paper)] p-3 shadow-[10px_10px_0_#000] sm:grid-cols-2 lg:grid-cols-12">
                {recentGallery.map((photo, idx) => (
                  <Link
                    key={photo.id}
                    href="/galeri"
                    className={`group relative overflow-hidden border-[3px] border-[#0A130D] bg-neutral-900 ${
                      idx === 0
                        ? 'min-h-[260px] sm:col-span-2 lg:col-span-7'
                        : idx === 1
                          ? 'min-h-[260px] lg:col-span-5'
                          : 'min-h-[210px] lg:col-span-3'
                    }`}
                  >
                    <img
                      src={photo.image_url}
                      alt={photo.caption || 'Dokumentasi Pramuka'}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {photo.caption && (
                      <span className="zine-cap absolute bottom-2.5 left-2.5 max-w-[85%] truncate">
                        {photo.caption}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* BAB 4: Lokasi Pangkalan & Peta Interaktif */}
      <section className="px-4 pb-20 pt-4 sm:px-6 sm:pb-28">
        <div className="mx-auto max-w-[1240px]">
          <Reveal>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
                  Bab 4 · Pangkalan
                </p>
                <h2 className="mt-2 text-[clamp(2.1rem,4.5vw,3.8rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-[var(--page-ink)]">
                  Lokasi &amp;{' '}
                  <em className="font-serif text-[1.08em] font-normal italic text-[var(--page-ink-accent)]">
                    sanggar
                  </em>
                </h2>
              </div>
              <Link href="/kontak" className="zine-tlink text-sm font-semibold">
                Info Kontak Lengkap
              </Link>
            </div>

            <LocationMapCard compact />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
