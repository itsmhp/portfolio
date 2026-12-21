# 04. Cara Edit Konten

Targetnya: **mengubah isi website tidak perlu membuka kode.** Ada tiga cara, sesuai jenis perubahan.

```mermaid
flowchart TD
    Start(["Mau ubah apa?"]) --> Q{"Jenis data"}
    Q -->|"Isi publik:<br/>project, pengalaman, sertifikat, gambar"| K["Cara 1: Panel Keystatic<br/>/keystatic"]
    Q -->|"Data rahasia:<br/>telepon, email pribadi, CV"| P["Cara 2: Edit private/profile.json<br/>lalu jalankan satu perintah"]
    Q -->|"Kode untuk perekrut"| C["Cara 3: Perintah kode"]
    Q -->|"Warna, huruf, tata letak"| T["Edit src/styles/tokens.css<br/>atau minta bantuan Claude"]

    K --> K1["Isi formulir, klik Save"]
    K1 --> K2["Online: Vercel build ulang otomatis<br/>Lokal: langsung terlihat"]
    P --> P1["npm run private:push"]
    P1 --> P2["Langsung berlaku, tanpa build ulang"]
    C --> C1["npm run code:new -- 'Nama' 14"]
    C1 --> C2["Dapat kode 6 angka, kirim ke perekrut"]
```

## Cara 1: Panel Keystatic (untuk isi publik)

Keystatic adalah panel admin berbentuk formulir di alamat `/keystatic`. Rasanya mirip database Notion: ada kolom judul, tanggal, tag, gambar, dan isi tulisan. Ada dua cara memakainya.

```mermaid
flowchart LR
    subgraph Lokal["Di laptop (sudah jalan sekarang)"]
        L1["npm run dev"] --> L2["Buka localhost:4321/keystatic"]
        L2 --> L3["Save menulis file di src/content"]
    end
    subgraph Online["Dari HP atau mana saja (setelah setup)"]
        O1["Isi PUBLIC_KEYSTATIC_REPO di Vercel"] --> O2["Buka situs/keystatic, login GitHub"]
        O2 --> O3["Save membuat commit di GitHub"]
        O3 --> O4["Vercel build ulang otomatis"]
    end
```

