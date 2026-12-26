-- =============================================================================
-- Data Awal (Seed) Sistem Informasi Pramuka SMKN 1 Soreang
-- Jalankan setelah supabase/schema.sql (opsional, untuk contoh data awal).
-- =============================================================================

insert into public.board_members (name, position, ambalan_type, photo_url, sort_order)
values
  ('Rizky Pratama Putra', 'Pradana Putra', 'Ki Hajar', null, 1),
  ('Fajar Nugroho', 'Pemangku Adat Putra', 'Ki Hajar', null, 2),
  ('Bagas Saputra', 'Kerani (Sekretaris) Putra', 'Ki Hajar', null, 3),
  ('Dimas Wahyu Hidayat', 'Hartaka (Bendahara) Putra', 'Ki Hajar', null, 4),
  ('Siti Rahmawati', 'Pradana Putri', 'R.A Kartini', null, 1),
  ('Nadia Putri Aulia', 'Pemangku Adat Putri', 'R.A Kartini', null, 2),
  ('Intan Permata Sari', 'Kerani (Sekretaris) Putri', 'R.A Kartini', null, 3),
  ('Salma Nurul Azizah', 'Hartaka (Bendahara) Putri', 'R.A Kartini', null, 4)
on conflict do nothing;

insert into public.news (title, slug, content, image_url, published_at)
values
  (
    'Pembukaan Latihan Gabungan Semester Genap Ambalan Ki Hajar Dewantara dan R.A Kartini',
    'pembukaan-latihan-gabungan-semester-genap',
    E'Ambalan Ki Hajar Dewantara dan R.A Kartini Pangkalan SMKN 1 Soreang resmi membuka rangkaian latihan gabungan semester genap di lapangan utama sekolah.\n\nKegiatan dibuka dengan apel pagi yang dipimpin oleh Pembina Gudep, diikuti materi kepramukaan dasar, tali-temali, serta penguatan kedisiplinan dan kerja sama tim bagi seluruh anggota kelas X dan XI.\n\nSeluruh anggota diharapkan membawa seragam lengkap, atribut ambalan, serta buku catatan latihan setiap hari Jumat sesuai jadwal rutin.',
    null,
    now() - interval '3 days'
  ),
  (
    'Persiapan Pelantikan Bantara Angkatan Terbaru',
    'persiapan-pelantikan-bantara-angkatan-terbaru',
    E'Panitia Dewan Ambalan mulai mematangkan persiapan kegiatan Pelantikan Penegak Bantara tahun ajaran ini. Calon Bantara diwajibkan menuntaskan pengujian Syarat Kecakapan Umum (SKU) dan mengikuti sesi pembekalan wawasan kebangsaan.\n\nInformasi teknis perlengkapan dan jadwal pengumpulan berkas dapat dipantau secara berkala melalui halaman Jadwal pada portal ini atau langsung menghubungi sekretariat sanggar pramuka.',
    null,
    now() - interval '7 days'
  )
on conflict (slug) do nothing;

insert into public.events (title, date_start, date_end, location, description)
values
  (
    'Latihan Rutin Mingguan',
    now() + interval '5 days',
    now() + interval '5 days' + interval '2 hours',
    'Lapangan Utama SMKN 1 Soreang',
    'Materi pionering dasar, PBB bertongkat, dan evaluasi kegiatan mingguan bersama Dewan Ambalan.'
  ),
  (
    'Rapat Koordinasi Dewan Ambalan',
    now() + interval '10 days',
    now() + interval '10 days' + interval '2 hours',
    'Sanggar Pramuka SMKN 1 Soreang',
    'Pembahasan agenda pelantikan Penegak Bantara dan pembagian tugas kepanitiaan semester ini.'
  ),
  (
    'Bakti Sosial Lingkungan Sekolah',
    now() + interval '19 days',
    now() + interval '19 days' + interval '4 hours',
    'Area SMKN 1 Soreang dan Sekitarnya',
    'Aksi bersih lingkungan, penghijauan area sekolah, dan edukasi pengelolaan sampah.'
  )
on conflict do nothing;
