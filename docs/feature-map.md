# Flow Aplikasi: Buatkan PRD singkat dalam format Markdown untuk proyek websi

## Diagram Alur Pengguna (Mermaid)

```mermaid
flowchart TD
  %% Nodes
  start(["Kunjungi Beranda"]):::terminal
  view_profile["Lihat Profil Ambalan"]
  check_admin{"Butuh Kelola Data?"}:::decision
  login["Login Admin"]
  dashboard["Akses Dashboard"]
  manage_content["Kelola Konten CRUD"]
  save_success{"Simpan Berhasil?"}:::decision
  end_public(["Informasi Tersedia"]):::terminal
  end_admin(["Data Terkelola"]):::terminal

  %% Edges / Relations
  start --> view_profile
  view_profile --> check_admin
  check_admin -->|Tidak| end_public
  check_admin -->|Ya| login
  login --> dashboard
  dashboard --> manage_content
  manage_content --> save_success
  save_success -->|Ya| end_admin
  save_success -->|Tidak| manage_content

  %% Visual Styling
  classDef terminal fill:#2a706b,stroke:#1f5550,color:#ffffff,stroke-width:2px;
  classDef decision fill:#fdecea,stroke:#e0605c,color:#1f2421,stroke-width:2px;
```

## Langkah Alur
1. Kunjungi Beranda (Mulai)
2. Lihat Profil Ambalan (Langkah)
3. Butuh Kelola Data? (Keputusan)
4. Login Admin (Langkah)
5. Akses Dashboard (Langkah)
6. Kelola Konten CRUD (Langkah)
7. Simpan Berhasil? (Keputusan)
8. Informasi Tersedia (Selesai)
9. Data Terkelola (Selesai)
