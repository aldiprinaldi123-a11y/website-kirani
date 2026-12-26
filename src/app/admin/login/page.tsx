import React from 'react';
import Image from 'next/image';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Calendar, Newspaper, ShieldCheck } from 'lucide-react';
import { SCHOOL_INFO } from '@/data/ambalan-profile';
import { getAdminSession } from '@/lib/supabase/auth';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { LoginForm } from '@/components/admin/LoginForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Login Admin',
};

const PANEL_FEATURES = [
  {
    icon: Newspaper,
    title: 'Buletin & Berita',
    desc: 'Terbitkan liputan kegiatan dan pengumuman resmi ambalan.',
  },
  {
    icon: Calendar,
    title: 'Kalender & Agenda',
    desc: 'Perbarui jadwal latihan rutin dan kegiatan lapangan.',
  },
  {
    icon: ShieldCheck,
    title: 'Galeri & Pengurus',
    desc: 'Kelola dokumentasi foto dan struktur Dewan Ambalan.',
  },
];

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect('/admin');
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--page)] px-4 py-10 text-[var(--page-ink)] sm:px-6">
      <div className="w-full max-w-4xl">
        <div
          className="zine-card grid grid-cols-1 overflow-hidden lg:grid-cols-12"
          style={{ '--sh': '#2F7D4C' } as React.CSSProperties}
        >
          {/* Left Editorial Brand Panel */}
          <aside
            className="flex flex-col justify-between border-b-[3px] border-[#0A130D] p-7 text-[#F3F4F6] sm:p-9 lg:col-span-5 lg:border-b-0 lg:border-r-[3px]"
            style={{
              background:
                'repeating-linear-gradient(0deg,transparent 0 23px,rgba(243,244,246,.07) 23px 24px),repeating-linear-gradient(90deg,transparent 0 23px,rgba(243,244,246,.07) 23px 24px),#1F5A36',
            }}
          >
            <div>
              <div className="inline-flex border-[2.5px] border-[#0A130D] bg-[#FAF9F5] p-2.5 shadow-[4px_4px_0_#0A130D]">
                <Image
                  src="/images/kirani-color.png"
                  alt={`Logo Ambalan ${SCHOOL_INFO.nickname}`}
                  width={56}
                  height={65}
                  priority
                  className="h-14 w-auto object-contain"
                />
              </div>

              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E5B22B]">
                Gudep {SCHOOL_INFO.gudep} · {SCHOOL_INFO.schoolName}
              </p>

              <h1 className="mt-2 text-3xl font-extrabold leading-[0.98] tracking-[-0.04em] text-[#F3F4F6] sm:text-4xl">
                Panel Pengelola{' '}
                <em className="font-serif text-[1.08em] font-normal italic text-[#E5B22B]">
                  {SCHOOL_INFO.nickname}
                </em>
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#ECEEF1]/90">
                Akses khusus Pembina &amp; Pengurus {SCHOOL_INFO.ambalanCombined}.
              </p>
            </div>

            <ul className="mt-8 space-y-3.5 border-t border-[#F3F4F6]/20 pt-6">
              {PANEL_FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center border-[1.5px] border-[#0A130D] bg-[#E5B22B] text-[#0A130D]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#F3F4F6]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#ECEEF1]/80">
                        {item.desc}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Right Form Panel (always crisp light paper with light color-scheme for autofill) */}
          <main className="flex flex-col justify-between bg-[var(--paper)] p-7 text-[#0A130D] [color-scheme:light] sm:p-10 lg:col-span-7">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1F5A36]">
                Autentikasi Admin
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0A130D] sm:text-3xl">
                Masuk Akun Admin
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A524D]">
                Gunakan email dan kata sandi akun pengelola yang telah didaftarkan.
              </p>

              <div className="mt-7">
                <LoginForm supabaseConfigured={isSupabaseConfigured()} />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#0A130D]/15 pt-5 text-xs">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-bold text-[#1F5A36] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Kembali ke Portal Publik
              </Link>
              <span className="font-mono text-[11px] text-[#4A524D]">
                Sesi aman · HTTP-only
              </span>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
