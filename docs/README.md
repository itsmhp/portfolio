# Rencana Website Portfolio Hanif Pratama

Dokumen ini adalah titik awal. Rencana dan panduan dipecah ke enam file supaya mudah dibaca dan diubah.

| File | Isi |
|---|---|
| [01-konsep-kreatif.md](01-konsep-kreatif.md) | Ide besar, peta halaman, gaya visual, fitur khas |
| [02-arsitektur-teknis.md](02-arsitektur-teknis.md) | Teknologi, struktur folder, model data, alur deploy |
| [03-data-sensitif.md](03-data-sensitif.md) | Cara menampilkan data sensitif dengan kode 6 angka yang benar-benar aman |
| [04-cara-edit-konten.md](04-cara-edit-konten.md) | Cara mengubah isi website tanpa menyentuh kode |
| [05-roadmap.md](05-roadmap.md) | Tahapan kerja, status tiap fase, keputusan yang masih terbuka |
| [06-deploy.md](06-deploy.md) | Langkah menaruh website online: GitHub, Vercel, Upstash, Resend |

## Status (21 Des 2026)

Semua fase pembangunan sudah selesai dan diuji di laptop. Yang tersisa hanya rilis online, yang butuh akun milik Hanif sendiri. Lihat [06-deploy.md](06-deploy.md).

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Jalankan website di `localhost:4321`, editor di `localhost:4321/keystatic` |
| `npm run build` | Build untuk Vercel, lalu cek otomatis tidak ada data pribadi yang bocor |
| `npm run check` | Cek tipe TypeScript |
| `npm run code:new -- "Nama" 14` | Buat kode 6 angka untuk satu orang |
| `npm run code:list` | Lihat kode, permintaan akses, dan riwayat buka |

Detail semua perintah ada di [04-cara-edit-konten.md](04-cara-edit-konten.md#cara-3-kode-untuk-perekrut).

## Ringkasan satu paragraf

Website ini dibuat seperti aplikasi internal sungguhan: ada sidebar, pencarian cepat `Ctrl K`, angka di tiap menu, dan dashboard di halaman depan. Bentuk ini dipilih karena pekerjaan Hanif memang membangun dashboard dan tool internal, jadi websitenya sendiri menjadi bukti kemampuan itu. Data publik ditulis di file Markdown yang bisa diedit lewat panel admin berbentuk formulir. Data sensitif seperti nomor telepon dan CV tidak pernah masuk ke kode website. Data itu hanya dikirim server kepada orang yang memasukkan kode 6 angka yang Hanif berikan sendiri.

```mermaid
mindmap
  root((Hanif Workspace))
    Konsep
      Portfolio berbentuk aplikasi internal
      Sidebar seperti referensi
      Dashboard karier di halaman depan
      Demo mini Infsight dengan data contoh
    Konten publik
      Pengalaman kerja
      Project dan studi kasus
      Design works dan artworks
      Penghargaan dan sertifikasi
      iFlyQuad
    Data sensitif
      Kode undangan 6 angka per perekrut
      Dicek di server, bukan di browser
      Batas percobaan dan masa berlaku
      Notifikasi saat kode dipakai
    Edit mudah
      Panel admin berbentuk formulir
      File Markdown di repo
      Satu perintah untuk data rahasia
    Teknologi
      Astro
      Keystatic
      Vercel
      Upstash Redis
```

## Dari mana bahan rencana ini

```mermaid
flowchart LR
    A["Notion yang sudah dirapikan"] --> D["Isi konten"]
    B["Profil LinkedIn dan PDF-nya"] --> D
    C["Resume Desember 2026"] --> D
    E["28 gambar referensi di sidebar-design"] --> F["Arah visual"]
    G["learn this.txt"] -.->|"file kosong, 0 byte"| H["Belum ada info tambahan"]
    D --> P["Rencana portfolio"]
    F --> P
```

> `learn this.txt` saat ini kosong. Kalau ada catatan yang ingin dimasukkan, isi file itu lalu minta rencana ini diperbarui.

## Keputusan yang sudah diambil (21 Des 2026)

| Keputusan | Pilihan |
|---|---|
| Domain | Gratis dari Vercel, `nama-proyek.vercel.app`. Bisa diganti domain sendiri kapan saja tanpa mengubah kode |
| Sumber edit konten | Keystatic |
| Data rahasia kantor | Pakai **data contoh (dummy)**, atau angka yang **diburamkan**. Lihat [03-data-sensitif.md](03-data-sensitif.md#tampilan-data-yang-dikunci-dan-dirahasiakan) |

Keputusan yang masih terbuka ada di [05-roadmap.md](05-roadmap.md#keputusan-yang-masih-terbuka).
