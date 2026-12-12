import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  HeartPulse,
  Loader2,
  Lock,
  Shield,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useLestari } from '../context/LestariContext';
import { ASSETS } from '../data/mockData';
import { Modal } from '../components/ui/Modal';
import { ThemeToggle } from '../components/ui/ThemeToggle';

// Hanya peran publik (Bidan/Kader & Ibu Balita) yang tampil di form login utama
const PUBLIC_ROLE_CONFIG = {
  petugas: {
    label: 'Bidan / Kader',
    hint: 'Masuk sebagai Bidan atau Kader Posyandu Lestari Ngadijayan.',
    placeholder: 'bidan.rina@lestari.id',
    demoEmail: 'bidan.rina@lestari.id',
    target: '/petugas',
  },
  ibu: {
    label: 'Ibu Balita',
    hint: 'Masuk sebagai Orang Tua/Wali menggunakan akun yang diundang Posyandu.',
    placeholder: 'siti.rahma@lestari.id',
    demoEmail: 'siti.rahma@lestari.id',
    target: '/ibu',
  },
};

const REQUIRED_TAPS = 5;

export function LoginPage() {
  const { login, isSupabaseConfigured, unlockAdminAccess, lockAdminAccess } = useLestari();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // State form login utama (Bidan/Kader & Ibu Balita) — kosong dari awal demi keamanan
  const [activeRole, setActiveRole] = useState('petugas');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  // State 5x klik rahasia pada Logo LESTARI untuk membuka Modal Login Administrator (tanpa petunjuk teks)
  const [tapCount, setTapCount] = useState(0);
  const tapTimerRef = useRef(null);

  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  // Jika datang dari 5x klik logo di Landing Page, buka modal Admin lalu bersihkan query param
  useEffect(() => {
    if (searchParams.get('openAdminModal') === '1') {
      setAdminModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    };
  }, []);

  const handleSecretLogoTap = () => {
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);

    const nextCount = tapCount + 1;
    if (nextCount >= REQUIRED_TAPS) {
      setTapCount(0);
      unlockAdminAccess();
      setAdminError('');
      setAdminModalOpen(true);
      return;
    }

    setTapCount(nextCount);
    tapTimerRef.current = setTimeout(() => {
      setTapCount(0);
    }, 3000);
  };

  const handleCloseAdminModal = () => {
    setAdminModalOpen(false);
    setAdminEmail('');
    setAdminPassword('');
    setShowAdminPass(false);
    setAdminError('');
    lockAdminAccess();
  };

  const handleSelectRole = (roleKey) => {
    setActiveRole(roleKey);
    setErrorMsg('');
  };

  const handleSubmitPublicLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Email/username dan kata sandi wajib diisi.');
      return;
    }

    // Akun Administrator tidak dapat masuk dari form login umum
    if (email.trim().toLowerCase() === 'admin@lestari.id') {
      setErrorMsg('Akun ini tidak dapat masuk melalui portal umum.');
      return;
    }

    setLoading(true);
    try {
      const result = await login({ email, password, roleTab: activeRole });
      if (!result.ok) {
        setErrorMsg(result.error || 'Gagal masuk. Periksa kembali kredensial Anda.');
        return;
      }
      const group = result.user?.roleGroup || activeRole;
      if (group === 'admin') {
        setErrorMsg('Akun Administrator tidak dapat masuk melalui portal umum.');
        return;
      }
      navigate(PUBLIC_ROLE_CONFIG[group]?.target || '/petugas');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError('');
    if (!adminEmail.trim() || !adminPassword.trim()) {
      setAdminError('Email dan kata sandi Administrator wajib diisi.');
      return;
    }

    setAdminLoading(true);
    try {
      unlockAdminAccess();
      const result = await login({
        email: adminEmail,
        password: adminPassword,
        roleTab: 'admin',
      });
      if (!result.ok || result.user?.roleGroup !== 'admin') {
        setAdminError(result.error || 'Kredensial Administrator tidak valid.');
        return;
      }
      setAdminModalOpen(false);
      navigate('/admin');
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex flex-col justify-center p-md sm:p-lg md:p-3xl pb-[84px] md:pb-3xl">
      <main className="max-w-5xl w-full mx-auto bg-surface border border-border rounded-xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Illustration Panel */}
        <section className="lg:col-span-5 bg-soft-mint p-lg sm:p-2xl md:p-3xl flex flex-col justify-between gap-lg sm:gap-2xl border-b lg:border-b-0 lg:border-r border-border">
          {/* Pemicu 5x klik/ketuk untuk membuka Modal Login Administrator */}
          <div className="flex items-center justify-between gap-sm">
            <div
              onClick={handleSecretLogoTap}
              className="flex items-center gap-md select-none self-start"
              role="presentation"
            >
              <div className="w-10 h-10 rounded bg-primary-dark text-on-primary-dark flex items-center justify-center shrink-0">
                <HeartPulse className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-headline text-title-lg text-text-primary leading-none">LESTARI</p>
                <p className="text-caption text-text-secondary">Desa Ngadijayan, Kartasura</p>
              </div>
            </div>
            <div className="sm:hidden">
              <ThemeToggle variant="compact" />
            </div>
          </div>

          <div className="rounded-lg overflow-hidden border border-border bg-surface">
            <img
              src={ASSETS.loginIllustration}
              alt="Ilustrasi kesehatan ibu dan balita LESTARI"
              className="w-full h-[150px] sm:h-[220px] lg:h-auto object-cover"
            />
          </div>

          <div className="hidden sm:flex flex-col gap-xs">
            <h2 className="font-headline text-headline-sm text-text-primary">
              Satu Portal Terpadu Posyandu
            </h2>
            <p className="text-body-md text-text-secondary">
              Sistem otomatis mengarahkan Anda ke dashboard Bidan/Kader atau Ibu Balita sesuai hak akses akun terdaftar.
            </p>
          </div>
        </section>

        {/* Right Login Form (Hanya Bidan/Kader & Ibu Balita) */}
        <section className="lg:col-span-7 p-lg sm:p-2xl md:p-4xl flex flex-col justify-center gap-xl sm:gap-2xl">
          <div className="flex flex-col gap-xs">
            <div className="flex flex-wrap items-center justify-between gap-sm mb-sm">
              <Link
                to="/"
                className="inline-flex items-center gap-xs text-label-sm text-primary-dark hover:underline"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </Link>
              <div className="hidden sm:flex">
                <ThemeToggle variant="segmented" />
              </div>
            </div>
            <h1 className="font-headline text-headline-lg text-text-primary">Masuk ke LESTARI</h1>
            <p className="text-body-md text-text-secondary">
              Pilih peran akses Anda lalu masukkan email atau username terdaftar.
            </p>
          </div>

          {/* Role Selector — Hanya 2 Tab Publik */}
          <div className="flex flex-col gap-sm">
            <div
              role="tablist"
              aria-label="Pilih Peran Pengguna"
              className="flex p-xs rounded-md bg-background border border-border gap-xs"
            >
              {Object.entries(PUBLIC_ROLE_CONFIG).map(([key, cfg]) => {
                const isSelected = activeRole === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectRole(key)}
                    className={`flex-1 py-sm px-md rounded font-label text-label-sm transition-colors duration-state-change ${
                      isSelected
                        ? 'bg-primary-dark text-on-primary-dark'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <span>{cfg.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-caption text-text-secondary">{PUBLIC_ROLE_CONFIG[activeRole].hint}</p>
          </div>

          {errorMsg && (
            <div className="bg-danger-container border border-danger rounded p-md flex items-center gap-sm text-on-danger-container text-body-md">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmitPublicLogin} className="flex flex-col gap-lg">
            {/* Email / Username */}
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-lg text-text-primary">Email atau Username</span>
              <div className="relative flex items-center">
                <span className="absolute left-md text-text-secondary pointer-events-none" aria-hidden="true">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={PUBLIC_ROLE_CONFIG[activeRole].placeholder}
                  required
                  className="w-full h-[44px] pl-3xl pr-lg rounded bg-surface border border-border text-body-md text-text-primary placeholder:text-disabled focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
                />
              </div>
            </label>

            {/* Password */}
            <div className="flex flex-col gap-xs">
              <label htmlFor="login-password" className="font-label text-label-lg text-text-primary">
                Kata Sandi
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-md text-text-secondary pointer-events-none" aria-hidden="true">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  required
                  className="w-full h-[44px] pl-3xl pr-4xl rounded bg-surface border border-border text-body-md text-text-primary placeholder:text-disabled focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Tampilkan atau sembunyikan kata sandi"
                  className="absolute right-sm p-sm text-text-secondary hover:text-text-primary"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-md">
              <label className="inline-flex items-center gap-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-border text-primary-dark focus:ring-primary"
                />
                <span className="text-body-md text-text-primary">Ingat saya</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                className="font-label text-label-lg text-primary-dark hover:underline"
              >
                Lupa kata sandi?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-sm h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-lg hover:opacity-90 disabled:opacity-60 transition-opacity duration-state-change"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <span>Masuk</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Bantuan Login */}
          <div className="bg-soft-mint border border-border rounded p-lg flex items-start gap-md">
            <ShieldCheck className="w-5 h-5 text-primary-dark shrink-0 mt-xs" aria-hidden="true" />
            <div className="flex flex-col gap-xs">
              <p className="font-label text-label-lg text-text-primary">Akses Akun Terbatas &amp; Aman</p>
              <p className="text-body-md text-text-secondary">
                Pendaftaran akun ibu dan petugas dilakukan langsung oleh Administrator atau Kader Posyandu Lestari untuk menjaga kerahasiaan data balita.
                {!isSupabaseConfigured && (
                  <span className="block text-caption text-primary-dark font-medium mt-xs">
                    Status Autentikasi: Mode Simulasi Lokal aktif.
                  </span>
                )}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Modal Login Khusus Administrator (Hanya terbuka setelah 5x klik Logo LESTARI) */}
      <Modal
        open={adminModalOpen}
        onClose={handleCloseAdminModal}
        title="Portal Khusus Administrator"
        description="Akses terbatas untuk pengelolaan pengguna RBAC, Kartu KMS Pintar, dan perangkat IoT."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmitAdminLogin} className="flex flex-col gap-lg">
          {adminError && (
            <div className="bg-danger-container border border-danger rounded p-md flex items-center gap-sm text-on-danger-container text-caption">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{adminError}</span>
            </div>
          )}

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Email Administrator</span>
            <div className="relative flex items-center">
              <span className="absolute left-md text-text-secondary pointer-events-none">
                <Shield className="w-4 h-4" />
              </span>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="Masukkan email administrator"
                autoComplete="off"
                required
                className="w-full h-[44px] pl-3xl pr-md rounded bg-surface border border-border text-body-md focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
              />
            </div>
          </label>

          <div className="flex flex-col gap-xs">
            <label htmlFor="admin-password" className="font-label text-label-sm text-text-primary">
              Kata Sandi Administrator
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-md text-text-secondary pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="admin-password"
                type={showAdminPass ? 'text' : 'password'}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Masukkan kata sandi administrator"
                autoComplete="new-password"
                required
                className="w-full h-[44px] pl-3xl pr-4xl rounded bg-surface border border-border text-body-md focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowAdminPass((prev) => !prev)}
                aria-label="Tampilkan atau sembunyikan kata sandi administrator"
                className="absolute right-sm p-sm text-text-secondary hover:text-text-primary"
              >
                {showAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-sm pt-sm border-t border-border">
            <button
              type="button"
              onClick={handleCloseAdminModal}
              className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={adminLoading}
              className="inline-flex items-center justify-center gap-xs h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90 disabled:opacity-60"
            >
              {adminLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <span>Masuk Administrator</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Lupa Kata Sandi */}
      <Modal
        open={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Bantuan Reset Kata Sandi"
        description="Demi keamanan data anak, reset kata sandi diproses oleh Administrator Posyandu Lestari."
        maxWidth="max-w-md"
        footer={
          <button
            type="button"
            onClick={() => setForgotModalOpen(false)}
            className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-lg"
          >
            Mengerti
          </button>
        }
      >
        <p className="text-body-md text-text-secondary">
          Silakan hubungi Kader atau Administrator Posyandu Lestari Desa Ngadijayan melalui WhatsApp layanan resmi{' '}
          <span className="font-semibold text-text-primary">+62 812-0000-1122</span> untuk menerbitkan ulang kata sandi akun Anda.
        </p>
      </Modal>
    </div>
  );
}
