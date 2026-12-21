# 06. Deploy ke Vercel

Website sudah jadi dan lolos build di laptop. Dokumen ini memandu menaruhnya online di alamat gratis `.vercel.app`. Semua akun di bawah **dibuat sendiri oleh Hanif** (gratis), lalu kuncinya ditempel ke Vercel.

```mermaid
flowchart LR
    subgraph Laptop["Laptop Hanif"]
        Code["Kode + src/content"]
        Env[".env<br/>(rahasia, tidak ke GitHub)"]
        Priv["private/<br/>nomor HP, CV"]
    end
    subgraph Cloud["Layanan gratis"]
        GH["GitHub<br/>simpan kode"]
        V["Vercel<br/>hosting + API"]
        U["Upstash Redis<br/>kode, batas percobaan,<br/>data rahasia"]
        R["Resend<br/>email pemberitahuan<br/>(opsional)"]
    end
    Code -->|"git push"| GH
    GH -->|"build otomatis"| V
    V <-->|"REST + token"| U
    V -->|"email"| R
    Env -.->|"isi sama persis"| V
    Priv -->|"npm run private:push"| U
```

## Urutan kerja

```mermaid
flowchart TD
    S1["1. GitHub: buat repo, push kode"] --> S2["2. Vercel: import repo"]
    S2 --> S3["3. Buat 2 kunci rahasia"]
    S3 --> S4["4. Upstash: buat database Redis"]
    S4 --> S5["5. Isi env di Vercel, redeploy"]
    S5 --> S6["6. Dari laptop: private:push dan code:new"]
    S6 --> T["7. Uji di HP"]
    S5 -.-> O1["Opsional: Resend untuk email"]
    S5 -.-> O2["Opsional: Keystatic online"]
```

## Langkah 1. GitHub

1. Buat akun di github.com bila belum ada.
2. Buat repository baru, misalnya `portfolio`. Pilih **Private** (tetap bisa di-deploy gratis). Jangan centang "Add README".
3. Di folder proyek, jalankan satu per satu:

```powershell
git init
```

```powershell
git add .
```

```powershell
git commit -m "Hanif Workspace v1"
```

```powershell
git branch -M main
```

```powershell
git remote add origin https://github.com/USERNAME/portfolio.git
```

```powershell
git push -u origin main
```

Sebelum `git add`, cek dulu `git status`: `.env`, `.data/`, dan `private/` **tidak boleh** ada di daftar. Ketiganya sudah di `.gitignore`.

## Langkah 2. Vercel

1. Daftar di vercel.com dengan **Continue with GitHub**.
2. **Add New → Project**, pilih repo `portfolio`, klik **Import**.
3. Ganti **Project Name** menjadi `hanifpratama`. Alamatnya akan menjadi `hanifpratama.vercel.app`. Bila nama itu sudah dipakai orang, pilih nama lain dan catat alamatnya untuk `SITE_URL` di langkah 5.
4. Framework terdeteksi sebagai Astro. Klik **Deploy**. Build pertama akan berhasil, tapi kotak kode masih menampilkan "Access codes are not switched on yet" sampai langkah 5 selesai.

## Langkah 3. Dua kunci rahasia

Jalankan perintah ini **dua kali**. Hasil pertama untuk `GATE_PEPPER`, hasil kedua untuk `SESSION_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

File `.env` di laptop sudah berisi dua kunci yang dibuat saat pengembangan. **Pakai nilai yang sama** di Vercel. Kalau `GATE_PEPPER` di laptop berbeda dengan di Vercel, kode yang dibuat dari laptop tidak akan cocok di website.

## Langkah 4. Upstash Redis

1. Daftar di upstash.com (bisa login dengan GitHub).
2. **Create Database** → pilih **Redis**, nama bebas, region **Singapore (ap-southeast-1)**, paket **Free**.
3. Buka tab **REST API**, salin `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN`.

## Langkah 5. Isi Environment Variables di Vercel

Vercel → Project → **Settings → Environment Variables**. Tambahkan untuk **Production** (dan Preview bila mau):

| Nama | Isi | Wajib |
|---|---|---|
| `GATE_PEPPER` | Kunci pertama dari langkah 3 | Ya |
| `SESSION_SECRET` | Kunci kedua dari langkah 3 | Ya |
| `UPSTASH_REDIS_REST_URL` | Dari Upstash | Ya |
| `UPSTASH_REDIS_REST_TOKEN` | Dari Upstash | Ya |
| `SITE_URL` | Hanya bila alamatnya bukan `https://hanifpratama.vercel.app` | Tidak |
| `RESEND_API_KEY`, `NOTIFY_EMAIL` | Lihat bagian Resend di bawah | Tidak |

