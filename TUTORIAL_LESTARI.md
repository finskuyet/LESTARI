# Panduan Lengkap Penggunaan Website LESTARI

**LESTARI** (*Sistem Pintar Layanan Elektronik Pemantauan Stunting Terintegrasi*) — Posyandu Lestari, Desa Ngadijayan, Kecamatan Kartasura.

> Setiap halaman pada aplikasi web LESTARI kini dilengkapi tombol mengambang **"Panduan Halaman"** di pojok kanan bawah yang secara otomatis menampilkan fungsi halaman, langkah penggunaan, dan kegunaan setiap tombol pada halaman yang sedang dibuka.

---

## 1. Alur Utama Terpadu LESTARI

1. **Administrator** membuat akun & Kata Sandi Awal untuk **Bidan/Kader** dan **Ibu Balita** (serta menghubungkan token Kartu KMS Pintar NFC/QR).
2. **Bidan / Kader** melakukan **Scan Kartu KMS (NFC/QR)** di Posyandu → mengukur berat & tinggi (IoT simulasi / manual) → **Validasi Data** → hasil langsung memperbarui **Dashboard Ibu** & mengirim notifikasi ke **Bot WhatsApp pribadi Ibu**.
3. **Ibu Balita** dari rumah dapat memantau grafik pertumbuhan, memakai **Web-CV Pre-Screening & Meteran Kamera** (hasil masuk ke antrean validasi Bidan), merencanakan **Kalkulator MPASI Hemat**, dan bertanya lewat **Bot WhatsApp LESTARI**.

---

## 2. Panduan Halaman Publik & Autentikasi

### A. Landing Page Publik (`/`)
- **Fungsi:** Memperkenalkan platform LESTARI, 6 fitur unggulan, alur kerja Posyandu & rumah (Web-CV), serta kontak layanan.
- **Tombol Utama:**
  - **Beranda / Tentang LESTARI / Fitur / Cara Kerja / Kontak:** Navigasi ke bagian terkait di halaman.
  - **Masuk Dashboard:** Menuju halaman Login Terpadu (`/login`).
  - **Pelajari LESTARI:** Menggulir ke penjelasan masalah pencatatan manual dan solusi digital.
  - **Logo LESTARI (5x klik berturut-turut):** Pemicu rahasia untuk membuka Modal Login Khusus Administrator.

### B. Login Terpadu (`/login`)
- **Fungsi:** Portal autentikasi berbasis peran (RBAC) dengan verifikasi email, peran, status aktif, dan kata sandi.
- **Tombol Utama:**
  - **Tab Bidan / Kader & Tab Ibu Balita:** Memilih peran portal masuk.
  - **Ikon Mata:** Menampilkan/menyembunyikan kata sandi.
  - **Lupa kata sandi?:** Menampilkan panduan kontak Administrator/Kader untuk Reset Sandi.
  - **Masuk:** Memverifikasi akun dan mengarahkan ke dashboard peran.
  - **Logo LESTARI (5x klik berturut-turut):** Membuka **Modal Login Khusus Administrator** (tersembunyi dari pengguna biasa).

---

## 3. Panduan Panel Bidan & Kader (`/petugas/*`)

### A. Dashboard Bidan & Kader (`/petugas`)
- **Fungsi:** Ringkasan total balita, cakupan pemeriksaan bulanan, antrean validasi IoT & Web-CV, grafik bulanan, dan distribusi status pemantauan.
- **Tombol Utama:**
  - **Bulan Ini / Hari Ini / Minggu Ini / Rentang Tanggal:** Filter periode metrik.
  - **Mulai Pemeriksaan / Scan KMS:** Pintasan ke pemeriksaan & scan kartu balita.
  - **Lihat Semua Validasi / Validasi / Tinjau / Detail:** Membuka antrean validasi atau profil balita terkait.
  - **Ganti Sandi & Keluar (Sidebar):** Mengubah kata sandi sendiri atau logout.

### B. Data Balita (`/petugas/balita`)
- **Fungsi:** Mengelola biodata seluruh balita terdaftar dengan pencarian, filter usia/gender/status, dan pagination.
- **Tombol Utama:**
  - **Tambah Data Balita:** Modal pendaftaran balita baru beserta token KMS & nomor WhatsApp orang tua.
  - **Detail / Edit:** Membuka grafik pertumbuhan balita atau mengedit biodata.

