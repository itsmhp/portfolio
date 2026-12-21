# 02. Arsitektur Teknis

## Pilihan teknologi

| Bagian | Pilihan | Kenapa ini | Alternatif yang ditolak |
|---|---|---|---|
| Framework | **Astro 5** | Halaman jadi HTML statis yang sangat cepat. Bagian interaktif (dashboard demo, `Ctrl K`, form kode) dipasang sebagai komponen kecil saja | Next.js: lebih berat untuk website yang mayoritas berisi konten |
| Komponen interaktif | **React** di dalam Astro | Ekosistem grafik dan komponen paling banyak | Svelte: bagus, tapi lebih sedikit contoh |
| Styling | **CSS biasa + custom properties** (token) | Token warna dan tipografi mudah diubah di satu file | Tailwind: kelasnya panjang, lebih sulit dibaca orang non-programmer |
| Grafik demo | **Chart.js** | Hanif sudah memakainya di Infsight, jadi konsisten dengan cerita | D3: terlalu rumit untuk kebutuhan ini |
| Animasi | **CSS + GSAP** (hanya untuk momen buka kunci) | Satu animasi yang dirangkai rapi | Framer Motion: terikat ke React |
| CMS (panel edit) | **Keystatic** | Gratis, menyimpan ke file di repo, ada formulir edit di `/keystatic` | Decap, Tina, Notion API (lihat [04-cara-edit-konten.md](04-cara-edit-konten.md)) |
| Hosting | **Vercel** | Deploy otomatis setiap ada perubahan, punya fungsi server untuk cek kode | Cloudflare Pages: juga bagus, tapi skill deploy yang tersedia untuk Vercel |
| Penyimpanan kode dan batas percobaan | **Upstash Redis** (lewat Vercel Marketplace, gratis) | Cepat, sudah ada library pembatas percobaan | Database SQL: berlebihan |
| Email notifikasi | **Resend** (gratis 3.000 email per bulan) | Untuk form "minta akses" dan notifikasi saat kode dipakai | SMTP Gmail: rawan masuk spam |
| File CV privat | **Vercel Blob** diakses lewat server | File tidak pernah punya URL publik | Folder `public/`: siapa saja bisa mengunduh |

## Gambaran sistem

```mermaid
flowchart TB
    subgraph Pengunjung["Browser pengunjung"]
        UI["Halaman statis<br/>HTML + CSS"]
        Islands["Komponen interaktif<br/>Ctrl K, demo grafik, form kode"]
    end

    subgraph Vercel["Vercel"]
        CDN["CDN<br/>halaman publik"]
        API1["/api/unlock<br/>cek kode 6 angka"]
        API2["/api/private<br/>kirim data terkunci"]
        API3["/api/private/cv<br/>alirkan file CV"]
        API4["/api/request-access<br/>form minta akses"]
    end

    subgraph Layanan["Layanan luar"]
        Redis[("Upstash Redis<br/>hash kode, batas percobaan,<br/>data privat, log")]
        Blob[("Vercel Blob<br/>CV.pdf, sertifikat")]
        Resend["Resend<br/>email ke Hanif"]
    end

    subgraph Repo["GitHub repo"]
        Content["src/content<br/>Markdown publik"]
        Code["Kode website"]
    end

    UI --> CDN
    Islands --> API1
    Islands --> API2
    Islands --> API4
    API1 --> Redis
    API2 --> Redis
    API3 --> Blob
    API1 --> Resend
    API4 --> Resend
    Repo -->|"setiap push, build ulang otomatis"| CDN
```

Prinsip utamanya: **semua yang ada di repo dianggap publik.** Data rahasia hanya tinggal di Redis dan Blob, lalu dikirim server setelah kode diverifikasi.

## Struktur folder

