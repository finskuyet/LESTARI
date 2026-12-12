import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Baby,
  Bell,
  ClipboardPlus,
  Cpu,
  FileText,
  HeartPulse,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  ScanLine,
  TrendingUp,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import { useLestari } from '../context/LestariContext';
import { ASSETS } from '../data/mockData';
import { ChangePasswordModal } from '../components/ui/ChangePasswordModal';
import { LiveSyncBadge } from '../components/ui/LiveSyncBadge';
import { ThemeToggle } from '../components/ui/ThemeToggle';

export function PetugasLayout({ title, headerRight, headerLeft, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [changePassOpen, setChangePassOpen] = useState(false);
  const { currentUser, toddlers, logout, pendingValidationsCount } = useLestari();
  const navigate = useNavigate();

  const navItems = [
    { to: '/petugas', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/petugas/balita', label: 'Data Balita', icon: Baby },
    { to: '/petugas/pemeriksaan', label: 'Pemeriksaan & Scan KMS', icon: ClipboardPlus },
    { to: '/petugas/scan-kms', label: 'Scan Kartu KMS', icon: ScanLine },
    {
      to: toddlers[0] ? `/petugas/balita/${toddlers[0].id}` : '/petugas/balita',
      label: 'Riwayat Pertumbuhan',
      icon: TrendingUp,
    },
    {
      to: '/petugas/validasi',
      label: 'Status Gizi & Validasi',
      icon: HeartPulse,
      badge: pendingValidationsCount > 0 ? pendingValidationsCount : null,
    },
    { to: '/petugas/laporan', label: 'Laporan & Kehadiran', icon: FileText },
    { to: '/petugas/pengguna', label: 'Kelola Pengguna', icon: Users },
    { to: '/petugas/monitoring', label: 'IoT & WhatsApp', icon: Cpu },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderNavLinks = (onClickItem) =>
    navItems.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onClickItem}
          className={({ isActive }) =>
            `flex items-center justify-between gap-md px-md py-sm rounded font-label text-label-lg transition-colors duration-state-change ${
              isActive
                ? 'bg-primary-light text-on-primary-light'
                : 'text-text-secondary hover:bg-soft-mint hover:text-text-primary'
            }`
          }
        >
          <span className="flex items-center gap-md min-w-0">
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </span>
          {item.badge != null && (
            <span className="px-sm py-xs rounded-full bg-warning-container text-on-warning-container text-label-sm tabular-nums">
              {item.badge}
            </span>
          )}
        </NavLink>
      );
    });

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex">
      {/* Desktop Sidebar (250px) */}
      <aside className="hidden lg:flex flex-col w-[250px] shrink-0 min-h-screen bg-surface border-r border-border sticky top-0 h-screen">
        <Link to="/petugas" className="h-[72px] px-xl flex items-center gap-md border-b border-border shrink-0">
          <div className="w-9 h-9 rounded bg-primary-dark text-on-primary-dark flex items-center justify-center">
            <HeartPulse className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-headline text-title-lg text-text-primary leading-none">LESTARI</p>
            <p className="text-caption text-text-secondary">Panel Petugas</p>
          </div>
        </Link>

        <nav aria-label="Menu Petugas" className="flex-1 p-md flex flex-col gap-xs overflow-y-auto">
          {renderNavLinks()}
        </nav>

        <div className="p-md border-t border-border flex flex-col gap-xs">
          <button
            type="button"
            onClick={() => setChangePassOpen(true)}
            className="w-full flex items-center gap-md px-md py-sm rounded text-text-secondary hover:bg-soft-mint hover:text-text-primary font-label text-label-lg transition-colors duration-state-change"
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>Ganti Sandi</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-md px-md py-sm rounded text-on-danger-container hover:bg-danger-container font-label text-label-lg transition-colors duration-state-change"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar — Animasi Slide & Fade Smooth */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-50 lg:hidden flex transition-opacity duration-300 ease-out ${
          mobileMenuOpen
            ? 'opacity-100 pointer-events-auto bg-black/50'
            : 'opacity-0 pointer-events-none bg-black/0'
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMobileMenuOpen(false);
        }}
      >
        <aside
          className={`w-[268px] max-w-[85vw] bg-surface h-full flex flex-col border-r border-border shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-[72px] px-xl flex items-center justify-between border-b border-border shrink-0">
            <div className="flex items-center gap-md">
              <div className="w-9 h-9 rounded bg-primary-dark text-on-primary-dark flex items-center justify-center">
                <HeartPulse className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-headline text-title-lg text-text-primary leading-none">LESTARI</p>
                <p className="text-caption text-text-secondary">Panel Petugas</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Tutup menu"
              onClick={() => setMobileMenuOpen(false)}
              className="w-9 h-9 rounded hover:bg-soft-mint flex items-center justify-center text-text-secondary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav aria-label="Menu Petugas Mobile" className="flex-1 p-md flex flex-col gap-xs overflow-y-auto">
            {renderNavLinks(() => setMobileMenuOpen(false))}
          </nav>
          <div className="p-md border-t border-border flex flex-col gap-xs">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setChangePassOpen(true);
              }}
              className="w-full flex items-center gap-md px-md py-sm rounded text-text-secondary hover:bg-soft-mint hover:text-text-primary font-label text-label-lg"
            >
              <KeyRound className="w-4 h-4" />
              <span>Ganti Sandi</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-md px-md py-sm rounded text-on-danger-container hover:bg-danger-container font-label text-label-lg"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar (72px) */}
        <header className="sticky top-0 z-30 min-h-[64px] sm:h-[72px] bg-surface border-b border-border px-md sm:px-lg lg:px-3xl py-sm sm:py-0 flex items-center justify-between gap-sm sm:gap-lg">
          <div className="flex items-center gap-sm sm:gap-md min-w-0">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-border bg-surface text-text-primary hover:bg-soft-mint shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            {headerLeft}
            <h1 className="font-headline text-body-lg sm:text-headline-sm text-text-primary truncate font-semibold">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-xs sm:gap-md lg:gap-lg shrink-0">
            <div className="sm:hidden">
              <ThemeToggle variant="compact" />
            </div>
            <div className="hidden sm:flex">
              <ThemeToggle variant="segmented" />
            </div>
            <div className="hidden xl:flex">
              <LiveSyncBadge />
            </div>
            {headerRight ? (
              headerRight
            ) : (
              <>
                <Link
                  to="/petugas/monitoring"
                  className="hidden md:flex items-center gap-xs px-md py-xs rounded-full bg-success-container text-on-success-container hover:opacity-90"
                  title="Status perangkat IoT dalam mode simulasi"
                >
                  <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="font-label text-label-sm">IoT Simulasi Siap</span>
                </Link>

                <Link
                  to="/petugas/laporan"
                  aria-label="Notifikasi"
                  className="relative inline-flex items-center justify-center w-[40px] h-[40px] rounded bg-surface border border-border text-text-primary hover:bg-soft-mint"
                >
                  <Bell className="w-4 h-4" aria-hidden="true" />
                  {pendingValidationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-warning text-on-warning text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {pendingValidationsCount}
                    </span>
                  )}
                </Link>

                <div className="hidden sm:flex items-center gap-sm pl-md border-l border-border">
                  <img
                    src={currentUser?.avatar || ASSETS.bidanAvatar}
                    alt={currentUser?.name || 'Bidan Rina Kusuma'}
                    className="w-9 h-9 rounded-full object-cover border border-border"
                  />
                  <div className="hidden md:flex flex-col">
                    <span className="font-label text-label-sm text-text-primary">
                      {currentUser?.name || 'Bidan Rina Kusuma'}
                    </span>
                    <span className="text-caption text-text-secondary">
                      {currentUser?.posyandu || 'Posyandu Lestari'}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-md sm:p-lg lg:p-3xl pb-[96px] flex flex-col gap-xl lg:gap-2xl">
          {children}
        </main>
      </div>

      <ChangePasswordModal open={changePassOpen} onClose={() => setChangePassOpen(false)} />
    </div>
  );
}