Langkah menyalakan mode online ada di [06-deploy.md](06-deploy.md#opsional-edit-dari-hp-lewat-keystatic-online).

**Yang perlu diketahui**

- Setiap koleksi punya kolom **Visibility**: `Public` tampil di website, `Hidden` disimpan tapi tidak ditampilkan.
- Angka di sidebar (misalnya "Design works 6") dihitung otomatis dari jumlah entri `Public`.
- Gambar sampul opsional. Tanpa gambar, kartu memakai sampul tipografi dari judulnya. Jangan unggah screenshot internal BRI.
- Kolom tahun di Keystatic tampil seperti `2,026`. Itu hanya format tampilan bawaan Keystatic, yang tersimpan tetap `2026`.

### Di mana file kontennya

| Koleksi di Keystatic | Folder | Dipakai di |
|---|---|---|
| Profile | `src/content/profile/profile.yaml` | Semua halaman: nama, kalimat hero, link, skill, angka desain |
| Experience and education | `src/content/experience/` | `/experience`, jalur karier di Overview, `/cv` |
| Organizations | `src/content/organizations/` | `/experience` |
| Projects | `src/content/projects/*.mdx` | `/projects`, studi kasus `/projects/<slug>` |
| Design works | `src/content/design-works/` | `/design` |
| Design projects and exercises | `src/content/exercises/` | `/exercises` |
| Artworks | `src/content/artworks/` | `/artworks` |
| Recognitions | `src/content/recognitions/` | `/record`, Overview, tanda di jalur karier |
| Certifications | `src/content/certifications/` | `/record`, Overview, `/cv` |

File `.yaml` saat ini ditulis dalam format JSON (JSON juga YAML yang sah). Setelah disimpan sekali lewat Keystatic, formatnya otomatis menjadi YAML biasa.

### Contoh isi satu file project

`src/content/projects/infsight.mdx`:

```markdown
---
title: "Infsight"
subtitle: "PMO Infrastructure portal and AI workflow tool"
role: "Creator, solo developer and product designer"
year: 2026
tools: ["Python", "Flask", "pandas", "Chart.js", "SAP", "GitHub", "AI-assisted development"]
tags: ["Internal tool", "Dashboard", "Human in the loop AI"]
featured: true
visibility: "public"
---

## The problem
...
```

### Pengaman otomatis

`npm run build` menjalankan `npm run check:public` setelah build. Build **gagal** bila menemukan:

- pola nomor HP Indonesia, alamat `@gmail.com`, atau `@corp.bri.co.id` di `src/`, `public/`, atau hasil build,
- nama laporan SAP atau path folder internal,
- file `.data/`, `private/profile.json`, `private/cv.pdf`, atau `.env` di dalam paket yang akan di-deploy.

Satu-satunya pengecualian adalah nomor palsu `+62 812 0000 0000` yang sengaja diblur.

## Cara 2: Data rahasia

Data rahasia **tidak** lewat Keystatic, karena Keystatic menyimpan ke GitHub dan semua isi repo dianggap publik.

1. Salin folder `private.example/` menjadi `private/`. Folder `private/` ada di `.gitignore`, jadi tidak pernah ikut ke GitHub.
2. Isi `private/profile.json`:

   ```json
   {
     "phone": "+62 8xx xxxx xxxx",
     "whatsapp": "+62 8xx xxxx xxxx",
     "personalEmail": "you@example.com"
   }
   ```

3. Kalau ada CV lengkap, taruh di `private/cv.pdf` (maksimal 0,7 MB).
4. Jalankan:

   ```powershell
   npm run private:push
   ```

Data dikirim ke Upstash Redis dan langsung berlaku, tanpa build ulang. Tanpa pengaturan Upstash di `.env`, data masuk ke file lokal `.data/dev-store.json` yang hanya dipakai `npm run dev`.

## Cara 3: Kode untuk perekrut

Perintah memakai `--` sebelum argumen, karena begitulah npm meneruskan argumen ke skrip.

| Perintah | Fungsinya |
|---|---|
| `npm run code:new -- "PT Contoh, Rina (HR)" 14` | Kode untuk satu orang, berlaku 14 hari, maksimal 5 kali dipakai |
| `npm run code:new -- "CV cetak" 90 --uses 50` | Kode untuk dicetak di CV |
| `npm run code:new -- "Klien desain" 7 --scope contact` | Kode yang hanya membuka kontak, tanpa CV |
| `npm run code:list` | Lihat semua kode, permintaan akses terbaru, dan riwayat buka |
| `npm run code:revoke -- 482913` | Matikan satu kode. Orang yang sudah membuka dengan kode itu ikut terkunci lagi |
| `npm run code:revoke -- "CV cetak"` | Matikan kode berdasarkan labelnya |
| `npm run gate:reset` | Buka lagi kotak kode setelah terkunci 24 jam karena serangan tebak kode |

Contoh hasil `code:list`:

```text
  Store: Upstash Redis (online)

  ****72  PT Contoh, Rina (HR)
          active, used 1 of 5, opens contact+cv, expires 4 Jan 2027, 10:00, last used 22 Dec 2026, 14:02

  Latest access requests:
  21 Dec 2026, 19:43  Rina  https://linkedin.com/in/...
          Hi Hanif, we are hiring a PMO lead ...
```

Kode asli hanya tampil **sekali** saat dibuat. Yang disimpan hanya sidik jarinya (HMAC), jadi kode tidak bisa dibaca ulang dari database.

### Alur saat ada yang minta kode

```mermaid
sequenceDiagram
    autonumber
    actor R as Perekrut
    participant W as Website /contact
    participant S as Server
    actor H as Hanif

    R->>W: Isi form "Ask for a code" (nama, LinkedIn, alasan)
    W->>S: POST /api/request-access
    S-->>H: Email lewat Resend (bila diatur), dan tercatat di code:list
    H->>H: Cek profil LinkedIn-nya
    H->>H: npm run code:new -- "Nama" 14
    H-->>R: Kirim kode lewat LinkedIn
    R->>W: Ketik 6 angka
    W->>S: POST /api/unlock
    S-->>W: Cookie sesi 24 jam
    S-->>H: Email "Nama opened your details" (bila diatur)
```

## Bagaimana dengan Notion?

Notion tetap jadi arsip pribadi. Isinya sudah dipindahkan sekali ke `src/content/` pada 21 Des 2026 dan disaring sesuai [03-data-sensitif.md](03-data-sensitif.md). Mulai sekarang, website punya sumber kontennya sendiri. Kalau mengubah sesuatu di Notion, ubah juga di Keystatic.

Gambar dari Notion tidak ikut pindah, karena file gambar Notion hanya bisa diunduh dengan login Hanif. Unggah ulang gambarnya lewat kolom **Cover image** di Keystatic.
