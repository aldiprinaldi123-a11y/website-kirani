# PRD — Sistem Informasi Pramuka SMKN 1 Soreang
> Product Requirements Document (MVP)

## 1. Tujuan & Ringkasan Masalah
Sistem ini hadir untuk mendigitalkan informasi Ambalan Ki Hajar Dewantara & R.A Kartini, menggantikan penyebaran info manual yang tidak terpusat. Nilai inti MVP adalah menyediakan portal publik yang responsif dan dashboard admin sederhana untuk manajemen konten berita, galeri, jadwal, serta profil organisasi secara real-time.

## 2. Target Pengguna
*   **Publik (Anggota, Orang Tua, Masyarakat):** Membutuhkan akses cepat ke informasi kegiatan, sejarah ambalan, dan pengumuman resmi tanpa perlu login.
*   **Admin (Pembina & Pengurus):** Membutuhkan alat CRUD intuitif untuk memperbarui konten website, mengunggah foto kegiatan, dan mengelola data pengurus agar informasi selalu akurat.

## 3. Fitur Utama

### F1. Fondasi Infrastruktur & Anti-Sleep
[1 kalimat: Membangun kerangka Next.js, koneksi Supabase, dan endpoint pemeliharaan database.]
Selesai jika:
- Aplikasi berjalan di Vercel dengan tema warna cokelat tua/amber/putih menggunakan Tailwind CSS.
- Endpoint `/api/ping` berfungsi mengembalikan status 200 setelah query `SELECT 1` ke Supabase berhasil dieksekusi.
- Konfigurasi Supabase Auth dan Storage siap digunakan via SDK langsung.

### F2. Profil Ambalan (Prioritas Tinggi)
[1 kalimat: Menampilkan halaman statis/dinamis berisi identitas lengkap kedua Ambalan.]
Selesai jika:
- Halaman "Profil" menampilkan Sejarah, Visi-Misi, dan Struktur Pengurus dari database.
- Data pengurus dapat dibaca oleh publik dalam format tabel atau kartu yang rapi.
- Desain mobile-first memastikan keterbacaan tinggi pada layar kecil.

### F3. Manajemen Konten Admin (CRUD Berita & Jadwal)
[1 kalimat: Dashboard bagi Pembina/Pengurus untuk membuat, membaca, mengubah, dan menghapus berita serta agenda.]
Selesai jika:
- Admin bisa login via Supabase Auth dan mengakses rute privat `/admin`.
- Form input berita/jadwal tersimpan ke PostgreSQL dan langsung tampil di halaman publik.
- Validasi form mencegah submission kosong atau tipe data salah.

### F4. Galeri Foto Interaktif
[1 kalimat: Modul upload gambar ke Supabase Storage dan tampilan grid foto kegiatan.]
Selesai jika:
- Admin dapat mengunggah multi-file gambar yang otomatis tersimpan di bucket Supabase Storage.
- URL gambar yang dihasilkan ditampilkan di halaman "Galeri" publik.
- Gambar memiliki lazy-loading untuk performa optimal.

## 4. Batasan Scope (In-Scope MVP)
*   Autentikasi Admin terbatas pada akun email/password (Supabase Auth).
*   CRUD untuk entitas: Berita, Jadwal, Pengurus, dan Galeri.
*   Halaman Publik: Beranda, Profil, Berita, Galeri, Jadwal, Kontak.
*   Integrasi Lucide React untuk seluruh ikon UI.
*   Deployment otomatis via Vercel dengan cron-job eksternal untuk ping.

## 5. Apa yang Tidak Dibuat (Non-Goals)
*   Sistem pendaftaran anggota online atau database anggota aktif (cukup info statis).
*   Fitur komentar, like, atau interaksi sosial media pada berita/galeri.
*   Multi-role permission kompleks (hanya ada satu level akses: Admin vs Publik).
*   Notifikasi push/email otomatis saat ada berita baru.
*   Integrasi pembayaran atau donasi online.

## 6. Model Data Konsep
*   `profiles`: id (uuid), full_name, role (enum: pembina/pengurus), avatar_url.
*   `news`: id, title, slug, content, image_url, published_at, author_id (FK profiles).
*   `events`: id, title, date_start, date_end, location, description.
*   `gallery`: id, image_url, caption, uploaded_by (FK profiles), created_at.
*   `board_members`: id, name, position, ambalan_type (Ki Hajar/R.A Kartini), photo_url.