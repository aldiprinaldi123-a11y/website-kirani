import React from 'react';
import type { Metadata } from 'next';
import {
  AMBALAN_LIST,
  HISTORY_PARAGRAPHS,
  MISSION_LIST,
  SCHOOL_INFO,
  VISION_TEXT,
} from '@/data/ambalan-profile';
import { getBoardMembersList } from '@/services/board-members.service';
import { Reveal } from '@/components/motion/Reveal';
import { BoardMembersSection } from '@/components/public/BoardMembersSection';
import { LogoAnatomy } from '@/components/public/LogoAnatomy';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Profil Ambalan & Filosofi Logo',
  description:
    'Sejarah, visi-misi, diagram filosofi logo KIRANI, panduan warna, serta struktur pengurus Pramuka SMKN 1 Soreang.',
};

const COLOR_GUIDE = [
  { name: 'Hijau Rimba', hex: '#1F5A36', role: 'Identitas utama', desc: 'Keteguhan, kedisiplinan, dan selaras dengan perisai logo KIRANI.' },
  { name: 'Hijau Hutan', hex: '#0B1A11', role: 'Latar gelap', desc: 'Menjaga fokus dan kontras tinggi agar logo dan teks tetap tajam.' },
  { name: 'Emas Kujang', hex: '#E5B22B', role: 'Aksen utama', desc: 'Merujuk kujang kembar dan bintang pada lambang ambalan.' },
  { name: 'Kertas Cetak', hex: '#ECEEF1', role: 'Permukaan baca', desc: 'Memberi kenyamanan baca pada artikel, kartu, dan tabel pengurus.' },
];

export default async function ProfilPage() {
  const members = await getBoardMembersList().catch(() => []);

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 sm:py-14">
      <header className="border-b border-[var(--page-rule)] pb-10">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
          Gudep {SCHOOL_INFO.gudep} · Pangkalan {SCHOOL_INFO.schoolName}
        </p>
        <h1 className="mt-3 text-[clamp(2.4rem,5.4vw,4.8rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--page-ink)]">
          Profil{' '}
          <em className="font-serif text-[1.08em] font-normal italic text-[var(--page-ink-accent)]">
            {SCHOOL_INFO.nickname}
          </em>
        </h1>
        <p className="mt-4 max-w-[66ch] text-base leading-relaxed text-[var(--page-ink-2)]">
          Mengenal sejarah, filosofi lambang, panduan warna resmi, visi-misi, dan
          struktur pengurus {SCHOOL_INFO.ambalanCombined}.
        </p>
      </header>

      {/* Diagram Filosofi Logo KIRANI */}
      <Reveal>
        <section id="filosofi" className="border-b border-[var(--page-rule)] py-14">
          <div className="mb-10">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
              Anatomi Lambang
            </p>
            <h2 className="mt-2 text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-[var(--page-ink)]">
              Filosofi logo{' '}
              <em className="font-serif text-[1.08em] font-normal italic text-[var(--page-ink-accent)]">
                KIRANI
              </em>
            </h2>
            <p className="mt-2 max-w-[60ch] text-sm text-[var(--page-ink-2)]">
              Klik atau arahkan kursor pada angka di logo atau kartu penjelasan di sisi
              kiri dan kanan.
            </p>
          </div>
          <LogoAnatomy />
        </section>
      </Reveal>

      {/* Panduan Warna Percetakan */}
      <Reveal>
        <section className="border-b border-[var(--page-rule)] py-14">
          <div className="zine-card p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-[#0A130D] pb-4">
              <b className="text-xl font-extrabold uppercase tracking-[-0.03em] text-[#0A130D] sm:text-2xl">
                Panduan Warna · KIRANI
              </b>
              <span className="zine-stamp text-[#1F5A36]">Identitas Visual</span>
            </div>

            <div className="divide-y divide-[#0A130D]">
              {COLOR_GUIDE.map((color) => (
                <div
                  key={color.hex}
                  className="grid grid-cols-1 items-center gap-4 py-5 md:grid-cols-[180px_1fr_1.1fr]"
                >
                  <div>
                    <h3 className="text-lg font-bold text-[#0A130D]">{color.name}</h3>
                    <code className="mt-1 block font-mono text-xs text-[#4A524D]">
                      {color.hex}
                    </code>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {['100', '75', '50', '25'].map((pct, i) => (
                      <div
                        key={pct}
                        className="relative aspect-[1.4] border-[1.5px] border-[#0A130D] bg-white"
                        style={{
                          background:
                            i === 0
                              ? color.hex
                              : `radial-gradient(circle, ${color.hex} 0 ${46 - i * 10}%, transparent ${50 - i * 10}%) 0 0 / 8px 8px, #fff`,
                        }}
                      >
                        <span className="absolute bottom-1 left-1 bg-white px-1 text-[10px] font-bold text-[#0A130D]">
                          {pct}
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="text-sm leading-relaxed text-[#4A524D]">
                    <b className="block text-[#0A130D]">{color.role}</b>
                    {color.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* Sejarah + Visi & Misi */}
      <Reveal>
        <section className="border-b border-[var(--page-rule)] py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="zine-card p-6 sm:p-8 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#4A524D]">
                Sejarah Pangkalan
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0A130D] sm:text-3xl">
                Sejarah Singkat
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#2D3630] sm:text-base">
                {HISTORY_PARAGRAPHS.map((paragraph, index) => (
                  <p key={index} className={index === 0 ? 'zine-dropcap' : undefined}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div
                className="zine-card p-6"
                style={{ background: '#E5B22B', '--sh': '#0A130D' } as React.CSSProperties}
              >
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0A130D]">
                  Visi
                </p>
                <p className="mt-3 font-serif text-xl italic leading-snug text-[#0A130D] sm:text-2xl">
                  &ldquo;{VISION_TEXT}&rdquo;
                </p>
              </div>

              <div className="zine-card p-6">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#4A524D]">
                  Misi
                </p>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#2D3630]">
                  {MISSION_LIST.map((mission, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center bg-[#0A130D] text-[11px] font-bold text-[#F3F4F6]">
                        {index + 1}
                      </span>
                      <span>{mission}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {AMBALAN_LIST.map((ambalan) => (
              <div
                key={ambalan.id}
                className="border-[2px] border-[var(--page-rule)] bg-[var(--page-surface)] p-6"
              >
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--page-ink-accent)]">
                  {ambalan.genderLabel} · {ambalan.gudepNumber}
                </p>
                <h3 className="mt-2 text-xl font-bold text-[var(--page-ink)]">
                  {ambalan.name}
                </h3>
                <p className="mt-2 font-serif text-lg italic text-[var(--page-ink)]">
                  &ldquo;{ambalan.tagline}&rdquo;
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--page-ink-2)]">
                  {ambalan.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Struktur Pengurus */}
      <Reveal>
        <section className="pt-14" id="pengurus">
          <div className="mb-6">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
              Dewan Ambalan
            </p>
            <h2 className="mt-2 text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-[var(--page-ink)]">
              Struktur{' '}
              <em className="font-serif text-[1.08em] font-normal italic text-[var(--page-ink-accent)]">
                pengurus
              </em>
            </h2>
          </div>

          <BoardMembersSection members={members} />
        </section>
      </Reveal>
    </div>
  );
}
