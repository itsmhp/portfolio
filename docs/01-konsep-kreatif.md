# 01. Konsep Kreatif

## Ide besar: "Hanif Workspace"

Kebanyakan portfolio dibuka dengan "Hi, I'm ..." lalu deretan kartu project. Portfolio ini dibuka sebagai **aplikasi internal yang bisa langsung dipakai**: ada sidebar, menu dengan jumlah item, pencarian `Ctrl K`, dan halaman Overview berbentuk dashboard.

Alasannya bukan sekadar gaya. Pekerjaan Hanif sehari-hari adalah merapikan data anggaran yang tercecer menjadi dashboard dan tool internal yang bisa dipakai tanpa manual. Jadi pengunjung tidak hanya membaca klaim itu, tapi langsung merasakannya. Websitenya sendiri adalah contoh karyanya.

```mermaid
flowchart LR
    A["Siapa Hanif:<br/>PMO + pembuat tool internal<br/>+ mantan UI/UX designer"] --> B["Apa yang ia bangun:<br/>dashboard, sidebar, data rapi"]
    B --> C["Bentuk portfolio:<br/>aplikasi internal dengan sidebar"]
    C --> D["Pesan ke perekrut:<br/>dia bisa membuat tool yang jelas<br/>tanpa perlu manual"]
```

### Siapa yang dituju

| Pengunjung | Yang mereka cari | Yang harus mereka dapat dalam 30 detik |
|---|---|---|
| Perekrut / HR | Peran, pengalaman, kontak | Jabatan sekarang, 5+ tahun pengalaman, tombol minta kontak |
| Hiring manager PMO / IT | Bukti kerja nyata | Studi kasus Infsight dan penghargaan hackathon |
| Klien desain / freelance | Kualitas visual | Design works dan artworks |
| Komunitas FPV / brand | Karya terbang | Halaman iFlyQuad |

```mermaid
journey
    title Perjalanan perekrut di Hanif Workspace
    section Datang
      Buka link dari CV atau LinkedIn: 4: Perekrut
      Lihat Overview dan status Open to work: 5: Perekrut
    section Menilai
      Buka studi kasus Infsight: 5: Perekrut
      Coba demo dashboard dengan data contoh: 5: Perekrut
      Lihat riwayat kerja: 4: Perekrut
    section Menghubungi
      Klik Contact yang terkunci: 3: Perekrut
      Minta akses atau masukkan kode dari Hanif: 4: Perekrut, Hanif
      Lihat nomor telepon dan unduh CV: 5: Perekrut
```

## Peta halaman (sitemap)

Struktur sidebar meniru referensi: grup menu dengan label kecil, angka di kanan, kartu ringkas di bawah, dan profil pemilik di paling bawah.

```mermaid
flowchart TD
    Root["Hanif Workspace"] --> W["Grup: Workspace"]
    Root --> P["Grup: Personal"]
    Root --> C["Grup: Credentials"]
    Root --> A["Grup: Account"]

    W --> W1["Overview<br/>/"]
    W --> W2["Experience<br/>/experience"]
    W --> W3["Projects · 5<br/>/projects"]
    W --> W4["Design Works · 6<br/>/design"]
    W --> W5["Design Exercises · 5<br/>/exercises"]
    W --> W6["Artworks · 7<br/>/artworks"]

    W3 --> W3a["Infsight<br/>/projects/infsight"]
    W3 --> W3b["Project lain<br/>/projects/slug"]

    P --> P1["iFlyQuad<br/>/fpv"]
    P --> P2["About me<br/>/about"]

    C --> C1["Recognitions<br/>/credentials#awards"]
    C --> C2["Certifications<br/>/credentials#certs"]
    C --> C3["Education dan organisasi<br/>/credentials#education"]

    A --> A1["Contact · terkunci<br/>/contact"]
    A --> A2["Unduh CV · terkunci"]
    A --> A3["Mode perekrut<br/>/cv"]

    classDef locked fill:#FFF4DE,stroke:#C98A1E,color:#3A2A08
    class A1,A2 locked
```

Angka di menu dihitung otomatis dari jumlah file konten. Hanif tidak perlu mengubahnya.

