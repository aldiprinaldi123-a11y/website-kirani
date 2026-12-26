'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { SCHOOL_INFO } from '@/data/ambalan-profile';

const MAPS_EMBED_URL =
  'https://maps.google.com/maps?q=SMKN+1+Soreang,+Bandung&t=&z=16&ie=UTF8&iwloc=&output=embed';
const MAPS_EXTERNAL_URL =
  'https://www.google.com/maps/search/?api=1&query=SMKN+1+Soreang+Bandung';

interface LocationMapCardProps {
  compact?: boolean;
}

export function LocationMapCard({ compact = false }: LocationMapCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loadMap, setLoadMap] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || loadMap) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setLoadMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMap]);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(
        `${SCHOOL_INFO.schoolName}, ${SCHOOL_INFO.address}`
      );
      setCopied(true);
      toast.success('Alamat sekolah berhasil disalin.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Tidak dapat menyalin alamat secara otomatis.');
    }
  };

  return (
    <article
      ref={containerRef}
      className="zine-card overflow-hidden"
      style={{ '--sh': '#2F7D4C' } as React.CSSProperties}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#0A130D] bg-[#1F5A36] px-5 py-3 text-[#F3F4F6]">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]">
          <MapPin className="h-4 w-4 text-[#E5B22B]" aria-hidden="true" />
          <span>Lokasi Pangkalan · {SCHOOL_INFO.schoolName}</span>
        </div>
        <span className="border border-[#E5B22B]/60 bg-[#0B1A11] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#E5B22B]">
          Gudep {SCHOOL_INFO.gudep}
        </span>
      </header>

      <div
        className={`relative w-full border-b-[2.5px] border-[#0A130D] bg-[#DFE4E0] ${
          compact ? 'h-[300px] sm:h-[340px]' : 'h-[340px] sm:h-[420px]'
        }`}
      >
        {loadMap ? (
          <iframe
            title={`Peta Lokasi ${SCHOOL_INFO.schoolName}`}
            src={MAPS_EMBED_URL}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
            allowFullScreen
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center border-[2px] border-[#0A130D] bg-[#E5B22B] text-[#0A130D] shadow-[4px_4px_0_#0A130D]">
              <MapPin className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="max-w-sm text-sm font-semibold text-[#0A130D]">
              {SCHOOL_INFO.schoolName} · Kec. Soreang, Kab. Bandung
            </p>
            <button
              type="button"
              onClick={() => setLoadMap(true)}
              className="zine-btn zine-btn-sm"
            >
              <span>Tampilkan Peta Interaktif</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col justify-between gap-4 bg-[var(--paper)] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#1F5A36]">
            {SCHOOL_INFO.secretariat}
          </p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-[#0A130D]">
            {SCHOOL_INFO.address}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyAddress}
            className="inline-flex h-10 items-center gap-2 border-[1.5px] border-[#0A130D] bg-white px-3.5 text-xs font-bold text-[#0A130D] shadow-[3px_3px_0_#0A130D] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_#0A130D]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#1F5A36]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'Tersalin' : 'Salin Alamat'}</span>
          </button>

          <a
            href={MAPS_EXTERNAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="zine-btn zine-btn-sm"
          >
            <span>Buka di Maps</span>
            <span className="zine-btn-v">
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>
    </article>
  );
}
