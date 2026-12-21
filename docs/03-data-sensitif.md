# 03. Data Sensitif dan Kode 6 Angka

## Ide awal kamu sudah tepat, tapi ada satu jebakan

Ide "masukkan 6 angka untuk melihat nomor telepon" itu bagus dan akan dipakai. Jebakannya ada di **cara pengecekannya**.

Kalau kode dicek di browser (JavaScript biasa di website statis), nomor teleponnya **sudah ikut terkirim** ke browser setiap pengunjung, hanya disembunyikan. Siapa pun bisa membukanya lewat *View Source* atau DevTools dalam 10 detik, tanpa kode. Itu kunci pajangan, bukan kunci sungguhan.

```mermaid
flowchart LR
    subgraph Salah["❌ Dicek di browser"]
        direction TB
        S1["Website dikirim ke browser<br/>beserta nomor telepon"] --> S2["Nomor disembunyikan dengan CSS/JS"]
        S2 --> S3["Siapa pun buka DevTools"]
        S3 --> S4["Nomor terlihat tanpa kode"]
    end
    subgraph Benar["✅ Dicek di server"]
        direction TB
        B1["Website dikirim ke browser<br/>TANPA nomor telepon"] --> B2["Pengunjung masukkan kode"]
        B2 --> B3["Server cek kode"]
        B3 -->|"cocok"| B4["Server baru mengirim nomor"]
        B3 -->|"salah"| B5["Tidak ada yang dikirim"]
    end
```

Jadi rencananya memakai ide kamu, dengan pengecekan di server dan beberapa pengaman tambahan.

## Tiga tingkat data

Setiap informasi masuk ke salah satu dari tiga tingkat.

```mermaid
flowchart TD
    Q1{"Apakah info ini sudah<br/>ada di LinkedIn publik?"}
    Q1 -->|"Ya"| Pub["🟢 PUBLIC<br/>tampil untuk semua"]
    Q1 -->|"Tidak"| Q2{"Apakah berbahaya kalau<br/>tersebar ke orang asing?"}
    Q2 -->|"Tidak terlalu, tapi<br/>ingin tahu siapa yang lihat"| Gated["🟡 GATED<br/>perlu kode 6 angka"]
    Q2 -->|"Ya, atau milik kantor"| Q3{"Apakah perekrut<br/>benar-benar butuh?"}
    Q3 -->|"Ya"| Gated
    Q3 -->|"Tidak"| Never["🔴 NEVER<br/>tidak pernah di website"]

    classDef pub fill:#E3F2EA,stroke:#3E8E63,color:#123322
    classDef gated fill:#FFF4DE,stroke:#C98A1E,color:#3A2A08
    classDef never fill:#FBE4E2,stroke:#B5413A,color:#3D0F0C
    class Pub pub
    class Gated gated
    class Never never
```

### Pembagian data milik Hanif

| Data | Tingkat | Alasan |
|---|---|---|
| Nama, jabatan, ringkasan About, kota | 🟢 Public | Sudah ada di LinkedIn |
| Riwayat kerja dan bullet-nya (versi LinkedIn) | 🟢 Public | Sudah ada di LinkedIn |
| Project, design works, exercises, artworks | 🟢 Public | Inti portfolio |
| Penghargaan, sertifikasi, Credential ID | 🟢 Public | Sudah ada di LinkedIn |
| Link LinkedIn, Behance, Instagram, TikTok | 🟢 Public | Akun publik |
| Email alumni UI | 🟢 Public, disamarkan | Muncul sebagai tombol "Email me" yang membuka email, alamatnya tidak ditulis polos supaya tidak dipanen bot spam |
| **Nomor telepon dan WhatsApp** | 🟡 Gated | Rawan spam dan penipuan |
| **Email pribadi (gmail)** | 🟡 Gated | Email utama Hanif |
| **CV PDF lengkap** | 🟡 Gated | Memuat nomor telepon |
| **File sertifikat (PDF TOEFL dan lainnya)** | 🟡 Gated | Memuat nomor dokumen dan tanda tangan |
| Studi kasus Infsight versi lengkap | 🟡 Gated, **setelah disaring** | Lihat catatan di bawah |
| **Email kantor BRI** | 🔴 Never | Milik perusahaan, bukan untuk urusan cari kerja |
| **Angka anggaran BRI, screenshot sistem internal, alur ekspor SAP, status server internal** | 🔴 Never | Rahasia perusahaan. Membukanya bisa melanggar aturan kerahasiaan, termasuk kepada orang yang punya kode |
| Alamat rumah, KTP, data keluarga | 🔴 Never | Tidak dibutuhkan perekrut |

