import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar } from 'lucide-react';
import { formatDateId } from '@/lib/format';
import { getNewsDetailBySlug } from '@/services/news.service';

export const dynamic = 'force-dynamic';

interface BeritaDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BeritaDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNewsDetailBySlug(slug).catch(() => null);
  if (!article) {
    return { title: 'Berita tidak ditemukan' };
  }
  return {
    title: article.title,
    description: article.content.slice(0, 150),
  };
}

export default async function BeritaDetailPage({ params }: BeritaDetailProps) {
  const { slug } = await params;
  const article = await getNewsDetailBySlug(slug).catch(() => null);

  if (!article) {
    notFound();
  }

  const paragraphs = article.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-[860px] px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/berita"
        className="zine-tlink inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--page-ink)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Buletin
      </Link>

      <div className="zine-news mt-6 p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-[#0A130D] pb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4A524D]">
          <span>Buletin KIRANI</span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <time dateTime={article.published_at}>
              {formatDateId(article.published_at)}
            </time>
          </span>
        </div>

        <h1 className="mt-5 text-[clamp(1.8rem,4vw,3.1rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#0A130D]">
          {article.title}
        </h1>

        {article.image_url && (
          <div className="mt-6 overflow-hidden border-[2px] border-[#0A130D] bg-neutral-200">
            <img
              src={article.image_url}
              alt={article.title}
              loading="lazy"
              className="max-h-[460px] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-7 max-w-[68ch] space-y-5 text-base leading-relaxed text-[#0A130D]">
          {paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={index === 0 ? 'zine-dropcap whitespace-pre-line' : 'whitespace-pre-line'}
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </article>
  );
}
