# 05. Roadmap

## Tahapan

```mermaid
flowchart LR
    F0["Fase 0<br/>Keputusan dan bahan"] --> F1["Fase 1<br/>Fondasi dan desain"]
    F1 --> F2["Fase 2<br/>Konten dan CMS"]
    F2 --> F3["Fase 3<br/>Halaman dan fitur khas"]
    F3 --> F4["Fase 4<br/>Kunci data sensitif"]
    F4 --> F5["Fase 5<br/>Uji dan rilis"]
    F5 --> F6["Fase 6<br/>Versi 2"]
    F1 -.->|"bisa paralel"| F4
```

```mermaid
gantt
    title Jadwal pembangunan Hanif Workspace
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    excludes weekends

    section Fase 0
    Putuskan domain, CMS, isi terkunci    :f0a, 2026-12-22, 1d
    Kumpulkan foto, logo, CV, video FPV   :f0b, 2026-12-22, 2d

    section Fase 1
    Setup Astro, Vercel, repo GitHub      :f1a, after f0a, 1d
    Token desain dan font                 :f1b, after f1a, 1d
    App shell, sidebar, Ctrl K, tema      :f1c, after f1b, 2d

    section Fase 2
    Skema konten dan Keystatic            :f2a, after f1c, 1d
    Pindahkan isi Notion dan LinkedIn     :f2b, after f2a, 2d
    Saring data sensitif                  :f2c, after f2b, 1d

    section Fase 3
    Overview dan demo Infsight            :f3a, after f2c, 2d
    Experience, Projects, studi kasus     :f3b, after f3a, 2d
    Design, Exercises, Artworks, iFlyQuad :f3c, after f3b, 2d
    Credentials dan mode perekrut         :f3d, after f3c, 1d

    section Fase 4
    Redis, API unlock, sesi               :f4a, after f1c, 2d
    UI kotak kode dan animasi buka kunci  :f4b, after f3d, 1d
    Form minta akses dan notifikasi       :f4c, after f4b, 1d
    Skrip code dan private push           :f4d, after f4c, 1d

    section Fase 5
    Uji aksesibilitas, mobile, keamanan   :f5a, after f4d, 2d
    Rilis ke domain                       :milestone, f5b, after f5a, 0d
```

Perkiraan total: sekitar **4 minggu kerja santai**. Jadwal bisa jauh lebih cepat kalau dikerjakan bersama Claude dalam beberapa sesi.

## Detail tiap fase

### Status per 21 Des 2026

```mermaid
flowchart LR
    F0["Fase 0<br/>Keputusan"]:::done --> F1["Fase 1<br/>Fondasi"]:::done
    F1 --> F2["Fase 2<br/>Konten dan CMS"]:::done
    F2 --> F3["Fase 3<br/>Halaman"]:::done
    F3 --> F4["Fase 4<br/>Kunci kode"]:::done
    F4 --> F5["Fase 5<br/>Uji dan rilis"]:::wait
    F5 --> F6["Fase 6<br/>Versi 2"]:::todo
    classDef done fill:#E3E9FC,stroke:#2F5BEA,color:#1B2430
    classDef wait fill:#FBEBD0,stroke:#B06D0A,color:#5A3B07
    classDef todo fill:#F2F3EF,stroke:#D9DCD5,color:#4A5463
```

Biru = selesai di laptop. Kuning = uji sudah, rilis menunggu akun Hanif ([06-deploy.md](06-deploy.md)).