> **Penting soal Infsight.** Halaman Notion Infsight saat ini memuat detail internal: cara ekspor CJE0 dari SAP, nama dashboard internal, dan status pengajuan server. Di website, studi kasus ini ditulis ulang. Fokusnya pada masalah, pendekatan, dan hasil, dengan **data contoh**. Tingkat "gated" tetap berarti dibagikan ke orang luar, jadi informasi rahasia kantor tidak boleh masuk ke tingkat mana pun.

## Tampilan data yang dikunci dan dirahasiakan

Keputusan: data rahasia ditampilkan dengan **data contoh** atau **angka yang diburamkan**. Ada satu aturan teknis yang wajib dipegang:

> **Yang diburamkan harus angka palsu, bukan angka asli.** Kalau angka asli diburamkan dengan CSS `filter: blur()`, angka itu tetap ada di HTML dan bisa dibaca lewat DevTools. Jadi efek buram selalu dipasang di atas angka contoh yang dibuat acak.

```mermaid
flowchart TD
    A{"Jenis data"} -->|"Kontak terkunci<br/>telepon, email pribadi"| B["Tampilkan pola palsu yang diburamkan<br/>+62 8•• •••• ••••"]
    B --> B2["Setelah kode benar,<br/>server mengirim data asli<br/>dan buramnya hilang"]
    A -->|"Angka anggaran BRI<br/>di studi kasus Infsight"| C["Ganti dengan angka contoh<br/>yang skalanya masuk akal"]
    C --> C2["Diberi label kecil:<br/>Illustrative data"]
    A -->|"Screenshot sistem internal"| D["Buat ulang tampilannya<br/>dengan data contoh"]
    D --> D2["Kalau terpaksa pakai screenshot asli,<br/>angka dan nama diburamkan<br/>di file gambarnya sebelum diunggah"]
```

| Tempat | Yang tampil sebelum unlock | Yang tampil setelah unlock |
|---|---|---|
| Kartu Contact | Nomor palsu yang diburamkan + ikon gembok | Nomor asli dari server |
| Tombol CV | "Unlock to download CV" | Tombol unduh |
| Demo Infsight di Overview | Grafik dengan angka contoh, label "Illustrative data" | Tetap angka contoh. Data BRI tidak pernah tampil |
| Screenshot studi kasus | Versi data contoh, atau gambar yang angkanya sudah diburamkan di file | Sama |

Gambar yang diburamkan harus diedit di **file gambarnya** (misalnya di Figma atau Photoshop), bukan diburamkan dengan CSS. Buram lewat CSS bisa dimatikan siapa saja, dan file aslinya tetap bisa diunduh.

## Kode undangan 6 angka

Kode bersifat **per orang**, bukan satu kode untuk semua. Contohnya:

| Kode | Untuk | Berlaku sampai | Maks. dipakai | Bisa membuka |
|---|---|---|---|---|
| `482913` | Recruiter Gojek | 14 hari | 5 kali | Kontak, CV |
| `150372` | Klien desain Pak Budi | 7 hari | 3 kali | Kontak |
| `907164` | Ditulis di CV cetak | 90 hari | 50 kali | Kontak, CV |

Keuntungannya:

- **Tahu siapa yang membuka.** Kode milik Recruiter Gojek dipakai, kamu dapat email: "Recruiter Gojek baru membuka kontakmu."
- **Bisa dimatikan.** Kalau kode bocor, matikan satu kode saja, yang lain tetap jalan.
- **Kedaluwarsa sendiri.** Tidak ada kode lama yang berlaku selamanya.
- **Kode CV khusus.** Kode di CV cetak membuat orang yang memegang CV-mu bisa membuka kontak tanpa perlu bertanya dulu.

### Alur membuka kunci

```mermaid
sequenceDiagram
    autonumber
    actor P as Pengunjung
    participant B as Browser
    participant U as /api/unlock
    participant R as Redis
    participant D as /api/private
    participant E as Email Hanif

    P->>B: Klik Contact yang terkunci
    B-->>P: Tampilkan 6 kotak angka
    P->>B: Ketik 482913
    B->>U: POST kode
    U->>R: Cek batas percobaan per IP dan batas harian
    alt Batas per IP atau batas harian terlampaui
        U-->>B: 429 Terlalu banyak percobaan
        B-->>P: Coba lagi dalam 15 menit
    else Masih boleh mencoba
        U->>R: Cari HMAC dari kode
        alt Kode tidak ada, kedaluwarsa, atau habis kuota
            U->>R: Tambah hitungan gagal
            U-->>B: 401
            B-->>P: Kode tidak berlaku, minta kode baru ke Hanif
        else Kode cocok
            U->>R: Tambah hitungan pemakaian, catat log
            U->>E: Notifikasi, label kode dan waktu
            U-->>B: Set cookie sesi bertanda tangan, berlaku 24 jam
            B->>D: GET data privat dengan cookie
            D->>R: Ambil data sesuai hak akses kode
            D-->>B: Telepon, WhatsApp, email, link CV
            B-->>P: Animasi kunci terbuka, data muncul
        end
    end
```