```text
portfolio-mhp/
├── docs/                     ← rencana ini
├── sidebar-design/           ← gambar referensi (tidak ikut di-deploy)
├── private/                  ← data rahasia lokal, ada di .gitignore
│   ├── profile.json          ← telepon, email pribadi, WhatsApp
│   └── cv.pdf
├── public/
│   ├── (font dari paket @fontsource-variable/schibsted-grotesk)
│   └── favicon.svg
├── scripts/
│   ├── code-new.ts           ← buat kode undangan baru
│   ├── code-list.ts          ← lihat kode aktif dan pemakaiannya
│   ├── code-revoke.ts        ← matikan kode
│   └── private-push.ts       ← kirim isi private/ ke Redis dan Blob
├── src/
│   ├── content/              ← SEMUA ISI PUBLIK, ini yang diedit
│   │   ├── profile.yaml
│   │   ├── experience/*.md
│   │   ├── projects/*.mdx
│   │   ├── design-works/*.md
│   │   ├── exercises/*.mdx
│   │   ├── artworks/*.md
│   │   ├── awards/*.md
│   │   ├── certifications/*.md
│   │   ├── organizations/*.md
│   │   └── images/
│   ├── components/
│   │   ├── shell/            ← Sidebar, Topbar, CommandPalette
│   │   ├── widgets/          ← KpiCard, InfsightDemo, Heatmap
│   │   └── gate/             ← OtpInput, UnlockModal, RequestAccessForm
│   ├── layouts/AppShell.astro
│   ├── pages/
│   │   ├── index.astro       ← Overview
│   │   ├── experience.astro
│   │   ├── projects/[slug].astro
│   │   ├── ...
│   │   └── api/              ← fungsi server
│   ├── lib/gate.ts           ← logika kode, sesi, batas percobaan
│   └── styles/tokens.css     ← warna, huruf, jarak
├── keystatic.config.ts       ← definisi formulir panel edit
└── astro.config.mjs
```

## Model data konten

Setiap entri punya kolom `visibility` dengan tiga nilai: `public`, `gated`, atau `draft`. Detail aturannya ada di [03-data-sensitif.md](03-data-sensitif.md).

```mermaid
erDiagram
    PROFILE ||--o{ EXPERIENCE : memiliki
    PROFILE ||--o{ PROJECT : membuat
    PROFILE ||--o{ DESIGN_WORK : membuat
    PROFILE ||--o{ EXERCISE : membuat
    PROFILE ||--o{ ARTWORK : membuat
    PROFILE ||--o{ AWARD : menerima
    PROFILE ||--o{ CERTIFICATION : memegang
    PROFILE ||--o{ ORGANIZATION : ikut
    PROFILE ||--|| PRIVATE_PROFILE : "punya data terkunci"
    EXPERIENCE ||--o{ PROJECT : "terkait dengan"
    AWARD }o--o| PROJECT : "diberikan untuk"

    PROFILE {
        string name
        string headline
        string location
        string status "open-to-work atau not-looking"
        string about "markdown"
        string linkedin
        string behance
    }
    EXPERIENCE {
        string company
        string role
        string employmentType "contract, internship, full-time"
        date start
        date end "kosong berarti sekarang"
        string agency "misalnya Konekta"
        string bullets "markdown"
        string visibility
    }
    PROJECT {
        string slug
        string title
        string role
        int year
        string tags
        string tools
        boolean featured
        string body "mdx, studi kasus"
        string visibility
    }
    DESIGN_WORK {
        string title
        string client
        date date
        string figmaUrl
        image cover
        string visibility
    }
    AWARD {
        string title
        string issuer
        date date
        string proofUrl
    }
    CERTIFICATION {
        string title
        string issuer
        date issued
        date expires
        string credentialId
        string fileKey "file di Blob, terkunci"
    }
    PRIVATE_PROFILE {
        string phone "hanya di Redis"
        string whatsapp "hanya di Redis"
        string personalEmail "hanya di Redis"
        string cvKey "hanya di Blob"
    }
```

## Alur dari edit sampai online

```mermaid
sequenceDiagram
    autonumber
    actor H as Hanif
    participant K as Keystatic /keystatic
    participant G as GitHub repo
    participant V as Vercel
    participant W as Website

    H->>K: Ubah isi lewat formulir
    K->>G: Simpan sebagai commit
    G->>V: Kirim tanda ada perubahan
    V->>V: Build Astro, cek link dan gambar
    alt Build berhasil
        V->>W: Versi baru online, sekitar 1 menit
    else Build gagal
        V-->>H: Email error, versi lama tetap online
    end
```

## Target kualitas

| Aspek | Target |
|---|---|
| Kecepatan | Skor Lighthouse ≥ 95 di mobile, halaman pertama < 150 KB JavaScript |
| Aksesibilitas | WCAG 2.2 AA, semua bisa dipakai dengan keyboard, fokus terlihat jelas |
| Gerak | Menghormati `prefers-reduced-motion` |
| Responsif | Diuji di 360px, 768px, 1280px, 1920px |
| SEO | Meta Open Graph per halaman, sitemap, data terstruktur `Person` |
| Cetak | `/cv` rapi saat dicetak ke A4 |