## Fitur khas

Sesuai prinsip "satu hal yang paling berani, sisanya tenang", hanya ada **satu momen utama**. Fitur lain tetap ada, tapi sederhana.

```mermaid
quadrantChart
    title Prioritas fitur berdasarkan dampak dan usaha
    x-axis Usaha rendah --> Usaha tinggi
    y-axis Dampak rendah --> Dampak tinggi
    quadrant-1 Kerjakan dengan cermat
    quadrant-2 Kerjakan duluan
    quadrant-3 Opsional
    quadrant-4 Tunda
    App shell sidebar: [0.35, 0.9]
    Kontak terkunci 2FA: [0.7, 0.85]
    Demo Infsight data contoh: [0.65, 0.8]
    Pencarian Ctrl K: [0.3, 0.6]
    Mode perekrut siap cetak: [0.25, 0.7]
    Tema terang dan gelap: [0.2, 0.38]
    Heatmap karier: [0.42, 0.56]
    HUD iFlyQuad: [0.6, 0.35]
    Tes ketik 80 WPM: [0.4, 0.2]
```

| Fitur | Masuk versi pertama? | Catatan |
|---|---|---|
| **App shell dengan sidebar** | Ya | Kerangka seluruh website, terinspirasi referensi |
| **Kontak terkunci dengan kode 6 angka** | Ya | Momen utama. Detail di [03-data-sensitif.md](03-data-sensitif.md) |
| **Demo mini Infsight** | Ya | Grafik prognosis vs realisasi dengan **angka contoh**, bukan data BRI |
| Pencarian `Ctrl K` | Ya | Lompat ke project, salin link LinkedIn, ganti tema |
| Mode perekrut `/cv` | Ya | Satu halaman ringkas, rapi saat dicetak ke PDF |
| Tema terang dan gelap | Ya | Referensi punya dua versi, keduanya dipakai |
| Heatmap karier 2016–2026 | Versi 2 | Gaya grid seperti kartu "Pulse" di referensi |
| HUD iFlyQuad | Versi 2 | Overlay ala kacamata FPV: baterai, ketinggian, waktu terbang |
| Tes ketik "kalahkan 80 WPM" | Mungkin | Lucu, tapi bisa mengalihkan dari isi utama |

## Gaya visual

### Token warna

Palet diambil dari dunia kerja Hanif: lantai data center yang dingin, biru dari resume, dan warna status anggaran (on track, waspada, positif). Sengaja **tidak** memakai krem dengan aksen terakota, atau hitam pekat dengan hijau neon, karena dua palet itu sudah terlalu umum di website buatan AI.

| Nama | Hex | Dipakai untuk |
|---|---|---|
| Stone | `#F2F3EF` | Latar mode terang, abu sejuk sedikit kehijauan |
| Ink | `#1B2430` | Teks utama dan latar sidebar mode gelap |
| Signal | `#2F5BEA` | Aksen utama, menu aktif, link. Biru yang sama dengan resume |
| Amber | `#E8A33D` | Status "terkunci", peringatan, dan baterai di HUD FPV |
| Green | `#3E8E63` | Status "on track" dan "Open to work" |
| Line | `#D9DCD5` | Garis pemisah dan border |

Mode gelap memakai `#17202B` (slate kebiruan), bukan `#111`. Pasangan warna diperiksa minimal kontras WCAG AA (4,5:1 untuk teks).

### Tipografi

Website ini memakai **satu keluarga huruf: Schibsted Grotesk** (diganti dari Mona Sans pada 21 Des 2026 karena Hanif tidak suka). Huruf ini dirancang untuk redaksi berita, jadi judulnya tetap kokoh di ketebalan tinggi dan angkanya enak dibaca seperti di laporan. Kepribadiannya datang dari ketebalan:

- **Tebal (800)** untuk kalimat hero, tahun, dan angka besar.
- **Biasa (400 sampai 650)** untuk isi teks, menu, dan label. Isi teks maksimal sekitar 70 karakter per baris.
- **Catatan teknis:** huruf ini bawaannya memberi jarak lebar sebelum titik dan koma. Karena itu seluruh halaman memakai `font-variant-numeric: proportional-nums`. Hanya 6 kotak kode yang memakai angka tabular.

