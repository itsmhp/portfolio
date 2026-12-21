# Library UI pihak ketiga

Dipasang 21 Desember 2026. Hanya yang gratis.

| Library | Status | Dipakai di | File |
|---|---|---|---|
| beUI (beui.dev) | Terpasang | Angka telemetry di /fpv (split flap) | `src/components/fpv/OsdValue.tsx` |
| Kobra (kobra.systems) | Terpasang (halftone dots, gratis) | Gambar titik-titik di hero /fpv | `src/components/fpv/HudDots.tsx` |
| evilcharts | Terpasang | Grafik sertifikat per tahun di /record | `src/components/record/CertChart.tsx` |
| Arc UI (uiarc.dev) | Terpasang | Tooltip tombol "Lock again" | `src/components/gate/ContactGate.tsx` |
| libraries.dev (`border-beam`) | Terpasang | Cahaya keliling saat kode diperiksa | `src/components/gate/ContactGate.tsx` |
| transitions.dev | Diadaptasi (error shake) | Kotak kode goyang saat salah | `src/components/gate/gate.css` |
| BoardUI | Terpasang (kbd) | Tombol keyboard di palet Ctrl K | `src/components/shell/CommandPalette.tsx` |
| affectUI | Terpasang (empty state) | Palet Ctrl K tanpa hasil | `src/components/shell/CommandPalette.tsx` |
| bencho.dev | Tidak dipasang | Tidak ada perintah instal, halaman lisensinya kosong saat dicek | |
| HorizonX | Tidak dipasang | Hanya berbayar | |

Tailwind dipasang tanpa preflight dan hanya untuk komponen di atas (`src/styles/ui.css`). Gaya situs tetap CSS biasa.

Grafik (Recharts) menambah sekitar 540 KB JavaScript (belum dikompres) di /record, dimuat hanya saat grafik terlihat.

Kalau mau dibatalkan semua: salinan proyek sebelum pemasangan ada di `C:\Dev\portfolio-mhp-backup-pra-library`.