### Fase 0: Keputusan dan bahan
- [x] Domain: gratis `.vercel.app`.
- [x] CMS: Keystatic.
- [x] Data rahasia: nilai palsu yang diblur, data asli hanya keluar setelah kode benar.
- [ ] Siapkan bahan (lihat [daftar bahan](#bahan-yang-dibutuhkan-dari-hanif)).
- [ ] Buat akun gratis: GitHub, Vercel, Upstash, Resend. Panduan: [06-deploy.md](06-deploy.md).

### Fase 1: Fondasi dan desain
- [x] Astro 5 + React + adapter Vercel. Halaman statis, hanya `/api/*` yang berjalan di server.
- [x] `tokens.css`: warna, jarak, radius. Font diganti dari Mona Sans ke **Schibsted Grotesk** atas permintaan Hanif.
- [x] `AppShell`: sidebar berkelompok, topbar, drawer mobile, `Ctrl K`, tombol tema.
- [x] Ditinjau dengan screenshot di desktop, mobile 375px, tema terang dan gelap.

### Fase 2: Konten dan CMS
- [x] 9 koleksi dengan validasi skema (Zod) di `src/content.config.ts`.
- [x] Formulir Keystatic untuk setiap koleksi di `keystatic.config.ts`.
- [x] Isi dari Notion dan LinkedIn dipindahkan: 3 pengalaman + 1 pendidikan, 5 organisasi, 3 project, 6 design works, 5 exercises, 7 artworks, 3 penghargaan, 4 sertifikasi.
- [x] Infsight ditulis ulang dalam versi publik yang aman (tanpa angka BRI, tanpa path SAP).
- [x] `npm run build` gagal bila ada nomor HP, email pribadi, email `corp.bri.co.id`, path internal, atau file lokal di hasil build.
- [ ] Gambar belum ada: file gambar Notion perlu login Hanif. Kartu memakai sampul tipografi sementara.

### Fase 3: Halaman dan fitur khas
- [x] Overview: kalimat hero, jalur karier, demo Infsight dengan data contoh, angka desain, kontak terkunci.
- [x] `/experience`, `/projects`, studi kasus `/projects/<slug>` dalam MDX.
- [x] `/design`, `/exercises`, `/artworks`, `/record`.
- [x] `/fpv` dengan bingkai HUD statis dan link ke akun FPV.
- [x] `/cv`: satu halaman A4 (diukur 283 mm dari batas 297 mm), tombol cetak.
- [x] `/contact`: link publik, kotak kode, form minta kode.
- [ ] Lightbox galeri: ditunda sampai gambar asli ada.
- [ ] Video FPV yang dimuat saat diklik: menunggu link video dari Hanif.

### Fase 4: Kunci data sensitif
- [x] `src/lib/gate/`: HMAC kode dengan pepper, cookie JWT 24 jam (HttpOnly, SameSite=Strict, Secure di HTTPS), batas 5 percobaan per 15 menit per IP, kunci harian setelah 100 kode salah.
- [x] Endpoint `/api/unlock`, `/api/private`, `/api/private/cv`, `/api/request-access` (honeypot + 3 per jam).
- [x] 6 kotak angka: bisa tempel, otomatis pindah kotak, Backspace dan panah, Escape untuk batal, label untuk screen reader.
- [x] Animasi buka kunci: garis biru "track" terisi per digit lalu berjalan ke ujung. Mati bila `prefers-reduced-motion`.
- [x] Skrip `code:new`, `code:list`, `code:revoke`, `private:push`, `gate:reset`, `check:public`.

### Fase 5: Uji dan rilis
- [x] Uji manual lewat browser: kode salah, kode benar, blokir 15 menit, kedaluwarsa, cabut kode, form minta akses, honeypot, batas 3 per jam, permintaan lintas situs ditolak (403), cookie palsu ditolak.
- [x] Nomor telepon tidak ada di HTML maupun JavaScript sebelum unlock. Cookie tidak terbaca JavaScript.
- [x] Tidak ada overflow horizontal di 375px pada 12 halaman. Tema terang dan gelap dicek.
- [ ] Uji otomatis Playwright: belum dibuat, uji di atas dilakukan manual.
- [ ] Lighthouse: belum diukur.
- [ ] Rilis: ikuti [06-deploy.md](06-deploy.md).

### Fase 6: Versi 2
- Heatmap karier 2016–2026.
- Video di halaman iFlyQuad.
- Versi bahasa Indonesia.
- Statistik pengunjung yang menghargai privasi, misalnya Vercel Analytics.

## Skill yang dipakai di tiap fase

```mermaid
flowchart TB
    subgraph S1["Fase 1: Fondasi"]
        a1["frontend-design"]
        a2["antislop + antislop-ui"]
        a3["design-system"]
        a4["ui-ux-pro-max"]
    end
    subgraph S2["Fase 2: Konten"]
        b1["Notion MCP"]
        b2["antislop-copywriting"]
        b3["writing-guidelines"]
    end
    subgraph S3["Fase 3: Halaman"]
        c1["dataviz + evident-charts"]
        c2["antislop-layoutmobile"]
        c3["gsap-core"]
        c4["living-ui"]
    end
    subgraph S4["Fase 4: Kunci"]
        d1["antislop-human"]
        d2["security-review"]
    end
    subgraph S5["Fase 5: Uji dan rilis"]
        e1["webapp-testing"]
        e2["web-design-guidelines"]
        e3["deploy-to-vercel"]
        e4["vercel-optimize"]
    end
    S1 --> S2 --> S3 --> S4 --> S5
```

| Skill | Dipakai untuk |
|---|---|
| `frontend-design` | Arah visual, token, dan kritik desain di setiap tahap |
| `antislop`, `antislop-ui`, `antislop-copywriting` | Menjaga website tidak terasa seperti template buatan AI |
| `antislop-human`, `antislop-layoutmobile` | Kontras, fokus keyboard, ukuran sentuh, tata letak mobile |
| `design-system`, `ui-ux-pro-max` | Struktur token dan pola komponen |
| `dataviz`, `evident-charts` | Grafik demo Infsight yang jelas maksudnya |
| `gsap-core`, `living-ui` | Animasi buka kunci yang halus dan menghormati reduced motion |
| `security-review` | Memeriksa kode endpoint kunci sebelum rilis |
| `webapp-testing` | Uji alur kode dan screenshot di berbagai ukuran layar |
| `web-design-guidelines`, `writing-guidelines` | Audit akhir UI dan tulisan |
| `deploy-to-vercel`, `vercel-optimize` | Rilis dan optimasi |
| Notion MCP | Memindahkan isi Notion ke file konten |

## Bahan yang dibutuhkan dari Hanif

| Bahan | Untuk | Wajib? |
|---|---|---|
| Foto profil terbaru, ukuran besar | Sidebar, Open Graph | Ya |
| Logo MHP dalam SVG atau PNG besar | Favicon, sidebar | Ya |
| CV PDF terbaru | File CV terkunci | Ya |
| Screenshot Infsight **dengan data contoh** atau diburamkan | Studi kasus | Ya |
| Logo untuk entri baru (Invinyx, Iris, KarpaLabs app) | Project dan design works | Tidak |
| 3–5 video FPV terbaik, link Instagram atau TikTok | iFlyQuad | Tidak |
| Foto sertifikat hackathon | Recognitions | Tidak |
| Isi `learn this.txt` | Info tambahan | Tidak, saat ini kosong |

## Keputusan yang masih terbuka

```mermaid
flowchart LR
    D1{"Domain?"} --> D1a["hanifpratama.com"]
    D1 --> D1b["itsmhp.dev"]
    D1 --> D1c["Gratis: nama.vercel.app"]
    D2{"CMS?"} --> D2a["Keystatic, disarankan"]
    D2 --> D2b["Notion"]
    D3{"Bahasa?"} --> D3a["Inggris dulu, disarankan"]
    D3 --> D3b["Inggris + Indonesia sejak awal"]
    D4{"Repo GitHub?"} --> D4a["Private, disarankan"]
    D4 --> D4b["Public, bisa jadi portfolio kode"]
```

Sudah diputuskan pada 21 Des 2026: **domain gratis `.vercel.app`**, **Keystatic**, dan **data rahasia memakai data contoh atau angka yang diburamkan**.

| Keputusan | Rekomendasi | Alasan |
|---|---|---|
| ~~Domain~~ | ✅ Gratis `.vercel.app` | Domain sendiri bisa ditambahkan nanti |
| ~~CMS~~ | ✅ Keystatic | Lihat perbandingan di [04-cara-edit-konten.md](04-cara-edit-konten.md#bagaimana-dengan-notion) |
| Bahasa | Inggris dulu | Sama dengan LinkedIn dan CV |
| Repo | Private | Data rahasia memang tidak ada di repo, tapi riwayat commit lebih aman tertutup |
| Status Artemis | Samakan ke "Contract" atau "Full-time" | LinkedIn dan CV masih berbeda |
| Credential ID ISMS Auditor | Cek sertifikat asli: `BR1/1NFRA` atau `BRI/INFRA` | LinkedIn dan CV berbeda |
| Sertifikat kedaluwarsa | Tampilkan dengan label "Expired" | Jujur, dan tetap menunjukkan riwayat belajar |
