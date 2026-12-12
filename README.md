# LESTARI — Sistem Pintar Layanan Elektronik Pemantauan Stunting Terintegrasi

Aplikasi web **React + Vite + Tailwind CSS** untuk Posyandu Lestari (Desa Ngadijayan, Kecamatan Kartasura) yang dikembangkan berdasarkan 16 layar desain Google Stitch dan pedoman `DESIGN.md`.

## Cara Menjalankan Proyek

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```

## Akun Demo (Mode Simulasi Lokal)

Saat file `.env` Supabase belum dikonfigurasi, aplikasi otomatis berjalan dalam **Mode Simulasi** menggunakan `localStorage` sehingga seluruh alur (Scan KMS NFC/QR → Pemeriksaan → Validasi → Update Dashboard Ibu → Simulasi Bot WhatsApp & Log Admin) dapat diuji end-to-end.

| Peran | Email Demo | Rute Utama |
| --- | --- | --- |
| Bidan / Kader | `bidan.rina@lestari.id` / `kader.sri@lestari.id` | `/petugas` |
| Ibu Balita | `siti.rahma@lestari.id` | `/ibu` |
| Administrator *(akses tersembunyi)* | `admin@lestari.id` | `/admin` *(klik 5x logo **LESTARI** di halaman Login atau Navbar Landing Page untuk membuka tab Admin)* |

## Integrasi Supabase (Autentikasi & Database + RLS)

1. Salin `.env.example` menjadi `.env`.
2. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dengan kredensial proyek Supabase Anda.
3. Jalankan berkas SQL `supabase/schema.sql` di SQL Editor Supabase untuk membuat seluruh tabel (`profiles`, `children`, `kms_cards`, `measurements`, `posyandu_schedules`, `mpasi_ingredients`, `whatsapp_messages`, `iot_devices`, `activity_logs`) beserta kebijakan **Row Level Security (RLS)**.

## Catatan Transparansi Fitur & Simulasi

- **Web-CV Pre-Screening (`/ibu/web-cv`)** sudah berjalan nyata langsung di browser menggunakan **OpenCV.js** (deteksi kertas referensi A4 21,0 × 29,7 cm + fallback kalibrasi 2 titik) dan **MediaPipe Pose Landmarker** (`@mediapipe/tasks-vision`). Foto diproses 100% lokal di perangkat pengguna demi privasi data anak, dan hasilnya berlabel *"Hasil Pre-Screening Mandiri — Perlu Validasi Posyandu"*.
- Pembacaan perangkat keras **IoT Smart Stadiometer & Scale (ESP32, HX711, VL53L0X, NFC RC522)**, perhitungan indikator Z-score prototipe, dan pengiriman **WhatsApp Gateway** dijalankan dalam mode simulasi yang ditandai secara jelas di antarmuka sampai perangkat fisik, tabel LMS Permenkes RI No. 2/2020 di database, dan WhatsApp Business API dihubungkan.

