// Kamus Tutorial & Panduan Lengkap untuk Seluruh Halaman LESTARI
// Mencakup fungsi halaman, langkah penggunaan, dan kegunaan setiap tombol.

export const PAGE_TUTORIALS = [
  {
    id: 'landing',
    match: (path) => path === '/',
    role: 'Publik',
    title: 'Landing Page Publik LESTARI',
    pathLabel: '/',
    tourSteps: [
      {
        selector: 'header',
        title: 'Bar Navigasi Utama & Tombol Masuk',
        desc: 'Gunakan bar atas ini untuk berpindah ke bagian Tentang, Fitur, Cara Kerja, Kontak, atau langsung klik "Masuk Dashboard" untuk login.',
      },
      {
        selector: '#beranda',
        title: 'Ringkasan Platform LESTARI',
        desc: 'Menampilkan pengenalan LESTARI Posyandu Lestari Desa Ngadijayan, statistik balita terpantau, serta tombol cepat Masuk Dashboard dan Pelajari LESTARI.',
      },
      {
        selector: '#fitur',
        title: 'Enam Fitur Unggulan LESTARI',
        desc: 'Daftar 6 modul utama: Smart Scale IoT, Kartu KMS NFC/QR, Dashboard Posyandu, Web-CV Pre-Screening, WhatsApp Bot, dan Kalkulator MPASI Hemat.',
      },
      {
        selector: '#cara-kerja',
        title: 'Alur Kerja Posyandu & Rumah',
        desc: 'Menunjukkan alur langkah dari Tap Kartu KMS hingga notifikasi WhatsApp Ibu, serta alur alternatif pemantauan mandiri lewat Web-CV di rumah.',
      },
    ],
    summary:
      'Halaman beranda publik yang memperkenalkan sistem LESTARI Posyandu Lestari Desa Ngadijayan, 6 fitur unggulan, alur kerja Posyandu & rumah (Web-CV), serta gerbang masuk menuju portal login.',
    steps: [
      'Baca ringkasan solusi digital Posyandu pada bagian Hero dan Tentang LESTARI.',
      'Gulir ke bagian Enam Fitur Unggulan dan Alur Kerja Sistem untuk memahami hubungan antara Kartu KMS, IoT, validasi Bidan, Dashboard Ibu, dan WhatsApp.',
      'Klik tombol "Masuk Dashboard" untuk menuju halaman Login Terpadu sesuai peran akun Anda.',
    ],
    buttons: [
      {
        name: 'Beranda / Tentang LESTARI / Fitur / Cara Kerja / Kontak',
        desc: 'Tautan navigasi di bagian atas (navbar) untuk langsung melompat ke masing-masing bagian informasi pada halaman ini.',
      },
      {
        name: 'Masuk Dashboard (Navbar & Hero)',
        desc: 'Membuka halaman Login Terpadu (/login) untuk masuk sebagai Bidan/Kader atau Ibu Balita.',
      },
      {
        name: 'Pelajari LESTARI',
        desc: 'Menggulir otomatis ke bagian Tentang LESTARI yang menjelaskan tantangan pencatatan manual dan solusi digitalnya.',
      },
    ],
    tips: 'Halaman ini tidak menampilkan data pribadi balita apa pun demi menjaga privasi keluarga.',
  },
  {
    id: 'login',
    match: (path) => path === '/login',
    role: 'Autentikasi',
    title: 'Halaman Login Terpadu',
    pathLabel: '/login',
    tourSteps: [
      {
        selector: '[role="tablist"]',
        title: 'Bar Pilih Peran Pengguna',
        desc: 'Pilih tab "Bidan / Kader" untuk petugas Posyandu atau "Ibu Balita" untuk orang tua sebelum memasukkan akun.',
      },
      {
        selector: 'form',
        title: 'Formulir Email & Kata Sandi',
        desc: 'Masukkan email terdaftar dan kata sandi akun Anda. Klik ikon mata di kanan kotak sandi untuk melihat atau menyembunyikan teks sandi.',
      },
      {
        selector: 'button[type="submit"]',
        title: 'Tombol Masuk ke Dashboard',
        desc: 'Klik tombol ini untuk memverifikasi email dan sandi Anda lalu langsung diarahkan ke dashboard sesuai peran.',
      },
    ],
    summary:
      'Gerbang masuk terpadu berbasis peran yang memverifikasi email dan kata sandi akun, lalu mengarahkan pengguna ke dashboard Bidan/Kader atau Ibu Balita.',
    steps: [
      'Pilih tab peran Anda: "Bidan / Kader" atau "Ibu Balita".',
      'Masukkan Email/Username terdaftar dan Kata Sandi yang telah diberikan oleh Posyandu Lestari.',
      'Klik tombol "Masuk". Sistem akan memverifikasi kecocokan email, peran, status akun, dan kata sandi.',
    ],
    buttons: [
      {
        name: 'Kembali ke Beranda',
        desc: 'Kembali ke Landing Page publik (/).',
      },
      {
        name: 'Tab Bidan / Kader & Tab Ibu Balita',
        desc: 'Memilih portal peran yang sesuai dengan akun Anda. Email demo akan terisi otomatis saat berpindah tab.',
      },
      {
        name: 'Ikon Mata (Tampilkan / Sembunyikan Sandi)',
        desc: 'Menampilkan atau menyembunyikan karakter kata sandi agar mudah diperiksa sebelum login.',
      },
      {
        name: 'Checkbox Ingat saya',
        desc: 'Menyimpan preferensi sesi login di browser Anda.',
      },
      {
        name: 'Lupa kata sandi?',
        desc: 'Membuka panduan kontak Posyandu Lestari untuk permintaan Reset Sandi secara aman.',
      },
      {
        name: 'Masuk',
        desc: 'Memproses verifikasi email & kata sandi akun Anda lalu membuka dashboard sesuai peran.',
      },
    ],
    tips: 'Pendaftaran mandiri sengaja ditutup agar hanya akun terverifikasi dari Administrator/Kader Posyandu yang dapat mengakses data balita.',
  },
  {
    id: 'petugas-dashboard',
    match: (path) => path === '/petugas',
    role: 'Bidan / Kader',
    title: 'Dashboard Bidan & Kader',
    pathLabel: '/petugas',
    tourSteps: [
      {
        selector: 'aside nav, header button[aria-label="Buka menu navigasi"]',
        title: 'Bar Menu Navigasi Petugas',
        desc: 'Gunakan sidebar ini untuk berpindah antara Dashboard, Data Balita, Pemeriksaan & Scan KMS, Status Gizi & Validasi, Laporan, dan IoT/WhatsApp.',
      },
      {
        selector: 'header',
        title: 'Topbar Status IoT & Notifikasi',
        desc: 'Menampilkan status perangkat IoT Posyandu, ikon lonceng antrean notifikasi, dan profil petugas yang sedang aktif.',
      },
      {
        selector: 'main > div:first-child',
        title: 'Bar Filter Periode & Mulai Pemeriksaan',
        desc: 'Ganti periode rekap (Bulan Ini / Hari Ini / Minggu Ini) di sisi kiri, atau klik "Mulai Pemeriksaan / Scan KMS" di kanan untuk memeriksa balita.',
      },
      {
        selector: 'main > section:nth-of-type(1)',
        title: 'Kartu Ringkasan Statistik',
        desc: 'Menampilkan jumlah Balita Terdaftar, Diperiksa, Menunggu Validasi (IoT & Web-CV), serta balita Perlu Tindak Lanjut.',
      },
      {
        selector: 'table',
        title: 'Tabel Antrean Validasi & Pemeriksaan Terbaru',
        desc: 'Klik "Validasi" atau "Tinjau" pada baris balita untuk memverifikasi hasil pengukuran IoT maupun pre-screening Web-CV dari Ibu.',
      },
    ],
    summary:
      'Pusat kendali utama petugas Posyandu untuk memantau jumlah balita terdaftar, cakupan pemeriksaan bulanan, antrean validasi IoT & Web-CV, distribusi status pemantauan, serta pemeriksaan terbaru.',
    steps: [
      'Gunakan filter periode (Bulan Ini / Hari Ini / Minggu Ini / Rentang Tanggal) untuk melihat ringkasan cakupan pemeriksaan.',
      'Periksa 4 kartu statistik atas, terutama kartu "Menunggu Validasi" dan "Perlu Tindak Lanjut".',
      'Arahkan kursor ke grafik batang "Pemeriksaan Bulanan" untuk melihat detail jumlah balita tiap bulan.',
      'Klik "Mulai Pemeriksaan / Scan KMS" untuk memeriksa balita baru, atau klik "Validasi" / "Tinjau" pada tabel antrean di bagian bawah.',
    ],
    buttons: [
      {
        name: 'Bulan Ini / Hari Ini / Minggu Ini / Rentang Tanggal',
        desc: 'Mengubah periode ringkasan cakupan pemeriksaan pada kartu statistik.',
      },
      {
        name: 'Mulai Pemeriksaan / Scan KMS',
        desc: 'Langsung membuka halaman Pemeriksaan Antropometri & Scan Kartu KMS (/petugas/pemeriksaan).',
      },
      {
        name: 'Lihat Semua Validasi',
        desc: 'Membuka halaman Status Gizi & Validasi (/petugas/validasi) untuk meninjau seluruh antrean data.',
      },
      {
        name: 'Validasi / Tinjau / Detail (di Tabel)',
        desc: 'Membuka data pemeriksaan terkait pada halaman Validasi (untuk data belum divalidasi) atau Detail Profil Balita (untuk data sudah divalidasi).',
      },
      {
        name: 'Badge IoT Simulasi Siap & Ikon Lonceng (Topbar)',
        desc: 'Pintasan cepat menuju halaman Monitoring IoT/WhatsApp dan Pusat Notifikasi Petugas.',
      },
      {
        name: 'Ganti Sandi & Keluar (Bawah Sidebar)',
        desc: 'Mengubah kata sandi akun petugas sendiri atau keluar dari sesi login.',
      },
    ],
    tips: 'Angka "Menunggu Validasi" otomatis berkurang secara real-time setiap kali Bidan memvalidasi data IoT maupun kiriman Web-CV dari Ibu.',
  },
  {
    id: 'petugas-balita',
    match: (path) => path === '/petugas/balita' || path === '/admin/balita',
    role: 'Bidan / Kader / Admin',
    title: 'Data Balita Posyandu Lestari',
    pathLabel: '/petugas/balita',
    summary:
      'Halaman pengelolaan daftar seluruh balita terdaftar lengkap dengan pencarian, filter usia/gender/status pemantauan, pagination, serta formulir tambah dan ubah biodata balita.',
    steps: [
      'Gunakan kolom pencarian untuk mencari balita berdasarkan nama, ID (mis. LST-0001), atau nama ibu.',
      'Kombinasikan dropdown filter Usia, Gender, dan Status untuk menyaring kelompok balita tertentu (misal hanya "Perlu Tindak Lanjut").',
      'Klik "Tambah Data Balita" untuk mendaftarkan balita baru beserta nomor Kartu KMS dan WhatsApp orang tua.',
      'Klik "Detail" pada baris balita untuk membuka grafik pertumbuhan & riwayatnya, atau klik "Edit" untuk memperbarui biodata.',
    ],
    buttons: [
      {
        name: 'Kolom Pencarian & Filter Usia / Gender / Status',
        desc: 'Menyaring daftar balita di tabel secara instan tanpa memuat ulang halaman.',
      },
      {
        name: 'Tambah Data Balita',
        desc: 'Membuka modal formulir pendaftaran balita baru (Nama, NIK, Tanggal Lahir, Gender, Token KMS, Nama Ibu, WhatsApp, Alamat).',
      },
      {
        name: 'Detail (pada baris balita)',
        desc: 'Membuka halaman Profil & Pertumbuhan Balita (/petugas/balita/:id) yang berisi grafik berat/tinggi dan catatan petugas.',
      },
      {
        name: 'Edit (pada baris balita)',
        desc: 'Membuka modal ubah biodata balita yang dipilih lalu langsung menyimpan pembaruan ke tabel.',
      },
      {
        name: 'Sebelumnya / Nomor Halaman / Berikutnya',
        desc: 'Berpindah halaman daftar balita (pagination).',
      },
    ],
    tips: 'Pastikan nomor WhatsApp orang tua diisi dengan benar agar notifikasi hasil pemeriksaan tervalidasi dapat tersambung.',
  },
  {
    id: 'petugas-detail-balita',
    match: (path) => /^\/petugas\/balita\/[^/]+$/.test(path),
    role: 'Bidan / Kader',
    title: 'Detail Profil & Pertumbuhan Balita',
    pathLabel: '/petugas/balita/:id',
    summary:
      'Halaman rekam tumbuh kembang satu balita secara menyeluruh: identitas lengkap, grafik garis berat & tinggi badan, tabel riwayat pengukuran, informasi kelahiran, dan catatan petugas.',
    steps: [
      'Periksa kartu identitas balita di bagian atas (ID, usia, status pemantauan, nomor Kartu KMS, dan kontak ibu).',
      'Beralih antar-tab: Grafik Pertumbuhan, Riwayat Pengukuran, Informasi Anak, dan Catatan Petugas.',
      'Di tab Catatan Petugas, tulis saran gizi atau tindak lanjut lalu klik "Simpan Catatan" agar tercatat dan tampil di Dashboard Ibu.',
      'Klik "Ukur Sekarang" di pojok kanan atas untuk langsung menimbang/mengukur balita ini.',
    ],
    buttons: [
      {
        name: 'Kembali (Topbar Kiri)',
        desc: 'Kembali ke daftar Data Balita (/petugas/balita).',
      },
      {
        name: 'Ukur Sekarang (Topbar Kanan)',
        desc: 'Membuka halaman Pemeriksaan Antropometri dengan profil balita ini sudah otomatis terpilih.',
      },
      {
        name: 'Tab Grafik Pertumbuhan',
        desc: 'Menampilkan grafik garis interaktif Berat Badan (kg) dan Tinggi Badan (cm) dari bulan ke bulan.',
      },
      {
        name: 'Tab Riwayat Pengukuran',
        desc: 'Menampilkan tabel historis seluruh pemeriksaan (tanggal, berat, tinggi, pemeriksa, dan status).',
      },
      {
        name: 'Tab Informasi Anak',
        desc: 'Menampilkan data kelahiran (berat & panjang lahir), NIK anak, nama ibu, status kartu KMS, dan alamat.',
      },
      {
        name: 'Tab Catatan Petugas & Tombol Simpan Catatan',
        desc: 'Menambahkan observasi/saran Bidan baru yang langsung tersimpan di riwayat catatan anak.',
      },
    ],
    tips: 'Arahkan kursor (atau sentuh titik pada grafik) untuk melihat nilai berat/tinggi badan setiap bulan secara presisi.',
  },
  {
    id: 'petugas-pemeriksaan',
    match: (path) => path === '/petugas/pemeriksaan' || path === '/petugas/scan-kms',
    role: 'Bidan / Kader',
    title: 'Pemeriksaan Antropometri & Scan Kartu KMS',
    pathLabel: '/petugas/pemeriksaan',
    summary:
      'Halaman alur utama pemeriksaan Posyandu: identifikasi balita melalui Scan Kartu KMS (NFC/QR), pembacaan berat & tinggi badan dari Smart Scale IoT (mode simulasi) atau koreksi manual, hingga simpan sementara atau validasi langsung ke WhatsApp Ibu.',
    steps: [
      'Klik "Scan Ulang Kartu" untuk membuka Scanner NFC/QR lalu pilih/tempelkan Kartu KMS balita (tersedia simulasi kartu terdaftar, kartu tidak terdaftar, dan gagal baca).',
      'Periksa identitas balita yang muncul dan status perangkat IoT Smart Scale.',
      'Klik "Mulai Pengukuran IoT" untuk membaca berat & tinggi badan simulasi (atau sesuaikan angka pada kotak input di sisi kanan kartu).',
      'Pilih "Simpan Sementara" jika ingin masuk ke antrean validasi Bidan terlebih dahulu, ATAU klik "Validasi & Kirim ke WhatsApp Ibu" untuk langsung menyimpan final.',
    ],
    buttons: [
      {
        name: 'Scan Ulang Kartu',
        desc: 'Membuka modal Scanner Kartu KMS (tab Scanner NFC & Scanner QR) dengan 5 status pembacaan lengkap dan tombol uji cepat kartu terdaftar/tidak terdaftar/gagal baca.',
      },
      {
        name: 'Mulai Pengukuran IoT',
        desc: 'Mensimulasikan pembacaan sensor berat (Load Cell HX711) dan tinggi badan (VL53L0X) dari perangkat ESP32.',
      },
      {
        name: 'Ulangi Pengukuran',
        desc: 'Mengembalikan angka berat dan tinggi ke nilai awal sebelum pengukuran.',
      },
      {
        name: 'Simpan Sementara',
        desc: 'Menyimpan data dengan status "Menunggu Validasi" ke halaman Status Gizi & Validasi tanpa langsung mengirim ke Ibu.',
      },
      {
        name: 'Validasi & Kirim ke WhatsApp Ibu',
        desc: 'Memvalidasi pengukuran secara langsung, memperbarui grafik Dashboard Ibu, menambahkan pesan hasil ke Bot WhatsApp Ibu, dan mencatat log aktivitas.',
      },
    ],
    tips: 'Perangkat keras ESP32 & NFC RC522 berjalan dalam mode simulasi yang ditandai jelas sampai alat fisik dihubungkan.',
  },
  {
    id: 'petugas-validasi',
    match: (path) => path === '/petugas/validasi',
    role: 'Bidan / Kader',
    title: 'Status Gizi & Validasi Pemeriksaan',
    pathLabel: '/petugas/validasi',
    summary:
      'Halaman tinjauan tenaga kesehatan untuk memeriksa hasil pengukuran IoT maupun pre-screening Web-CV dari rumah berdasarkan 3 indeks antropometri (BB/U, PB/U atau TB/U, BB/PB atau BB/TB) sebelum data disahkan untuk orang tua.',
    steps: [
      'Pilih salah satu balita pada deretan kartu "Antrean Data Pemeriksaan" di bagian atas.',
      'Tinjau berat badan, tinggi badan, sumber data (IoT Posyandu atau Web-CV Rumah), serta 3 kartu indeks Z-score.',
      'Isi kolom "Catatan Bidan / Petugas" sebagai arahan gizi atau tindak lanjut untuk orang tua.',
      'Pilih tindakan validasi: Validasi & Kirim Hasil, Minta Pengukuran Ulang, Edit Data dengan Alasan, atau Tolak Data.',
    ],
    buttons: [
      {
        name: 'Kartu Antrean Data Pemeriksaan',
        desc: 'Memilih pemeriksaan balita (baik dari IoT maupun Web-CV Ibu) yang akan ditinjau detail Z-score-nya.',
      },
      {
        name: 'Minta Pengukuran Ulang',
        desc: 'Menandai pemeriksaan agar kader/orang tua mengulang pengukuran di Posyandu.',
      },
      {
        name: 'Edit Data dengan Alasan',
        desc: 'Membuka modal koreksi angka berat/tinggi yang mewajibkan pengisian alasan audit (dicatat di Log Aktivitas).',
      },
      {
        name: 'Tolak Data',
        desc: 'Membuka modal konfirmasi penolakan agar data tidak valid tidak tampil di Dashboard Ibu.',
      },
      {
        name: 'Validasi & Kirim Hasil ke Orang Tua',
        desc: 'Mengesahkan hasil pemeriksaan, memperbarui data anak & Dashboard Ibu, serta mengirim ringkasan ke simulasi WhatsApp pribadi orang tua.',
      },
    ],
    tips: 'Indikator Z-score pada prototipe ini adalah simulasi struktur Permenkes RI No. 2 Tahun 2020 dan merupakan alat bantu pemantauan, bukan pengganti diagnosis klinis.',
  },
  {
    id: 'petugas-laporan',
    match: (path) => path === '/petugas/laporan',
    role: 'Bidan / Kader',
    title: 'Laporan, Kehadiran & Notifikasi',
    pathLabel: '/petugas/laporan',
    summary:
      'Halaman rekap kehadiran balita bulan berjalan, pengelolaan jadwal Posyandu berikutnya, pusat notifikasi petugas, serta ekspor laporan ke Excel (CSV) atau cetak/PDF.',
    steps: [
      'Pantau ringkasan kehadiran (Sudah Diperiksa, Belum Diperiksa, Terlambat, Tindak Lanjut).',
      'Klik "Kirim Pengingat WA" untuk mensimulasikan pengiriman pengingat pribadi ke orang tua yang belum hadir.',
      'Klik "Atur Pengingat Jadwal" jika tanggal/jam/lokasi Posyandu berikutnya berubah.',
      'Gunakan tombol Cetak, Ekspor Excel, atau Ekspor PDF di topbar kanan untuk mengunduh rekap bulanan.',
    ],
    buttons: [
      {
        name: 'Cetak & Ekspor PDF (Topbar)',
        desc: 'Membuka dialog cetak browser (dapat disimpan sebagai PDF) dengan layout bersih tanpa sidebar.',
      },
      {
        name: 'Ekspor Excel (Topbar)',
        desc: 'Mengunduh file CSV berisi seluruh data balita terdaftar yang dapat langsung dibuka di Microsoft Excel.',
      },
      {
        name: 'Kirim Pengingat WA',
        desc: 'Mensimulasikan pengiriman pesan pengingat jadwal secara pribadi ke 24 orang tua yang belum hadir dan menambah riwayat pesan WhatsApp.',
      },
      {
        name: 'Atur Pengingat Jadwal',
        desc: 'Membuka modal edit tanggal, jam, dan lokasi Posyandu berikutnya; perubahan langsung sinkron ke Dashboard Ibu dan Bot WhatsApp.',
      },
    ],
    tips: 'Pusat Notifikasi di bagian bawah otomatis menampilkan notifikasi baru setiap kali Ibu mengirim hasil Web-CV atau petugas menyimpan pemeriksaan.',
  },
  {
    id: 'petugas-monitoring',
    match: (path) => path === '/petugas/monitoring' || path === '/admin/monitoring',
    role: 'Bidan / Kader / Admin',
    title: 'Monitoring Perangkat IoT & WhatsApp',
    pathLabel: '/petugas/monitoring',
    summary:
      'Halaman diagnostik perangkat Smart Stadiometer & Scale (ESP32, HX711, VL53L0X, NFC, OLED, Supabase) serta pengelolaan WhatsApp Gateway Posyandu beserta riwayat pesan.',
    steps: [
      'Periksa status 6 modul perangkat IoT dan status koneksi Database Supabase.',
      'Klik "Uji Sinkronisasi" untuk menyegarkan waktu sinkronisasi simulasi perangkat ESP32.',
      'Gunakan tombol "Kirim Jadwal Umum" atau "Kirim Pengingat Pribadi" pada panel WhatsApp Gateway untuk menguji pengiriman pesan.',
      'Pantau tabel Riwayat Pesan Terakhir di bagian bawah.',
    ],
    buttons: [
      {
        name: 'Uji Sinkronisasi',
        desc: 'Menjalankan uji ping/sinkronisasi simulasi perangkat ESP32-NGD-01 dan memperbarui stempel waktu sinkronisasi terakhir.',
      },
      {
        name: 'Kirim Jadwal Umum',
        desc: 'Mensimulasikan pengiriman pengumuman jadwal Posyandu ke grup umum (tanpa data pribadi anak).',
      },
      {
        name: 'Kirim Pengingat Pribadi',
        desc: 'Mensimulasikan pengiriman pesan pengingat ke nomor WhatsApp pribadi orang tua terverifikasi.',
      },
    ],
    tips: 'Aturan privasi LESTARI: data kesehatan pribadi anak hanya dikirim melalui chat WhatsApp pribadi terverifikasi, tidak pernah ke grup umum.',
  },
  {
    id: 'ibu-dashboard',
    match: (path) => path === '/ibu',
    role: 'Ibu Balita',
    title: 'Beranda Ibu Balita (Mobile-First)',
    pathLabel: '/ibu',
    tourSteps: [
      {
        selector: 'header',
        title: 'Bar Atas (Ganti Sandi & Keluar)',
        desc: 'Klik ikon kunci untuk mengganti kata sandi awal Anda, atau ikon keluar untuk logout dari akun Ibu.',
      },
      {
        selector: 'main > section:nth-of-type(2)',
        title: 'Kartu Profil & Hasil Terakhir Anak',
        desc: 'Menampilkan berat badan terakhir, tinggi badan terakhir, dan status pertumbuhan anak yang sudah divalidasi Bidan Posyandu.',
      },
      {
        selector: 'main > section:nth-of-type(3)',
        title: 'Kartu Jadwal Posyandu Berikutnya',
        desc: 'Pengingat tanggal, jam, dan lokasi kunjungan Posyandu Lestari berikutnya agar tidak terlewat.',
      },
      {
        selector: 'main > section:nth-of-type(4)',
        title: 'Menu Cepat Ibu',
        desc: 'Pintasan cepat untuk melihat Grafik Pertumbuhan, mengukur tinggi lewat Web-CV Kamera, Kalkulator MPASI Hemat, dan WhatsApp LESTARI.',
      },
      {
        selector: 'nav[aria-label="Navigasi Ibu"]',
        title: 'Bar Navigasi Bawah Ibu (5 Menu Utama)',
        desc: 'Gunakan 5 tab di bar bawah ini kapan saja untuk berpindah cepat antara Beranda, Tumbuh, Web-CV, MPASI, dan Bantuan WhatsApp.',
      },
    ],
    summary:
      'Beranda sederhana dan ramah ponsel khusus Ibu Balita untuk melihat profil anak terhubung, berat & tinggi badan terakhir yang sudah divalidasi Bidan, jadwal Posyandu berikutnya, dan pintasan seluruh fitur Ibu.',
    steps: [
      'Periksa kartu profil anak di bagian atas untuk melihat berat badan terakhir, tinggi badan terakhir, dan status validasi Posyandu.',
      'Catat tanggal dan jam pada kartu "Jadwal Posyandu Berikutnya".',
      'Pilih menu cepat yang diinginkan (Grafik Pertumbuhan, Web-CV Pre-Screening, Kalkulator MPASI, atau WhatsApp LESTARI) atau gunakan 5 tab navigasi di bawah layar.',
    ],
    buttons: [
      {
        name: 'Ikon Kunci (Pojok Kanan Atas)',
        desc: 'Membuka modal Ganti Kata Sandi agar Ibu dapat mengubah sandi awal dari Administrator.',
      },
      {
        name: 'Ikon Keluar (Pojok Kanan Atas)',
        desc: 'Keluar dari akun Ibu dan kembali ke halaman Login.',
      },
      {
        name: 'Lihat Grafik Pertumbuhan',
        desc: 'Membuka halaman grafik berat/tinggi dan rincian hasil pemeriksaan tervalidasi (/ibu/pertumbuhan).',
      },
      {
        name: 'Web-CV Pre-Screening',
        desc: 'Membuka kamera & meteran virtual untuk estimasi awal tinggi anak dari rumah (/ibu/web-cv).',
      },
      {
        name: 'Kalkulator MPASI Hemat',
        desc: 'Membuka perencana menu MPASI bergizi sesuai anggaran harian & bahan lokal (/ibu/mpasi).',
      },
      {
        name: 'Hubungi WhatsApp LESTARI',
        desc: 'Membuka simulasi chat pribadi terverifikasi dengan Bot WhatsApp LESTARI (/ibu/whatsapp).',
      },
      {
        name: 'Navigasi Bawah (Beranda / Tumbuh / Web-CV / MPASI / Bantuan)',
        desc: 'Bilah navigasi cepat 5 menu utama Ibu yang selalu tersedia di bagian bawah layar.',
      },
    ],
    tips: 'Demi privasi, akun Ibu hanya dapat melihat data anak yang terhubung langsung dengan akunnya.',
  },
  {
    id: 'ibu-pertumbuhan',
    match: (path) => path === '/ibu/pertumbuhan',
    role: 'Ibu Balita',
    title: 'Pertumbuhan & Hasil Pemeriksaan Ibu',
    pathLabel: '/ibu/pertumbuhan',
    summary:
      'Menyajikan perkembangan anak dalam bahasa sehari-hari yang mudah dipahami, grafik berat/tinggi badan, status 3 indeks pemeriksaan terakhir, serta catatan resmi dari petugas Posyandu.',
    steps: [
      'Baca ringkasan pertumbuhan sederhana pada kotak hijau muda di bagian atas.',
      'Gunakan sakelar "Berat / Tinggi" untuk melihat grafik kenaikan berat badan atau tinggi badan anak.',
      'Baca 3 kategori hasil pemeriksaan terbaru (BB/U, TB/U, BB/TB) serta Catatan Petugas Posyandu.',
      'Klik "Unduh Laporan" untuk menyimpan ringkasan teks ke perangkat, atau "Hubungi Petugas" untuk bertanya via WhatsApp LESTARI.',
    ],
    buttons: [
      {
        name: 'Panah Kembali (Kiri Atas)',
        desc: 'Kembali ke Beranda Ibu (/ibu).',
      },
      {
        name: 'Tombol Berat / Tinggi (di Kartu Grafik)',
        desc: 'Mengganti grafik antara kurva Berat Badan (kg) dan kurva Tinggi Badan (cm).',
      },
      {
        name: 'Unduh Laporan',
        desc: 'Mengunduh ringkasan hasil pemeriksaan tervalidasi dan catatan Bidan dalam format file teks (.txt).',
      },
      {
        name: 'Hubungi Petugas',
        desc: 'Membuka halaman Bot WhatsApp LESTARI (/ibu/whatsapp) untuk konsultasi atau cek jadwal.',
      },
    ],
    tips: 'Hanya hasil yang sudah divalidasi oleh petugas Posyandu yang ditampilkan sebagai data resmi pada halaman ini.',
  },
  {
    id: 'ibu-webcv',
    match: (path) => path === '/ibu/web-cv',
    role: 'Ibu Balita',
    title: 'Web-CV Pre-Screening & Meteran Kamera',
    pathLabel: '/ibu/web-cv',
    tourSteps: [
      {
        selector: 'main > section:nth-of-type(2)',
        title: 'Bar Status Engine OpenCV & MediaPipe',
        desc: 'Pastikan indikator OpenCV.js Siap dan MediaPipe Pose Siap sudah berwarna hijau sebelum memulai pengukuran.',
      },
      {
        selector: 'main > section:nth-of-type(3)',
        title: 'Bar Pilihan 4 Mode Pengukuran',
        desc: 'Pilih Meteran Kamera (tarik pita A↔B), Otomatis A4, Benda Lain (Keramik/Penggaris), atau Tanpa Kertas (3D Pose cepat).',
      },
      {
        selector: 'main > section:nth-of-type(4)',
        title: 'Area Kamera Meteran & Pita Ukur Interaktif',
        desc: 'Aktifkan kamera untuk menampilkan pita penggaris vertikal, bekukan foto, lalu geser titik A (kepala) & B (tumit) untuk membaca tinggi badan.',
      },
      {
        selector: 'nav[aria-label="Navigasi Ibu"]',
        title: 'Bar Navigasi Bawah Ibu',
        desc: 'Gunakan menu bawah ini untuk kembali ke Beranda, cek Grafik Pertumbuhan, Kalkulator MPASI, atau Bot WhatsApp.',
      },
    ],
    summary:
      'Alat estimasi awal tinggi/panjang badan anak dari rumah langsung di browser menggunakan OpenCV.js, MediaPipe Pose, dan Meteran Kamera interaktif (foto diproses 100% lokal di HP/laptop tanpa diunggah ke server).',
    steps: [
      'Tunggu sampai indikator "OpenCV.js Siap" dan "MediaPipe Pose Siap" berwarna hijau.',
      'Pilih salah satu dari 4 Mode Pengukuran: Meteran Kamera (paling fleksibel, tarik pita A↔B), Otomatis A4 (OpenCV + Pose), Benda Lain (Keramik/Penggaris + Pose), atau Tanpa Kertas (3D Pose cepat).',
      'Pilih "Kamera Langsung" lalu klik "Aktifkan Kamera Meteran" (atau pilih "Unggah Foto" untuk memakai foto dari galeri).',
      'Klik "Bekukan Kamera & Ukur dengan Meteran" / "Ambil Foto & Estimasi Tinggi Badan". Jika diminta kalibrasi manual, ketuk 2 ujung benda pembanding (mis. kertas A4/keramik), lalu geser titik A (kepala) dan B (tumit) pada pita meteran.',
      'Setelah angka estimasi muncul, klik "Kirim ke Dashboard Petugas untuk Validasi" agar masuk ke antrean Bidan.',
    ],
    buttons: [
      {
        name: 'Meteran Kamera / Otomatis A4 / Benda Lain / Tanpa Kertas',
        desc: 'Memilih metode kalibrasi dan cara pengukuran (pita meteran geser A↔B, deteksi A4 otomatis OpenCV, 2 titik benda rumah tangga, atau estimasi 3D Pose tanpa kertas).',
      },
      {
        name: 'Chip Benda Pembanding (Kertas A4, Keramik 30/40/60 cm, Penggaris, Buku, Custom)',
        desc: 'Menentukan panjang nyata (cm) benda pembanding di sekitar anak untuk kalibrasi skala pixel-to-cm.',
      },
      {
        name: 'Kamera Langsung / Unggah Foto',
        desc: 'Memilih sumber gambar: kamera ponsel/webcam real-time dengan HUD penggaris, atau memilih file JPG/PNG dari perangkat.',
      },
      {
        name: 'Aktifkan Kamera Meteran / Ganti Kamera / Matikan',
        desc: 'Menyalakan kamera dengan tampilan pita penggaris virtual, beralih kamera depan/belakang, atau mematikan kamera.',
      },
      {
        name: 'Bekukan Kamera & Ukur dengan Meteran / Ambil Foto',
        desc: 'Menangkap frame saat ini dan menjalankan analisis OpenCV.js + MediaPipe Pose + pita meteran interaktif.',
      },
      {
        name: 'Titik Geser A & B pada Pita Meteran / Tombol Sesuaikan Pita',
        desc: 'Menarik ujung kepala (A) dan ujung tumit (B) langsung di atas foto dengan mouse atau jari untuk memperhalus pengukuran secara real-time.',
      },
      {
        name: 'Ambil Ulang',
        desc: 'Menghapus hasil tangkapan saat ini agar bisa memotret atau mengunggah foto baru.',
      },
      {
        name: 'Kirim ke Dashboard Petugas untuk Validasi',
        desc: 'Mengirimkan estimasi tinggi badan beserta label wajib Pre-Screening Mandiri ke halaman Status Gizi & Validasi Bidan (/petugas/validasi).',
      },
    ],
    tips: 'Hasil Web-CV adalah estimasi awal (Pre-Screening Mandiri) dan tidak menggantikan pengukuran resmi stadiometer di Posyandu.',
  },
  {
    id: 'ibu-mpasi',
    match: (path) => path === '/ibu/mpasi',
    role: 'Ibu Balita',
    title: 'Kalkulator MPASI Hemat Ibu',
    pathLabel: '/ibu/mpasi',
    summary:
      'Membantu Ibu menyusun 2–3 rekomendasi menu MPASI bergizi berbasis bahan pangan lokal Pasar Kartasura yang sesuai usia anak, anggaran harian, dan catatan alergi.',
    steps: [
      'Pilih kelompok Usia Anak (6–8 bulan, 9–11 bulan, atau 12–23 bulan) untuk menyesuaikan tekstur makanan.',
      'Masukkan Anggaran Harian dalam Rupiah (mis. 15000) dan isi Alergi/Preferensi bila ada (mis. "alergi telur").',
      'Klik chip Bahan Pangan Lokal yang tersedia di rumah/pasar (Telur, Ikan Lele, Tempe, Hati Ayam, Ikan Kembung, Sayuran Hijau).',
      'Lihat rekomendasi menu beserta rincian bahan dan total biayanya yang langsung menyesuaikan otomatis.',
    ],
    buttons: [
      {
        name: 'Dropdown Usia Anak',
        desc: 'Menyesuaikan rekomendasi tekstur MPASI (Bubur Saring, Tim Cincang Halus, atau Menu Keluarga Cincang Lembut).',
      },
      {
        name: 'Input Anggaran / Hari (Rp)',
        desc: 'Membatasi kombinasi rekomendasi menu agar total biayanya tetap masuk dalam anggaran harian keluarga.',
      },
      {
        name: 'Input Alergi / Preferensi',
        desc: 'Menyaring otomatis menu yang mengandung bahan pemicu alergi yang diketikkan.',
      },
      {
        name: 'Chip Bahan Pangan Lokal (Telur, Ikan Lele, dll.)',
        desc: 'Mengaktifkan atau menonaktifkan ketersediaan bahan; harga tiap bahan otomatis mengikuti pembaruan Administrator.',
      },
    ],
    tips: 'Harga referensi bahan pangan dapat diperbarui sewaktu-waktu oleh Administrator di menu Data Referensi MPASI.',
  },
  {
    id: 'ibu-whatsapp',
    match: (path) => path === '/ibu/whatsapp',
    role: 'Ibu Balita',
    title: 'Bot WhatsApp LESTARI Ibu',
    pathLabel: '/ibu/whatsapp',
    summary:
      'Simulasi percakapan pribadi terverifikasi antara Ibu dan Bot WhatsApp LESTARI untuk menerima hasil pemeriksaan tervalidasi, mengecek jadwal Posyandu, dan menghubungi Bidan.',
    steps: [
      'Baca riwayat pesan notifikasi hasil pemeriksaan yang dikirim otomatis setelah Bidan melakukan validasi.',
      'Klik salah satu tombol balasan cepat di bawah percakapan, atau ketik pertanyaan sendiri (mis. "jadwal", "hasil", "mpasi", atau "petugas").',
      'Bot akan langsung membalas menggunakan data terbaru anak dan jadwal Posyandu dari sistem.',
    ],
    buttons: [
      {
        name: 'Cek Hasil Pemeriksaan',
        desc: 'Mengirim permintaan otomatis ke Bot untuk menampilkan ringkasan berat, tinggi, dan status pemantauan terakhir anak.',
      },
      {
        name: 'Cek Jadwal',
        desc: 'Menanyakan tanggal, jam, dan lokasi layanan Posyandu Lestari berikutnya.',
      },
      {
        name: 'Kalkulator MPASI',
        desc: 'Langsung berpindah ke halaman Kalkulator MPASI Hemat (/ibu/mpasi).',
      },
      {
        name: 'Hubungi Petugas',
        desc: 'Meminta penerusan konsultasi kepada Bidan Rina Kusuma beserta nomor kontak resmi Posyandu.',
      },
      {
        name: 'Kotak Pesan & Tombol Kirim',
        desc: 'Mengetik dan mengirim pertanyaan bebas ke simulasi Bot WhatsApp LESTARI.',
      },
    ],
    tips: 'Semua pesan pemeriksaan anak yang divalidasi oleh Bidan di panel Petugas akan otomatis muncul di ruang chat pribadi ini.',
  },
  {
    id: 'admin-dashboard',
    match: (path) => path === '/admin',
    role: 'Administrator',
    title: 'Dashboard Administrator',
    pathLabel: '/admin',
    tourSteps: [
      {
        selector: 'aside nav, header button[aria-label="Buka menu navigasi"]',
        title: 'Bar Menu Sidebar Administrator',
        desc: 'Kelola Pengguna & Kartu KMS, Data Balita, Perangkat IoT & WhatsApp, Harga Referensi MPASI, Log Aktivitas, dan Pengaturan Sistem.',
      },
      {
        selector: 'header',
        title: 'Topbar & Tombol Undang Pengguna',
        desc: 'Klik "Undang Pengguna" untuk membuat akun Bidan, Kader, atau Ibu Balita baru lengkap dengan Kata Sandi Awal.',
      },
      {
        selector: 'main > section:nth-of-type(1)',
        title: 'Kartu Ringkasan Sistem',
        desc: 'Pantau total pengguna, total balita, petugas aktif, serta jumlah Kartu KMS Pintar NFC/QR yang aktif.',
      },
      {
        selector: 'table',
        title: 'Tabel Log Aktivitas Keamanan Terbaru',
        desc: 'Catat dan pantau seluruh aktivitas penting sistem seperti validasi Bidan, pembuatan akun, reset sandi, dan pembaruan harga MPASI.',
      },
    ],
    summary:
      'Ringkasan menyeluruh sistem LESTARI bagi Administrator: statistik pengguna, balita, petugas aktif, Kartu KMS aktif, status integrasi IoT & WhatsApp, undang pengguna cepat, serta log aktivitas keamanan terbaru.',
    steps: [
      'Pantau 4 kartu ringkasan sistem dan 2 kartu status integrasi (Perangkat IoT & WhatsApp Gateway).',
      'Klik "Undang Pengguna" di pojok kanan atas untuk membuat akun baru (Ibu/Bidan/Kader/Admin) beserta Kata Sandi Awal.',
      'Setelah akun terbuat, klik "Salin Pesan WA" untuk mengirimkan email & sandi awal kepada pengguna.',
      'Periksa tabel "Log Aktivitas Keamanan & Sistem Terbaru" untuk memantau audit validasi, aktivasi kartu KMS, dan pembaruan harga.',
    ],
    buttons: [
      {
        name: 'Undang Pengguna (Topbar Kanan)',
        desc: 'Membuka modal pembuatan akun baru lengkap dengan input/generator Kata Sandi Awal dan tautan anak (khusus Ibu Balita).',
      },
      {
        name: 'Salin Pesan WA (di Banner Kredensial)',
        desc: 'Menyalin format pesan berisi email & sandi awal ke clipboard agar siap dikirim via WhatsApp pribadi.',
      },
      {
        name: 'Buka Diagnostik Perangkat / Kelola Integrasi WhatsApp',
        desc: 'Pintasan menuju halaman Monitoring Perangkat IoT & WhatsApp (/admin/monitoring).',
      },
      {
        name: 'Lihat Semua Log',
        desc: 'Membuka halaman Log Aktivitas lengkap dengan fitur pencarian (/admin/log).',
      },
      {
        name: 'Ganti Sandi & Keluar (Bawah Sidebar)',
        desc: 'Mengubah sandi Administrator atau keluar (mengunci kembali portal Admin sehingga perlu 5x klik lagi saat masuk berikutnya).',
      },
    ],
    tips: 'Rute /admin/* terlindungi oleh guard akses 5x klik + login Admin sehingga tidak bisa dibuka sembarangan lewat URL.',
  },
  {
    id: 'admin-pengguna-kms',
    match: (path) => path === '/admin/pengguna-kms',
    role: 'Administrator',
    title: 'Manajemen Pengguna (RBAC) & Kartu KMS Pintar',
    pathLabel: '/admin/pengguna-kms',
    summary:
      'Pusat pengelolaan seluruh akun pengguna (pembuatan akun + kata sandi awal, reset sandi, aktif/nonaktif akun) sekaligus pengelolaan Kartu KMS Pintar NFC/QR balita.',
    steps: [
      'Pada bagian atas, pilih nama balita dari dropdown untuk melihat pratinjau visual Kartu KMS Pintar NFC/QR.',
      'Gunakan tombol "Hubungkan Kartu Baru", "Cetak Kartu KMS", atau "Nonaktifkan Kartu" untuk mengelola token fisik kartu.',
      'Pada tabel Daftar Pengguna Sistem (RBAC), klik "Tambah Pengguna" untuk mendaftarkan Ibu/Bidan/Kader beserta kata sandi awalnya.',
      'Klik "Reset Sandi" jika ada Ibu atau Bidan yang lupa kata sandi, lalu salin kredensial barunya via tombol "Salin Pesan WA".',
    ],
    buttons: [
      {
        name: 'Tambah Pengguna (Topbar)',
        desc: 'Membuka modal pembuatan akun baru lengkap dengan tombol "Buat Otomatis" kata sandi awal.',
      },
      {
        name: 'Dropdown Pilih Balita (Kartu KMS)',
        desc: 'Mengganti pratinjau visual Kartu KMS Pintar (Nama, ID Balita, Token NFC/QR, Status Aktif).',
      },
      {
        name: 'Hubungkan Kartu Baru',
        desc: 'Membuka modal untuk mengganti atau menghubungkan token unik NFC/QR baru ke balita terpilih.',
      },
      {
        name: 'Cetak Kartu KMS',
        desc: 'Membuka dialog cetak browser untuk mencetak kartu KMS balita.',
      },
      {
        name: 'Nonaktifkan Kartu / Aktifkan Kembali',
        desc: 'Menonaktifkan kartu KMS yang hilang/rusak (dengan modal konfirmasi) atau mengaktifkannya kembali.',
      },
      {
        name: 'Reset Sandi (di Tabel RBAC)',
        desc: 'Membuka modal pengaturan ulang kata sandi pengguna disertai tombol "Acak Ulang" dan kartu salin pesan WA.',
      },
      {
        name: 'Nonaktifkan / Aktifkan (di Tabel RBAC)',
        desc: 'Memblokir sementara atau mengaktifkan kembali hak login suatu akun.',
      },
    ],
    tips: 'Kartu KMS hanya menyimpan ID token unik — bukan data medis sensitif — sehingga tetap aman jika hilang atau dibawa kerabat.',
  },
  {
    id: 'admin-referensi',
    match: (path) => path === '/admin/referensi',
    role: 'Administrator',
    title: 'Data Referensi Harga MPASI Lokal',
    pathLabel: '/admin/referensi',
    summary:
      'Halaman pengelolaan harga bahan pangan lokal (Pasar Kartasura) yang menjadi acuan perhitungan biaya pada Kalkulator MPASI Hemat di Dashboard Ibu.',
    steps: [
      'Ubah angka pada kolom "Harga Referensi (Rp)" untuk bahan pangan yang mengalami perubahan harga pasar.',
      'Klik tombol "Simpan" pada baris bahan tersebut.',
      'Harga terbaru langsung tersinkron ke halaman Kalkulator MPASI Hemat milik Ibu Balita dan tercatat di Log Aktivitas.',
    ],
    buttons: [
      {
        name: 'Input Harga Referensi (Rp)',
        desc: 'Mengubah perkiraan harga satuan bahan lokal (kelipatan Rp 500).',
      },
      {
        name: 'Simpan (per baris bahan)',
        desc: 'Menyimpan harga baru dan langsung memperbarui kalkulasi menu pada Dashboard Ibu.',
      },
    ],
    tips: 'Perbarui harga secara berkala (misal sebulan sekali) agar estimasi anggaran MPASI Ibu selalu realistis.',
  },
  {
    id: 'admin-log-pengaturan',
    match: (path) => path === '/admin/log' || path === '/admin/pengaturan',
    role: 'Administrator',
    title: 'Log Aktivitas Keamanan & Pengaturan Sistem',
    pathLabel: '/admin/pengaturan',
    summary:
      'Menampilkan jejak audit keamanan seluruh tindakan penting di sistem (login, validasi, tambah/reset akun, aktivasi kartu KMS, update harga) serta pengaturan jadwal Posyandu dan status koneksi Supabase.',
    steps: [
      'Pada halaman Pengaturan Sistem (/admin/pengaturan), ubah Tanggal, Jam Layanan, atau Lokasi Posyandu lalu klik "Simpan Pengaturan".',
      'Periksa panel "Status Integrasi Supabase" untuk melihat apakah aplikasi sedang berjalan di Mode Simulasi Lokal atau sudah tersambung ke Supabase (.env).',
      'Gunakan kolom pencarian di tabel Riwayat Log Aktivitas untuk mencari jejak aktivitas berdasarkan nama pengguna atau jenis aksi.',
    ],
    buttons: [
      {
        name: 'Simpan Pengaturan',
        desc: 'Menyimpan perubahan jadwal Posyandu dan menyinkronkannya ke panel Petugas, Dashboard Ibu, dan Bot WhatsApp.',
      },
      {
        name: 'Kolom Cari Aktivitas / Pengguna',
        desc: 'Menyaring daftar log keamanan & audit secara real-time.',
      },
    ],
    tips: 'Untuk beralih dari Mode Simulasi ke database nyata, salin .env.example menjadi .env, isi kredensial Supabase, dan jalankan supabase/schema.sql.',
  },
];