### C. Detail Profil & Pertumbuhan Balita (`/petugas/balita/:id`)
- **Fungsi:** Rekam tumbuh kembang satu anak secara menyeluruh.
- **Tombol Utama:**
  - **Ukur Sekarang:** Membuka halaman pemeriksaan untuk balita ini.
  - **Tab Grafik Pertumbuhan / Riwayat Pengukuran / Informasi Anak / Catatan Petugas:** Berpindah informasi & menambah catatan pemantauan Bidan.

### D. Pemeriksaan Antropometri & Scan KMS (`/petugas/pemeriksaan` & `/petugas/scan-kms`)
- **Fungsi:** Identifikasi balita via NFC/QR dan pencatatan berat/tinggi badan (IoT simulasi atau koreksi manual).
- **Tombol Utama:**
  - **Scan Ulang Kartu:** Modal Scanner NFC & QR (mendukung 5 status: menunggu, membaca, ditemukan, tidak terdaftar, gagal baca).
  - **Mulai Pengukuran IoT / Ulangi Pengukuran:** Membaca sensor simulasi atau reset angka.
  - **Simpan Sementara:** Mengirim hasil ke antrean validasi Bidan.
  - **Validasi & Kirim ke WhatsApp Ibu:** Mengesahkan hasil langsung ke Dashboard Ibu & Bot WhatsApp.

### E. Status Gizi & Validasi Pemeriksaan (`/petugas/validasi`)
- **Fungsi:** Meninjau hasil pengukuran IoT dan Web-CV Ibu menggunakan 3 indeks antropometri (BB/U, PB/U-TB/U, BB/PB-BB/TB).
- **Tombol Utama:**
  - **Kartu Antrean:** Memilih balita yang akan divalidasi.
  - **Minta Pengukuran Ulang:** Meminta penimbangan/pengukuran ulang.
  - **Edit Data dengan Alasan:** Koreksi angka wajib disertai alasan audit.
  - **Tolak Data:** Menolak data tidak valid (dengan konfirmasi).
  - **Validasi & Kirim Hasil ke Orang Tua:** Mengesahkan data final ke Dashboard Ibu & WhatsApp pribadi.

### F. Laporan, Kehadiran & Notifikasi (`/petugas/laporan`)
- **Fungsi:** Rekap kehadiran, pengaturan jadwal Posyandu, pusat notifikasi, dan ekspor laporan.
- **Tombol Utama:**
  - **Cetak / Ekspor PDF:** Mencetak atau menyimpan laporan PDF.
  - **Ekspor Excel:** Mengunduh file CSV rekap balita.
  - **Kirim Pengingat WA:** Simulasi kirim pengingat pribadi ke orang tua belum hadir.
  - **Atur Pengingat Jadwal:** Mengubah tanggal/jam/lokasi Posyandu berikutnya.

### G. Monitoring Perangkat IoT & WhatsApp (`/petugas/monitoring`)
- **Fungsi:** Diagnostik modul perangkat IoT ESP32 (mode simulasi) dan manajemen WhatsApp Gateway.
- **Tombol Utama:**
  - **Uji Sinkronisasi:** Menyegarkan waktu sinkronisasi simulasi ESP32.
  - **Kirim Jadwal Umum / Kirim Pengingat Pribadi:** Simulasi pengiriman pesan dengan pemisahan privasi grup vs chat pribadi.

---

## 4. Panduan Panel Ibu Balita (`/ibu/*` — Mobile-First)

### A. Beranda Ibu (`/ibu`)
- **Fungsi:** Melihat profil anak, berat & tinggi terakhir tervalidasi, jadwal Posyandu berikutnya, dan menu cepat Ibu.
- **Tombol Utama:** Ikon **Ganti Sandi** (kunci), Ikon **Keluar**, 4 kartu **Menu Cepat Ibu**, serta **5 tab Navigasi Bawah** (*Beranda, Tumbuh, Web-CV, MPASI, Bantuan*).

