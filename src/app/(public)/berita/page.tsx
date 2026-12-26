import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Newspaper } from 'lucide-react';
import { formatDateId, getExcerpt } from '@/lib/format';
import { getNewsList } from '@/services/news.service';
import { Reveal } from '@/components/motion/Reveal';
import { EmptyState } from '@/components/ui/EmptyState';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Buletin & Berita',
  description:
    'Kumpulan berita terbaru dan pengumuman resmi Pramuka SMKN 1 Soreang.',
};

export default async function BeritaPage() {
  const news = await getNewsList().catch(() => []);

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 sm:py-14">
      <header className="border-b border-[var(--page-rule)] pb-8">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
          Buletin &amp; Pengumuman
        </p>
        <h1 className="mt-3 text-[clamp(2.4rem,5vw,4.4rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--page-ink)]">
          Kabar{' '}
          <em className="font-serif text-[1.08em] font-normal italic text-[var(--page-ink-accent)]">
            ambalan
          </em>
        </h1>
        <p className="mt-3 max-w-[66ch] text-base text-[var(--page-ink-2)]">
          Liputan kegiatan, pengumuman resmi, dan informasi penting bagi anggota serta
          orang tua siswa SMKN 1 Soreang.
        </p>
      </header>

      <Reveal className="mt-10">
        {news.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="Belum ada berita yang dipublikasikan"
            description="Admin belum menambahkan artikel berita atau pengumuman. Silakan periksa kembali nanti."
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {news.map((item) => (
              <article key={item.id} className="zine-card group flex flex-col overflow-hidden">
                <Link href={`/berita/${item.slug}`} className="flex h-full flex-col">
                  {item.image_url ? (
                    <div className="aspect-[16/10] w-full overflow-hidden border-b-[2.5px] border-[#0A130D] bg-neutral-200">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[16/10] w-full items-center justify-center border-b-[2.5px] border-[#0A130D] bg-[#1F5A36] text-[#E5B22B]">
                      <Newspaper className="h-10 w-10" aria-hidden="true" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A524D]">
                        {formatDateId(item.published_at)}
                      </p>
                      <h2 className="mt-1.5 text-xl font-bold leading-snug tracking-tight text-[#0A130D] line-clamp-2">
                        {item.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#4A524D] line-clamp-3">
                        {getExcerpt(item.content, 150)}
                      </p>
                    </div>
                    <span className="zine-tlink mt-4 self-start text-xs font-bold uppercase tracking-wider text-[#0A130D]">
                      Baca Lengkap
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </Reveal>
    </div>
  );
}
