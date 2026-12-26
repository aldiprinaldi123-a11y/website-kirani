'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface AnatomyPart {
  num: number;
  title: string;
  desc: string;
  pinPos: { left: string; top: string };
}

const ANATOMY_PARTS: AnatomyPart[] = [
  {
    num: 1,
    title: 'Perisai Hijau',
    desc: 'Melambangkan keteguhan hati, perlindungan, kesuburan semangat belajar, serta kesiapsiagaan anggota menjaga nama baik Pangkalan SMKN 1 Soreang.',
    pinPos: { left: '50%', top: '12%' },
  },
  {
    num: 2,
    title: 'Kujang Kembar',
    desc: 'Pusaka khas Jawa Barat berwarna kuning emas sebagai simbol identitas budaya Sunda, kebijaksanaan, serta keberanian bertindak.',
    pinPos: { left: '78%', top: '46%' },
  },
  {
    num: 3,
    title: 'Tunas Kelapa Kembar',
    desc: 'Lambang Gerakan Pramuka Indonesia yang melambangkan anggota yang serbaguna, tahan uji, dan terus bertumbuh memberi manfaat.',
    pinPos: { left: '38%', top: '48%' },
  },
  {
    num: 4,
    title: 'WOSM & Tangan',
    desc: 'Lambang kepanduan dunia (ungu) dan tangan terbuka putih yang menggambarkan persaudaraan, pelayanan tulus, dan semangat kerja sama.',
    pinPos: { left: '50%', top: '72%' },
  },
];

export function LogoAnatomy() {
  const [activeNum, setActiveNum] = useState<number>(1);
  const leftParts = ANATOMY_PARTS.slice(0, 2);
  const rightParts = ANATOMY_PARTS.slice(2, 4);

  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_minmax(280px,360px)_1fr]">
      {/* Callouts kiri */}
      <div className="space-y-8 pl-2 sm:pl-0">
        {leftParts.map((part) => {
          const active = activeNum === part.num;
          return (
            <button
              key={part.num}
              type="button"
              onClick={() => setActiveNum(part.num)}
              onMouseEnter={() => setActiveNum(part.num)}
              className={cn(
                'zine-card relative w-full p-5 text-left transition-transform duration-200',
                active
                  ? '-translate-y-1 border-[#0A130D] bg-[#E5B22B]'
                  : 'bg-[var(--paper)] hover:-translate-y-0.5'
              )}
            >
              <span className="absolute -left-2 -top-3 grid h-8 w-8 place-items-center rounded-full border-[2px] border-[#0A130D] bg-[#2F7D4C] text-xs font-extrabold text-[#F3F4F6] sm:-left-4 sm:-top-4 sm:h-9 sm:w-9 sm:text-sm">
                {part.num}
              </span>
              <h3 className="text-lg font-bold tracking-tight text-[#0A130D]">
                {part.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#2D3630]">
                {part.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Logo tengah dengan pin bernomor */}
      <div className="relative mx-auto aspect-[4/4.6] w-full max-w-[340px] border-[3px] border-[var(--page-ink)] bg-[#FAF9F5] p-6 shadow-[10px_10px_0_#2F7D4C]">
        <Image
          src="/images/kirani-color.png"
          alt="Diagram filosofi elemen logo KIRANI"
          width={280}
          height={323}
          className="h-full w-full object-contain"
        />

        {ANATOMY_PARTS.map((part) => {
          const active = activeNum === part.num;
          return (
            <button
              key={part.num}
              type="button"
              onClick={() => setActiveNum(part.num)}
              aria-label={`Lihat arti ${part.num}: ${part.title}`}
              className={cn(
                'zine-pin absolute z-10 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-[#0A130D] text-xs font-extrabold transition-transform',
                active
                  ? 'scale-125 bg-[#E5B22B] text-[#0A130D]'
                  : 'bg-[#2F7D4C] text-[#F3F4F6]'
              )}
              style={{ left: part.pinPos.left, top: part.pinPos.top }}
            >
              {part.num}
            </button>
          );
        })}
      </div>

      {/* Callouts kanan */}
      <div className="space-y-8 pl-2 sm:pl-0">
        {rightParts.map((part) => {
          const active = activeNum === part.num;
          return (
            <button
              key={part.num}
              type="button"
              onClick={() => setActiveNum(part.num)}
              onMouseEnter={() => setActiveNum(part.num)}
              className={cn(
                'zine-card relative w-full p-5 text-left transition-transform duration-200',
                active
                  ? '-translate-y-1 border-[#0A130D] bg-[#E5B22B]'
                  : 'bg-[var(--paper)] hover:-translate-y-0.5'
              )}
            >
              <span className="absolute -left-2 -top-3 grid h-8 w-8 place-items-center rounded-full border-[2px] border-[#0A130D] bg-[#2F7D4C] text-xs font-extrabold text-[#F3F4F6] sm:-left-4 sm:-top-4 sm:h-9 sm:w-9 sm:text-sm">
                {part.num}
              </span>
              <h3 className="text-lg font-bold tracking-tight text-[#0A130D]">
                {part.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#2D3630]">
                {part.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