export function getTutorialForPath(pathname) {
  return (
    PAGE_TUTORIALS.find((item) => item.match(pathname)) || PAGE_TUTORIALS[0]
  );
}

/**
 * Menghasilkan langkah tur berpanah untuk setiap halaman (menggunakan tourSteps khusus bila ada,
 * atau otomatis menyorot bar navigasi, header, dan bagian utama halaman).
 */
export function getTourStepsForTutorial(tutorial) {
  if (tutorial?.tourSteps && tutorial.tourSteps.length > 0) {
    return tutorial.tourSteps;
  }

  const isIbu = tutorial?.pathLabel?.startsWith('/ibu');
  const steps = [];

  if (!isIbu) {
    steps.push({
      selector: 'aside nav, header button[aria-label="Buka menu navigasi"]',
      title: 'Bar Menu Navigasi',
      desc: 'Gunakan bar menu ini untuk berpindah antar-halaman sesuai peran Anda.',
    });
  }

  steps.push({
    selector: 'header',
    title: `Bar Atas — ${tutorial?.title || 'Halaman'}`,
    desc: tutorial?.summary || 'Bagian judul halaman dan tombol aksi cepat utama.',
  });

  steps.push({
    selector: 'main > section:nth-of-type(1)',
    title: 'Bagian Utama Pertama',
    desc: tutorial?.steps?.[0] || 'Bagian kontrol utama atau ringkasan informasi pada halaman ini.',
  });

  steps.push({
    selector: 'main > section:nth-of-type(2), table',
    title: 'Area Data & Interaksi',
    desc:
      tutorial?.steps?.[1] ||
      'Lakukan aksi utama, tinjau grafik/tabel, atau simpan pembaruan pada bagian ini.',
  });

  if (isIbu) {
    steps.push({
      selector: 'nav[aria-label="Navigasi Ibu"]',
      title: 'Bar Navigasi Bawah Ibu',
      desc: 'Gunakan 5 tombol di bawah layar untuk berpindah cepat antara Beranda, Tumbuh, Web-CV, MPASI, dan Bantuan WhatsApp.',
    });
  }

  return steps;
}
