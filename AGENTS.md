# AGENTS.md — Buatkan PRD singkat dalam format Markdown untuk proyek websi

> Project Idea: Buatkan PRD singkat dalam format Markdown untuk proyek website berikut:

- **Nama Proyek:** Sistem Informasi Pramuka SMKN 1 Soreang
- **Ambalan:** Ki Hajar Dewantara & R.A Kartini
- **Tech Stack:** Next.js (App Router, TypeScript, Tailwind CSS) + Supabase (PostgreSQL & Storage via direct SDK `@supabase/supabase-js`, tanpa Prisma) + Deploy di Vercel.
- **Anti-Sleep 24/7:** Sertakan 1 endpoint `/api/ping` (query `SELECT 1` ke Supabase) untuk di-ping berkala oleh cron-job.org / UptimeRobot agar database gratis tidak sleep.
- **Desain:** Modern, mobile-first, tema warna cokelat tua, amber/emas, dan putih bersih. Pakai ikon Lucide React (tanpa emoji).

**Fitur Utama:**
1. **Publik:** Beranda, Profil Ambalan (sejarah, visi-misi, struktur pengurus), Berita/Pengumuman, Galeri Foto, Jadwal/Agenda, dan Kontak.
2. **Admin:** Login (Supabase Auth) + Dashboard CRUD Berita, Galeri (upload ke Supabase Storage), Jadwal, dan Pengurus.

**Isi PRD yang Dibutuhkan:**
1. Ringkasan & Tujuan Proyek
2. Fitur & Role Pengguna (Publik vs Admin)
3. Skema Database Supabase (SQL singkat + relasi dasar)
4. Daftar Route/Halaman Next.js (termasuk `/api/ping`)
5. Langkah Pengerjaan Singkat (Roadmap)
> Tech Stack: Next.js, Supabase, Vercel
> Note: `CLAUDE.md` imports this file (`@AGENTS.md`) as the single source of truth.

## 1. Build, Test & Run Commands
- **Frontend / Node Install**: `npm install` (atau `pnpm install` jika memakai `pnpm-lock.yaml`).
- **Dev Server**: `npm run dev`
- **Build & Typecheck**: `npx tsc --noEmit && npm run build`
- **Test & Lint**: `npm test && npm run lint`

## 2. Code Conventions & Architecture
- Pisahkan tanggung jawab antar layer (handler/route, business logic/service, dan data access/repository) agar mudah diuji.
- Validasi semua input pengguna di API boundary (server-side) dan kembalikan pesan error yang jelas tanpa membocorkan stack trace internal.
- Gunakan penamaan file, tipe, dan variabel yang konsisten dengan struktur folder yang sudah ada di repository.
- Tulis kode ringkas, modular, dan hindari duplikasi logika (ekstrak helper jika pola berulang).
- Di Next.js App Router, utamakan Server Components secara default dan gunakan `'use client'` hanya untuk komponen interaktif.

## 3. Aturan "Jangan Lakukan X" (Guardrails)
- **Jangan kerjakan fitur di luar scope**: Selalu cek bagian *Batasan Scope* dan *Non-Goals* di `docs/PRD.md` sebelum menambah modul baru.
- **Jangan ubah tech stack atau arsitektur** yang sudah dikunci di `docs/architecture.md` tanpa persetujuan eksplisit.
- **Jangan hardcode secret, API key, atau credential** di source code; selalu gunakan environment variable.
- **Jangan berhenti menunggu persetujuan per fitur**: kerjakan semua fitur di `docs/PRD.md` berurutan sampai aplikasi jalan. Tanya user hanya kalau ada keputusan yang tidak tertulis di dokumen.
- **Jangan lanjut ke fitur berikutnya sebelum build/test lulus** untuk fitur yang baru selesai.
- **Jangan lewati validasi atau hapus test** hanya agar build terlihat hijau.
- **Jangan baca semua dokumen sekaligus**: Muat file di `docs/` dan `SKILL.md` secara *on-demand* hanya saat dibutuhkan task aktif.

## 4. Project Knowledge Index (LOAD ON-DEMAND)
Do NOT read all files at once. Read specific documents only when needed for the active task:
- **Product Requirements, Scope & Non-Goals**: Read `docs/PRD.md` when planning features, checking user flows, or verifying what is in-scope vs non-goals.
- **User Flow**: Read `docs/feature-map.md` when building screens, navigation, and user-facing logic.
- **Architecture Guidelines**: Read `docs/architecture.md` before writing code to follow stack decisions and specifications.
- **Design System**: Read `docs/design.md` before building or styling any UI: colors, fonts, spacing, and component rules come only from its tokens.

## 5. Active Agent Skills
Skills provide specialized procedures. Load the corresponding `SKILL.md` only when working on a matching task:
- **Ponytail Audit** (`ponytail-audit`): Quality audit of the whole repo: bugs, security, real load, missing tests, speed, and what to delete. Most important first.
  Reference: `.agents/skills/ponytail-audit/SKILL.md`
