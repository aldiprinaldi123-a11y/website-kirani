import React from 'react';
import type { Metadata } from 'next';
import { Clock, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { SCHOOL_INFO } from '@/data/ambalan-profile';
import { Reveal } from '@/components/motion/Reveal';
import { LocationMapCard } from '@/components/public/LocationMapCard';
import { SocialLinksPreview } from '@/components/public/SocialLinksPreview';
import { Badge } from '@/components/ui/Badge';

export const metadata: Metadata = {
  title: 'Kontak',
  description:
    'Informasi alamat sekretariat, jadwal latihan rutin, dan kanal media sosial resmi Pramuka SMKN 1 Soreang.',
};

export default function KontakPage() {
  return (
    <div className="mx-auto max-w-[1240px] space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <header className="border-b border-[var(--page-rule)] pb-8">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
          Hubungi Kami
        </p>
        <h1 className="mt-3 text-[clamp(2.4rem,5vw,4.4rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--page-ink)]">
          Kontak &amp;{' '}
          <em className="font-serif text-[1.08em] font-normal italic text-[var(--page-ink-accent)]">
            sekretariat
          </em>
        </h1>
        <p className="mt-3 max-w-[68ch] text-base text-[var(--page-ink-2)]">
          Untuk pertanyaan seputar kegiatan kepramukaan, surat-menyurat, atau koordinasi
          orang tua siswa, silakan hubungi sekretariat Pangkalan {SCHOOL_INFO.schoolName}.
        </p>
      </header>

      <Reveal>
        <SocialLinksPreview />
      </Reveal>

      <Reveal className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="zine-card p-6 sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-[#0A130D]">
            Informasi Sekretariat
          </h2>
          <ul className="mt-5 space-y-5 text-sm text-[#2D3630]">
            <li className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A130D] bg-[#1F5A36] text-[#E5B22B]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-bold text-[#0A130D]">Alamat Sekolah</p>
                <p className="mt-0.5 leading-relaxed">{SCHOOL_INFO.address}</p>
                <p className="mt-1 text-xs text-[#4A524D]">{SCHOOL_INFO.secretariat}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A130D] bg-[#1F5A36] text-[#E5B22B]">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-bold text-[#0A130D]">Telepon Sekolah</p>
                <p className="mt-0.5">{SCHOOL_INFO.phone}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A130D] bg-[#1F5A36] text-[#E5B22B]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-bold text-[#0A130D]">Email Resmi</p>
                <p className="mt-0.5">{SCHOOL_INFO.email}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A130D] bg-[#E5B22B] text-[#0A130D]">
                <Instagram className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-bold text-[#0A130D]">Media Sosial</p>
                <p className="mt-0.5">{SCHOOL_INFO.instagram}</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="space-y-6">
          <div className="zine-card p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-[#1F5A36]" aria-hidden="true" />
              <h2 className="text-2xl font-bold tracking-tight text-[#0A130D]">
                Jam Latihan &amp; Layanan
              </h2>
            </div>
            <div className="mt-5 space-y-4">
              {SCHOOL_INFO.routineSchedule.map((item) => (
                <div
                  key={item.day}
                  className="border-[1.5px] border-[#0A130D] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#1F5A36]">{item.day}</p>
                    <Badge variant="secondary">{item.time}</Badge>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#0A130D]">
                    {item.activity}
                  </p>
                  <p className="mt-1 text-xs text-[#4A524D]">{item.location}</p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="zine-card p-6"
            style={{ background: '#E5B22B', '--sh': '#0A130D' } as React.CSSProperties}
          >
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0A130D]">
              Informasi Keanggotaan
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#0A130D]">
              Portal ini tidak menyediakan formulir pendaftaran anggota online. Siswa{' '}
              {SCHOOL_INFO.schoolName} yang ingin bergabung dapat hadir langsung ke
              Sanggar Pramuka pada jam latihan rutin atau menghubungi Pembina Gudep.
            </p>
          </div>
        </div>
      </Reveal>

      <Reveal>
        <LocationMapCard />
      </Reveal>
    </div>
  );
}