Lalu **Deployments → titik tiga → Redeploy**.

Tempel juga `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN` ke file `.env` di laptop, supaya perintah kode bekerja langsung ke database online.

## Langkah 6. Data rahasia dan kode pertama

Dari laptop, setelah `.env` berisi kunci Upstash:

1. Salin `private.example/` menjadi `private/`, isi nomor HP, WhatsApp, email pribadi, dan taruh CV di `private/cv.pdf`.
2. Kirim ke database:

```powershell
npm run private:push
```

3. Buat kode uji untuk diri sendiri:

```powershell
npm run code:new -- "Tes Hanif" 1 --uses 3
```

Baris `Stored in:` harus berbunyi `Upstash Redis (online)`.

## Langkah 7. Uji di HP

- [ ] Buka `hanifpratama.vercel.app/contact`. Nilai yang diblur adalah nilai palsu.
- [ ] Ketik kode uji. Garis biru berjalan, lalu nomor dan email asli muncul.
- [ ] Ketuk **Download the full CV**: file PDF terunduh.
- [ ] Ketuk **Lock again**, lalu coba kode salah 5 kali. Kotak terkunci 15 menit dengan hitung mundur.
- [ ] `npm run code:revoke -- "Tes Hanif"`, lalu muat ulang halaman: data tertutup lagi.
- [ ] Kirim form **Ask for a code** atas nama sendiri, lalu cek `npm run code:list`.
- [ ] Ganti link `bit.ly/MHPNotion2023` di LinkedIn dan CV ke alamat website.

## Opsional: email pemberitahuan lewat Resend

Tanpa Resend, semuanya tetap jalan. Permintaan akses dan riwayat buka bisa dilihat dengan `npm run code:list`.

1. Daftar di resend.com, buat **API Key**.
2. Di Vercel isi `RESEND_API_KEY` dan `NOTIFY_EMAIL` (email Hanif sendiri). `NOTIFY_FROM` boleh dikosongkan: pengirim bawaan `onboarding@resend.dev` hanya bisa mengirim ke email pemilik akun Resend, dan itu memang tujuannya.
3. Redeploy. Email masuk saat ada yang minta kode, saat kode dipakai, dan saat kotak kode terkunci karena serangan.

## Opsional: edit dari HP lewat Keystatic online

Secara bawaan, `/keystatic` hanya ada saat `npm run dev`. Untuk mengedit dari HP:

1. Di `.env` laptop, tambahkan sementara `PUBLIC_KEYSTATIC_REPO=USERNAME/portfolio`.
2. `npm run dev`, buka `localhost:4321/keystatic`. Keystatic memandu membuat **GitHub App** dan menulis `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, dan `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` ke `.env`.
3. Salin kelima variabel itu (termasuk `PUBLIC_KEYSTATIC_REPO`) ke Vercel, lalu redeploy.
4. Di GitHub App yang baru, tambahkan callback URL `https://hanifpratama.vercel.app/api/keystatic/github/oauth/callback`.
5. Hapus `PUBLIC_KEYSTATIC_REPO` dari `.env` laptop bila ingin kembali menyimpan langsung ke file saat dev.

Setelah itu `hanifpratama.vercel.app/keystatic` meminta login GitHub. Setiap **Save** menjadi commit, dan Vercel build ulang dalam sekitar satu menit.

## Kalau ada yang tidak jalan

| Gejala | Penyebab paling mungkin |
|---|---|
| "Access codes are not switched on yet" | Salah satu dari empat env wajib belum diisi, atau belum redeploy |
| Kode dari laptop selalu "does not work" | `GATE_PEPPER` di `.env` laptop berbeda dengan di Vercel |
| `code:new` menulis ke "local file" | Kunci Upstash belum ada di `.env` laptop |
| Build gagal di `check:public` | Ada nomor HP atau email pribadi di konten. Pindahkan ke `private/` |
| "Too many tries" padahal baru sekali | Batas 5 percobaan per 15 menit per jaringan. Tunggu, atau `npm run gate:reset` untuk kunci harian |
