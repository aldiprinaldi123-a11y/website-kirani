# Panduan Arsitektur & Aturan Teknis: Buatkan PRD singkat dalam format Markdown untuk proyek websi

## Pilihan Teknologi (Tech Stack)
- **Fullstack Framework**: Next.js
- **Database**: Supabase
- **Deploy**: Vercel
- **Pola Arsitektur**: fullstack

## Keputusan Spesifikasi & Pertanyaan Terjawab
- **Siapa saja yang boleh jadi admin?**: Pembina & Pengurus
- **Fitur apa yang paling penting di awal?**: Profil Ambalan
- **Apakah perlu fitur daftar anggota online?**: Tidak, cukup info

## Konvensi Rekayasa Perangkat Lunak
1. **Keterbacaan**: Utamakan kode yang jelas dan memiliki kepemilikan layer yang tegas.
2. **Keamanan Boundary**: Validasi semua input pengguna di API boundary (server-side).
3. **Konsistensi Gaya**: Ikuti pola penamaan file dan struktur folder yang sudah ada di codebase.
