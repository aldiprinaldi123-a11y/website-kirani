# Sistem Informasi Pramuka SMKN 1 Soreang

Portal informasi resmi **Ambalan Ki Hajar Dewantara & R.A Kartini** Pangkalan SMKN 1 Soreang, dibangun dengan Next.js (App Router, TypeScript, Tailwind CSS v4), Supabase (PostgreSQL, Auth, Storage via `@supabase/supabase-js` langsung tanpa Prisma), dan Lucide React.

## Fitur Utama

### Portal Publik
- **Beranda** (`/`): Identitas kedua ambalan, berita terbaru, agenda terdekat, dan cuplikan galeri.
- **Profil Ambalan** (`/profil`): Sejarah, visi-misi, profil satuan putra/putri, dan struktur pengurus dari database dengan filter per ambalan.
- **Berita & Pengumuman** (`/berita` & `/berita/[slug]`): Daftar dan halaman baca artikel berita.
- **Galeri Foto** (`/galeri`): Grid dokumentasi kegiatan dengan lazy-loading dan lightbox pratinjau.
- **Jadwal & Agenda** (`/jadwal`): Jadwal latihan rutin dan agenda kegiatan dari database.
- **Kontak** (`/kontak`): Alamat sekretariat, jadwal latihan, dan informasi kontak resmi.

### Dashboard Admin
- **Login Admin** (`/admin/login`): Autentikasi email/password via Supabase Auth (disimpan dalam cookie `HttpOnly`).
- **Ringkasan Dashboard** (`/admin`): Jumlah data setiap entitas dan tombol uji koneksi `/api/ping`.
- **CRUD Berita** (`/admin/berita`): Tambah, edit, dan hapus berita dengan validasi form.
- **CRUD Jadwal** (`/admin/jadwal`): Tambah, edit, dan hapus agenda dengan validasi rentang tanggal.
- **CRUD Galeri** (`/admin/galeri`): Unggah multi-file gambar (JPG/PNG/WebP, maks. 5 MB) ke Supabase Storage dan hapus foto.
- **CRUD Pengurus** (`/admin/pengurus`): Kelola susunan pengurus Ambalan Ki Hajar Dewantara & R.A Kartini.

### Endpoint Anti-Sleep
- **`GET /api/ping`**: Menjalankan query `SELECT 1` ke Supabase melalui fungsi SQL `public.ping()` (dengan fallback ringan ke tabel `profiles`). Mengembalikan HTTP `200` saat database aktif.

## Setup Lokal

1. Salin file contoh environment variable:
   ```bash
   cp .env.example .env.local
   ```
   Lalu isi nilai berikut dari **Supabase Dashboard -> Project Settings -> API**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

2. Jalankan skema database di **Supabase SQL Editor**:
   - Buka `supabase/schema.sql`, salin seluruh isinya, lalu klik **Run**.
   - *(Opsional)* Jalankan `supabase/seed.sql` untuk mengisi contoh data pengurus, berita, dan jadwal awal.

3. Buat akun Admin pertama di **Supabase Dashboard -> Authentication -> Users -> Add user** (email & password). Trigger `on_auth_user_created` akan otomatis membuat baris profil di tabel `public.profiles`.

4. Instal dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
   Buka `http://localhost:3000`.

## Perintah Pengujian & Build

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

## Deploy ke Vercel & Anti-Sleep 24/7

1. Push repositori ke GitHub dan import proyek di Vercel.
2. Tambahkan environment variable `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di Vercel Project Settings.
3. Setelah deploy selesai, daftarkan URL `https://<domain-anda>.vercel.app/api/ping` pada **cron-job.org** atau **UptimeRobot** dengan interval berkala (misalnya setiap 12 jam atau setiap hari) agar database Supabase free tier tidak sleep.