### Status sesi pengunjung

```mermaid
stateDiagram-v2
    [*] --> Terkunci
    Terkunci --> MengisiKode: klik Contact
    MengisiKode --> Terkunci: batal
    MengisiKode --> Memeriksa: 6 angka lengkap
    Memeriksa --> MengisiKode: kode salah
    Memeriksa --> Diblokir: 5 kali salah
    Diblokir --> Terkunci: tunggu 15 menit
    Memeriksa --> Terbuka: kode cocok
    Terbuka --> Terbuka: buka halaman lain, tetap terbuka
    Terbuka --> Terkunci: 24 jam habis atau kode dimatikan
```

### Kalau pengunjung belum punya kode

Di bawah kotak kode ada link **"Belum punya kode? Minta akses"**.

```mermaid
sequenceDiagram
    autonumber
    actor P as Perekrut
    participant F as Form minta akses
    participant A as /api/request-access
    participant E as Email Hanif
    actor H as Hanif

    P->>F: Isi nama, perusahaan, link LinkedIn, alasan
    F->>A: Kirim form
    A->>A: Cek honeypot dan batas 3 permintaan per jam
    A->>E: Email berisi data perekrut
    A-->>P: Terkirim, Hanif biasanya membalas dalam 1 hari kerja
    H->>H: Jalankan npm run code:new "Recruiter Gojek" 14
    H->>P: Kirim kode lewat email atau LinkedIn
```

## Pengaman teknis

| Ancaman | Penangkal |
|---|---|
| Menebak kode (6 angka = 1 juta kombinasi) | Maks. 5 percobaan per IP per 15 menit. Untuk seluruh website, maks. 100 percobaan gagal per hari. Lewat batas itu, kotak kode berhenti menerima input selama 24 jam dan Hanif dapat email peringatan. Dengan 5 kode aktif, penebak acak rata-rata butuh sekitar 2.000 hari (±5 tahun) untuk kena satu kode. Kode juga kedaluwarsa jauh sebelum itu |
| Penyerang sengaja menghabiskan batas harian supaya kotak kode tertutup | Form "minta akses" tetap jalan, dan Hanif bisa membuka blokir dengan `npm run gate:reset` |
| Kode bocor dari database | Kode disimpan sebagai HMAC-SHA256 dengan *pepper* rahasia di environment variable, bukan teks asli |
| Mencuri sesi | Cookie `HttpOnly`, `Secure`, `SameSite=Strict`, ditandatangani, berlaku 24 jam |
| Link CV disebar | CV tidak punya URL publik. File dialirkan oleh `/api/private/cv` hanya bila cookie sah |
| Bot spam di form | Kolom honeypot tersembunyi dan batas 3 permintaan per jam per IP |
| Data rahasia masuk repo | Folder `private/` masuk `.gitignore`, dan build gagal bila menemukan pola nomor telepon di `src/content` |
| Kode dipakai terus-menerus | Setiap kode punya batas kedaluwarsa dan kuota pemakaian |

## Opsi yang dipertimbangkan

| Opsi | Keamanan | Mudah dipakai pengunjung | Usaha | Keputusan |
|---|---|---|---|---|
| A. Kode dicek di browser | ❌ Bisa dibobol lewat DevTools | Mudah | Rendah | Ditolak |
| B. Satu kode untuk semua orang | ⚠️ Sekali bocor, terbuka untuk semua | Mudah | Sedang | Ditolak |
| **C. Kode per orang, dicek di server** | ✅ | Mudah | Sedang | **Dipilih** |
| D. Pengunjung login dengan email (OTP ke email mereka) | ✅ Tapi siapa pun bisa masuk | Ribet | Tinggi | Ditolak, karena hanya membuktikan pemilik email, bukan bahwa Hanif setuju |
| E. Tanpa data terkunci, hanya form kontak | ✅ Paling aman | Mudah | Rendah | Dipakai sebagai **cadangan**: form minta akses tetap ada |
