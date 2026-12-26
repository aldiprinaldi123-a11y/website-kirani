import React from 'react';
import Link from 'next/link';
import { SCHOOL_INFO } from '@/data/ambalan-profile';

export function PublicFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="ramp-top bg-[var(--page-2)] pb-8 pt-16 text-[var(--page-ink)] sm:pt-24"
      style={{ '--ramp-c': 'var(--page-2)' } as React.CSSProperties}
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <p
          aria-hidden="true"
          className="silver select-none text-center text-[clamp(4.2rem,21vw,16rem)] font-extrabold leading-[0.82] tracking-[-0.06em]"
        >
          KIRANI
        </p>

        <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[var(--page-rule)] pt-8 sm:grid-cols-3">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
              Tentang
            </h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--page-ink-2)]">
              Portal informasi resmi {SCHOOL_INFO.ambalanCombined}, Pangkalan{' '}
              {SCHOOL_INFO.schoolName}. Satyaku Kudarmakan, Darmaku Kubaktikan.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
              Halaman
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--page-ink-2)]">
              <li>
                <Link href="/profil" className="zine-tlink hover:text-[var(--page-ink)]">
                  Profil &amp; Filosofi Logo
                </Link>
              </li>
              <li>
                <Link href="/berita" className="zine-tlink hover:text-[var(--page-ink)]">
                  Buletin Berita
                </Link>
              </li>
              <li>
                <Link href="/galeri" className="zine-tlink hover:text-[var(--page-ink)]">
                  Galeri Folder 3D
                </Link>
              </li>
              <li>
                <Link href="/jadwal" className="zine-tlink hover:text-[var(--page-ink)]">
                  Kalender Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/kontak" className="zine-tlink hover:text-[var(--page-ink)]">
                  Kontak &amp; Sekretariat
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
              Sekretariat
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--page-ink-2)]">
              <li>{SCHOOL_INFO.secretariat}</li>
              <li>{SCHOOL_INFO.phone}</li>
              <li>{SCHOOL_INFO.email}</li>
              <li>{SCHOOL_INFO.instagram}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3">
          <p className="zine-chip">
            <span className="zine-chip-k">{year}</span>
            <span>{SCHOOL_INFO.organizationName}</span>
          </p>
          <p className="zine-chip">
            <span className="zine-chip-k">Gudep</span>
            <span>{SCHOOL_INFO.gudep}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
