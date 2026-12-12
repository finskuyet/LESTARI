import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Cpu,
  CreditCard,
  FileWarning,
  HeartPulse,
  LayoutDashboard,
  LogIn,
  MapPin,
  Menu,
  MessageCircle,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/mockData';
import { useLestari } from '../context/LestariContext';
import { ThemeToggle } from '../components/ui/ThemeToggle';

export function LandingPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [logoTapCount, setLogoTapCount] = useState(0);
  const tapResetRef = useRef(null);
  const { unlockAdminAccess } = useLestari();
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (tapResetRef.current) clearTimeout(tapResetRef.current);
    };
  }, []);

  const handleNavbarLogoClick = (e) => {
    if (tapResetRef.current) clearTimeout(tapResetRef.current);
    const next = logoTapCount + 1;
    if (next >= 5) {
      e.preventDefault();
      setLogoTapCount(0);
      unlockAdminAccess();
      navigate('/login?openAdminModal=1');
      return;
    }
    setLogoTapCount(next);
    tapResetRef.current = setTimeout(() => setLogoTapCount(0), 3000);
  };

  const features = [
    {
      icon: Cpu,
      iconBg: 'bg-primary-light text-on-primary-light',
      title: 'Smart Stadiometer & Scale',
      desc: 'Perangkat IoT berbasis ESP32, Load Cell HX711, dan sensor tinggi non-kontak mengirim berat dan tinggi badan otomatis ke sistem.',
    },
    {
      icon: CreditCard,
      iconBg: 'bg-primary-light text-on-primary-light',
      title: 'Smart KMS NFC/QR',
      desc: 'Kartu identitas balita dengan token unik aman. Cukup tempel NFC atau pindai QR untuk membuka profil balita dalam hitungan detik.',
    },
    {
      icon: LayoutDashboard,
      iconBg: 'bg-primary-light text-on-primary-light',
      title: 'Dashboard Posyandu',
      desc: 'Pusat kendali bidan dan kader untuk memantau kehadiran, validasi data Z-score Permenkes RI No. 2/2020, dan grafik pertumbuhan.',
    },
    {
      icon: Camera,
      iconBg: 'bg-info-container text-on-info-container',
      title: 'Web-CV Pre-Screening',
      desc: 'Estimasi awal tinggi badan anak dari rumah menggunakan kamera ponsel berbasis Computer Vision sebelum validasi resmi di Posyandu.',
    },
    {
      icon: MessageCircle,
      iconBg: 'bg-success-container text-on-success-container',
      title: 'WhatsApp Bot Real-Time',
      desc: 'Pengiriman hasil pemeriksaan tervalidasi ke WhatsApp pribadi orang tua, lengkap dengan pengingat jadwal dan menu tanya jawab.',
    },
    {
      icon: Utensils,
      iconBg: 'bg-warning-container text-on-warning-container',
      title: 'Kalkulator MPASI Hemat',
      desc: 'Rekomendasi ide menu MPASI bergizi sesuai anggaran keluarga dan bahan pangan lokal sekitar Kartasura seperti telur, lele, dan tempe.',
    },
  ];

  const posyanduSteps = [
    { step: '1. Kartu KMS', label: 'Tap NFC / Scan QR' },
    { step: '2. Perangkat IoT', label: 'Timbang & Ukur' },
    { step: '3. Kirim Data', label: 'ESP32 ke Cloud' },
    { step: '4. Hitung Z-Score', label: 'Permenkes 2/2020' },
    { step: '5. Validasi', label: 'Cek Bidan / Kader' },
    { step: '6. Dashboard', label: 'Update Grafik Ibu' },
    { step: '7. WhatsApp', label: 'Notifikasi Pribadi' },
  ];

  const webCvSteps = [
    { step: '1. Orang Tua', label: 'Buka Web-CV' },
    { step: '2. Kamera Ponsel', label: 'Deteksi Titik Tubuh' },
    { step: '3. Estimasi Awal', label: 'Perkiraan Tinggi' },
    { step: '4. Validasi Petugas', label: 'Verifikasi Posyandu' },
    { step: '5. Database', label: 'Riwayat Pertumbuhan' },
  ];

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-md sm:px-lg md:px-3xl h-[68px] sm:h-[72px] flex items-center justify-between gap-sm sm:gap-lg">
          <a
            href="#beranda"
            onClick={handleNavbarLogoClick}
            className="flex items-center gap-sm sm:gap-md select-none min-w-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded bg-primary-dark text-on-primary-dark flex items-center justify-center shrink-0">
              <HeartPulse className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-body-lg sm:text-title-lg text-text-primary leading-none font-bold">
                LESTARI
              </span>
              <span className="text-[11px] sm:text-caption text-text-secondary truncate">
                Posyandu Ngadijayan
              </span>
            </div>
          </a>

          <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-2xl">
            <a href="#beranda" className="font-label text-label-lg text-primary-dark">
              Beranda
            </a>
            <a
              href="#tentang"
              className="font-label text-label-lg text-text-secondary hover:text-primary-dark transition-colors duration-state-change"
            >
              Tentang LESTARI
            </a>
            <a
              href="#fitur"
              className="font-label text-label-lg text-text-secondary hover:text-primary-dark transition-colors duration-state-change"
            >
              Fitur
            </a>
            <a
              href="#cara-kerja"
              className="font-label text-label-lg text-text-secondary hover:text-primary-dark transition-colors duration-state-change"
            >
              Cara Kerja
            </a>
            <a
              href="#kontak"
              className="font-label text-label-lg text-text-secondary hover:text-primary-dark transition-colors duration-state-change"
            >
              Kontak
            </a>
          </nav>

          <div className="flex items-center gap-xs sm:gap-sm shrink-0">
            <div className="sm:hidden">
              <ThemeToggle variant="compact" />
            </div>
            <div className="hidden sm:flex">
              <ThemeToggle variant="segmented" />
            </div>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-xs sm:gap-sm h-[40px] md:h-[44px] px-sm sm:px-md md:px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm sm:text-label-lg hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Masuk</span>
              <span className="hidden sm:inline">Masuk Dashboard</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle menu navigasi"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-border text-text-primary hover:bg-soft-mint"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Nav Dropdown — Animasi Expand Smooth */}
        <div
          aria-hidden={!mobileNavOpen}
          className={`lg:hidden grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileNavOpen
              ? 'grid-rows-[1fr] opacity-100 border-t border-border'
              : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}
        >
          <div className="overflow-hidden">
            <nav className="bg-surface px-lg py-md flex flex-col gap-sm">
              {[
                { href: '#beranda', label: 'Beranda' },
                { href: '#tentang', label: 'Tentang LESTARI' },
                { href: '#fitur', label: 'Fitur' },
                { href: '#cara-kerja', label: 'Cara Kerja' },
                { href: '#kontak', label: 'Kontak' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="py-sm px-md rounded font-label text-label-lg text-text-primary hover:bg-soft-mint transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section id="beranda" className="bg-soft-mint border-b border-border py-4xl md:py-5xl">
          <div className="max-w-7xl mx-auto px-lg md:px-3xl grid grid-cols-1 lg:grid-cols-12 gap-3xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-xl">
              <div className="inline-flex items-center gap-sm self-start px-md py-xs rounded-full bg-primary-light text-on-primary-light">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm">
                  Posyandu Lestari · Desa Ngadijayan, Kartasura
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text-primary text-balance">
                Pantau Tumbuh Kembang Anak Lebih Mudah Bersama LESTARI
              </h1>

              <p className="text-body-lg text-text-secondary text-pretty max-w-prose">
                Solusi digital terintegrasi untuk membantu Posyandu dan orang tua memantau pertumbuhan balita secara praktis, cepat, dan terhubung melalui perangkat IoT, Kartu KMS Pintar, serta WhatsApp.
              </p>

              <div className="flex flex-wrap items-center gap-lg pt-sm">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-sm h-[44px] px-2xl rounded bg-primary-dark text-on-primary-dark font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
                >
                  <span>Masuk Dashboard</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href="#tentang"
                  className="inline-flex items-center justify-center gap-sm h-[44px] px-2xl rounded bg-surface text-primary-dark border border-border font-label text-label-lg hover:bg-primary-light transition-colors duration-state-change"
                >
                  <span>Pelajari LESTARI</span>
                </a>
              </div>

              <div className="grid grid-cols-3 gap-lg pt-lg border-t border-border">
                <div>
                  <p className="font-headline text-headline-sm text-text-primary tabular-nums">142</p>
                  <p className="text-caption text-text-secondary">Balita Terpantau</p>
                </div>
                <div>
                  <p className="font-headline text-headline-sm text-text-primary tabular-nums">NFC/QR</p>
                  <p className="text-caption text-text-secondary">Kartu KMS Pintar</p>
                </div>
                <div>
                  <p className="font-headline text-headline-sm text-text-primary tabular-nums">IoT Sync</p>
                  <p className="text-caption text-text-secondary">Timbangan &amp; Tinggi</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-surface border border-border rounded-xl p-md shadow-sm">
                <img
                  src={ASSETS.heroIllustration}
                  alt="Ilustrasi ibu dan balita menggunakan timbangan pintar IoT dan Kartu KMS Pintar LESTARI"
                  className="w-full h-auto rounded-lg object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Tentang LESTARI */}
        <section id="tentang" className="py-4xl md:py-5xl bg-surface border-b border-border">
          <div className="max-w-7xl mx-auto px-lg md:px-3xl grid grid-cols-1 lg:grid-cols-12 gap-3xl items-start">
            <div className="lg:col-span-5 flex flex-col gap-md">
              <h2 className="font-headline text-headline-lg text-text-primary text-balance">
                Mengatasi Kendala Pencatatan Manual di Posyandu
              </h2>
              <p className="text-body-lg text-text-secondary text-pretty">
                Pencatatan buku KMS konvensional sering menghadapi risiko salah tulis, buku tertinggal, serta lambatnya penyampaian hasil pemeriksaan kepada orang tua.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-xl">
              <article className="bg-background border border-border rounded-card p-xl flex flex-col gap-sm">
                <div className="w-10 h-10 rounded bg-danger-container text-on-danger-container flex items-center justify-center">
                  <FileWarning className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-text-primary">Tantangan Sebelumnya</h3>
                <p className="text-body-md text-text-secondary">
                  Rekapitulasi antropometri memakan waktu lama, rawan kesalahan hitung Z-score manual, dan data tidak langsung terhubung ke ibu di rumah.
                </p>
              </article>

              <article className="bg-soft-mint border border-border rounded-card p-xl flex flex-col gap-sm">
                <div className="w-10 h-10 rounded bg-success-container text-on-success-container flex items-center justify-center">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-text-primary">Solusi Terintegrasi</h3>
                <p className="text-body-md text-text-secondary">
                  Identifikasi balita lewat NFC/QR, pengukuran otomatis IoT, validasi oleh bidan/kader, serta notifikasi hasil langsung ke WhatsApp ibu.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 6 Fitur Unggulan */}
        <section id="fitur" className="py-4xl md:py-5xl bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-lg md:px-3xl flex flex-col gap-3xl">
            <div className="max-w-2xl flex flex-col gap-sm">
              <h2 className="font-headline text-headline-lg text-text-primary">
                Enam Fitur Unggulan LESTARI
              </h2>
              <p className="text-body-lg text-text-secondary">
                Dirancang khusus untuk alur kerja Posyandu Lestari yang cepat, akurat, dan mudah dipahami seluruh keluarga.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2xl items-stretch">
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <article
                    key={feat.title}
                    className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-md h-full"
                  >
                    <div className={`w-11 h-11 rounded ${feat.iconBg} flex items-center justify-center`}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-title text-title-lg text-text-primary">{feat.title}</h3>
                    <p className="text-body-md text-text-secondary">{feat.desc}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Cara Kerja Sistem */}
        <section id="cara-kerja" className="py-4xl md:py-5xl bg-surface border-b border-border">
          <div className="max-w-7xl mx-auto px-lg md:px-3xl flex flex-col gap-3xl">
            <div className="max-w-2xl flex flex-col gap-sm">
              <h2 className="font-headline text-headline-lg text-text-primary">
                Alur Kerja Sistem Terpadu
              </h2>
              <p className="text-body-lg text-text-secondary">
                Setiap pengukuran melalui proses validasi tenaga kesehatan sebelum tersimpan final dan dikirim ke orang tua.
              </p>
            </div>

            {/* Alur Utama Posyandu */}
            <div className="bg-soft-mint border border-border rounded-card p-2xl flex flex-col gap-lg">
              <div className="flex items-center gap-sm">
                <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                  Alur Utama di Posyandu
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-md">
                {posyanduSteps.map((item) => (
                  <div
                    key={item.step}
                    className="bg-surface border border-border rounded p-md flex flex-col gap-xs"
                  >
                    <span className="text-caption font-semibold text-primary-dark">{item.step}</span>
                    <span className="text-body-md text-text-primary font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alur Alternatif Web-CV */}
            <div className="bg-background border border-border rounded-card p-2xl flex flex-col gap-lg">
              <div className="flex items-center gap-sm">
                <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
                  Alur Alternatif Pemantauan di Rumah
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-md">
                {webCvSteps.map((item) => (
                  <div
                    key={item.step}
                    className="bg-surface border border-border rounded p-md flex flex-col gap-xs"
                  >
                    <span className="text-caption font-semibold text-on-info-container">{item.step}</span>
                    <span className="text-body-md text-text-primary font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="kontak" className="bg-primary-dark text-on-primary-dark py-3xl">
        <div className="max-w-7xl mx-auto px-lg md:px-3xl grid grid-cols-1 md:grid-cols-3 gap-2xl">
          <div className="flex flex-col gap-sm">
            <div className="flex items-center gap-sm">
              <HeartPulse className="w-5 h-5" aria-hidden="true" />
              <span className="font-headline text-title-lg">LESTARI</span>
            </div>
            <p className="text-body-md opacity-90">
              Sistem Pintar Layanan Elektronik Pemantauan Stunting Terintegrasi untuk Posyandu dan keluarga Indonesia.
            </p>
          </div>

          <div className="flex flex-col gap-xs">
            <h3 className="font-label text-label-lg">Lokasi Implementasi</h3>
            <p className="text-body-md opacity-90">Posyandu Lestari</p>
            <p className="text-body-md opacity-90">Desa Ngadijayan, Kecamatan Kartasura</p>
          </div>

          <div className="flex flex-col gap-xs">
            <h3 className="font-label text-label-lg">Kontak &amp; Layanan</h3>
            <p className="text-body-md opacity-90">WhatsApp Layanan: +62 812-0000-1122</p>
            <p className="text-body-md opacity-90">Email: posyandu.ngadijayan@lestari.id</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-lg md:px-3xl mt-2xl pt-xl border-t border-primary flex flex-col sm:flex-row justify-between items-center gap-sm">
          <p className="text-caption opacity-80">
            © 2026 LESTARI — Posyandu Lestari Desa Ngadijayan. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </div>
  );
}

