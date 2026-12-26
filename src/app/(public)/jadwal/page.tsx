import React from 'react';
import type { Metadata } from 'next';
import { MapPin } from 'lucide-react';
import { SCHOOL_INFO } from '@/data/ambalan-profile';
import { getEventsList } from '@/services/events.service';
import { EventCalendar } from '@/components/calendar/EventCalendar';
import { Reveal } from '@/components/motion/Reveal';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Jadwal & Agenda',
  description:
    'Kalender interaktif latihan rutin dan agenda kegiatan resmi Pramuka SMKN 1 Soreang.',
};

export default async function JadwalPage() {
  const events = await getEventsList().catch(() => []);

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 sm:py-14">
      <header className="border-b border-[var(--page-rule)] pb-8">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
          Jadwal &amp; Agenda
        </p>
        <h1 className="mt-3 text-[clamp(2.4rem,5vw,4.4rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--page-ink)]">
          Kalender{' '}
          <em className="font-serif text-[1.08em] font-normal italic text-[var(--page-ink-accent)]">
            kegiatan
          </em>
        </h1>
        <p className="mt-3 max-w-[68ch] text-base text-[var(--page-ink-2)]">
          Jelajahi agenda resmi Ambalan Ki Hajar Dewantara dan R.A Kartini dalam tampilan
          Bulan, Minggu, Hari, atau Daftar.
        </p>
      </header>

      <Reveal>
        <section className="py-10">
          <h2 className="mb-5 text-lg font-bold uppercase tracking-wider text-[var(--page-ink)]">
            Jadwal Latihan Rutin
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {SCHOOL_INFO.routineSchedule.map((item, i) => (
              <div
                key={item.day}
                className={`zine-ticket ${i === 0 ? 'zine-ticket-hot' : ''}`}
              >
                <div className="zine-ticket-in">
                  <div className="p-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A524D]">
                      {item.day} · {item.time}
                    </p>
                    <p className="mt-1.5 text-lg font-bold leading-snug text-[#0A130D]">
                      {item.activity}
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#4A524D]">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {item.location}
                    </p>
                  </div>
                  <div className="zine-ticket-stub">
                    <span>Rutin</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="pt-2">
          <EventCalendar events={events} mode="public" />
        </section>
      </Reveal>
    </div>
  );
}