### B. Pertumbuhan Anak (`/ibu/pertumbuhan`)
- **Fungsi:** Menampilkan penjelasan sederhana, grafik berat/tinggi, 3 kategori pemeriksaan terbaru, dan catatan Bidan.
- **Tombol Utama:** Sakelar **Berat / Tinggi**, **Unduh Laporan** (`.txt`), dan **Hubungi Petugas**.

### C. Web-CV Pre-Screening & Meteran Kamera (`/ibu/web-cv`)
- **Fungsi:** Estimasi awal tinggi/panjang anak langsung di browser menggunakan **OpenCV.js**, **MediaPipe Pose**, dan **Meteran Kamera Interaktif** (foto diproses lokal, tidak dikirim ke server).
- **Tombol Utama:**
  - **4 Mode Pengukuran:** *Meteran Kamera* (tarik pita A↔B), *Otomatis A4*, *Benda Lain* (Keramik/Penggaris/Buku/Custom), dan *Tanpa Kertas* (3D Pose cepat).
  - **Kamera Langsung / Unggah Foto**, **Aktifkan Kamera Meteran / Ganti Kamera / Matikan**, **Bekukan Kamera & Ukur dengan Meteran**, **Titik Geser A & B**, **Sesuaikan Pita**, **Ambil Ulang**, dan **Kirim ke Dashboard Petugas untuk Validasi**.

### D. Kalkulator MPASI Hemat (`/ibu/mpasi`)
- **Fungsi:** Menyusun 2–3 rekomendasi menu MPASI sesuai usia, anggaran harian, alergi, dan bahan pangan lokal Pasar Kartasura.
- **Tombol Utama:** Pilihan **Usia Anak**, **Anggaran / Hari**, **Alergi / Preferensi**, dan **Chip Bahan Pangan Lokal**.

### E. Bot WhatsApp LESTARI (`/ibu/whatsapp`)
- **Fungsi:** Simulasi chat pribadi terverifikasi penerima hasil pemeriksaan & tanya jawab otomatis.
- **Tombol Utama:** **Cek Hasil Pemeriksaan**, **Cek Jadwal**, **Kalkulator MPASI**, **Hubungi Petugas**, serta kotak kirim pesan bebas.

---

## 5. Panduan Panel Administrator (`/admin/*` — Akses 5x Klik Logo)

### A. Dashboard Administrator (`/admin`)
- **Fungsi:** Statistik global sistem, status integrasi IoT/WhatsApp, undang akun baru, dan log audit keamanan terbaru.
- **Tombol Utama:** **Undang Pengguna** (lengkap dengan generator Kata Sandi Awal & tombol **Salin Pesan WA**), pintasan Monitoring & Log, **Ganti Sandi**, dan **Keluar** (mengunci ulang portal Admin).

### B. Manajemen Pengguna (RBAC) & Kartu KMS (`/admin/pengguna-kms`)
- **Fungsi:** Mengelola akun pengguna (tambah akun + sandi awal, reset sandi, aktif/nonaktif akun) dan Kartu KMS Pintar NFC/QR.
- **Tombol Utama:** **Tambah Pengguna**, **Dropdown Pilih Balita**, **Hubungkan Kartu Baru**, **Cetak Kartu KMS**, **Nonaktifkan / Aktifkan Kartu**, **Reset Sandi** (dengan tombol *Acak Ulang* & *Salin Pesan WA*), dan **Nonaktifkan / Aktifkan Akun**.

### C. Data Referensi Harga MPASI (`/admin/referensi`)
- **Fungsi:** Memperbarui harga bahan pangan lokal Pasar Kartasura yang otomatis tersinkron ke Kalkulator MPASI Ibu.
- **Tombol Utama:** Input **Harga Referensi (Rp)** dan tombol **Simpan** per bahan.

### D. Log Aktivitas & Pengaturan Sistem (`/admin/log` & `/admin/pengaturan`)
- **Fungsi:** Pencarian log audit keamanan, pengaturan jadwal Posyandu, dan pemantauan status koneksi Supabase (`.env`).
- **Tombol Utama:** **Simpan Pengaturan** dan kolom **Cari Aktivitas / Pengguna**.
