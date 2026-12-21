# Contoh folder `private/`

Salin folder ini menjadi `private/` (sudah di `.gitignore`, tidak pernah masuk repo), lalu isi dengan data asli:

- `private/profile.json`: nomor HP, WhatsApp, email pribadi.
- `private/cv.pdf`: CV lengkap, di bawah 0,7 MB.

Lalu jalankan `npm run private:push`. Data dikirim ke Upstash Redis (atau file lokal saat dev) dan hanya keluar lewat `/api/private` setelah kode benar.