Skala ukuran: 13 / 15 / 17 / 21 / 28 / 40 / 56 px.

### Perubahan dari referensi dan alasannya

| Di referensi | Di Hanif Workspace | Alasan |
|---|---|---|
| Label grup HURUF BESAR dengan font mono (`WORKSPACE`) | Huruf kecil biasa, warna redup | Label kapital mono adalah ciri template yang paling mudah dikenali |
| Kartu angka uang (`$117.4k`) di bawah sidebar | Kartu "Pencapaian terbaru": juara 2 hackathon Desember 2026 | Isi yang benar milik Hanif, bukan angka dekorasi |
| Semua kartu sama bulat dan sama bayangan | Radius berbeda per tingkat: shell 20px, kartu 12px, chip 6px | Hierarki terlihat dari bentuk |
| Banyak animasi kecil | Satu momen: animasi membuka kunci kontak | Gerak hanya saat menjawab tindakan pengunjung |

### Tata letak

Konten rata kiri. Sidebar tetap di desktop. Di mobile, sidebar berubah menjadi laci (drawer) dari kiri.

```text
DESKTOP (≥1024px)
┌──────────────────┬──────────────────────────────────────────────┐
│ [MHP] Hanif      │  Overview                       [Ctrl K] [◐] │
│  Workspace       │                                              │
│ ┌──────────────┐ │  Associate IT Project Officer, PMO Infra BRI │
│ │ Cari… Ctrl K │ │  ● Open to work, based in Jakarta            │
│ └──────────────┘ │                                              │
│ workspace        │  ┌────────────┬────────────┬────────────┐    │
│ ▣ Overview       │  │ 5+ tahun   │ 180+ poster│ 2 juara    │    │
│ ◇ Experience     │  └────────────┴────────────┴────────────┘    │
│ ◇ Projects     5 │                                              │
│ ◇ Design       6 │  ┌──────────────────────────────────────┐    │
│ ◇ Exercises    5 │  │ Demo Infsight (data contoh)          │    │
│ ◇ Artworks     7 │  │ ▁▃▅▇▆▅▃  prognosis vs realisasi      │    │
│ personal         │  └──────────────────────────────────────┘    │
│ ◇ iFlyQuad       │                                              │
│ credentials      │  Project unggulan                            │
│ ◇ Recognitions   │  ● Infsight            2026   Internal tool  │
│ ◇ Certifications │  ● McDelivery Redesign 2019   Juara 1        │
│ account          │                                              │
│ 🔒 Contact   2FA │                                              │
│ ┌──────────────┐ │                                              │
│ │ Juara 2      │ │                                              │
│ │ Hackathon AI │ │                                              │
│ └──────────────┘ │                                              │
│ (HP) Hanif P.    │                                              │
│  Open to work    │                                              │
└──────────────────┴──────────────────────────────────────────────┘

MOBILE (<768px)
┌──────────────────────────┐
│ ☰  Hanif Workspace   [◐] │
├──────────────────────────┤
│ Overview                 │
│ ● Open to work           │
│ ┌──────────┬───────────┐ │
│ │ 5+ tahun │ 2 juara   │ │
│ └──────────┴───────────┘ │
│ Demo Infsight            │
│ ▁▃▅▇▆▅▃                  │
│ ...                      │
├──────────────────────────┤
│ [🔒 Minta kontak]        │  ← tombol tetap di bawah
└──────────────────────────┘
```

## Gaya tulisan

- Bahasa Inggris untuk isi website, karena LinkedIn dan CV juga berbahasa Inggris. Bahasa Indonesia bisa ditambahkan di versi 2.
- Kalimat aktif dan langsung, sama seperti About di LinkedIn: "I build internal tools that…".
- Tombol menyebut hasilnya, misalnya "Unlock contact" lalu muncul "Contact unlocked".
- Pesan error menjelaskan langkah berikutnya, misalnya "That code has expired. Ask Hanif for a new one."
