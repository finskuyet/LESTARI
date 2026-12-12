import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Baby,
  BookOpen,
  Cpu,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useLestari } from '../context/LestariContext';
import { ChangePasswordModal } from '../components/ui/ChangePasswordModal';
import { LiveSyncBadge } from '../components/ui/LiveSyncBadge';
import { ThemeToggle } from '../components/ui/ThemeToggle';

export function AdminLayout({ title, headerRight, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [changePassOpen, setChangePassOpen] = useState(false);
  const { logout } = useLestari();
  const navigate = useNavigate();

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/pengguna-kms', label: 'Pengguna & Kartu KMS', icon: Users },
    { to: '/admin/balita', label: 'Data Balita', icon: Baby },
    { to: '/admin/monitoring', label: 'Perangkat & WhatsApp', icon: Cpu },
    { to: '/admin/referensi', label: 'Data Referensi MPASI', icon: BookOpen },
    { to: '/admin/log', label: 'Log Aktivitas', icon: Activity },
    { to: '/admin/pengaturan', label: 'Pengaturan Sistem', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderLinks = (onClickItem) =>
    navItems.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onClickItem}
          className={({ isActive }) =>
            `flex items-center gap-md px-md py-sm rounded font-label text-label-lg transition-colors duration-state-change ${
              isActive
                ? 'bg-primary-light text-on-primary-light'
                : 'text-text-secondary hover:bg-soft-mint hover:text-text-primary'
            }`
          }
        >
          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{item.label}</span>
        </NavLink>
      );
    });

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex">
      {/* Sidebar Admin (250px) */}
      <aside className="hidden lg:flex flex-col w-[250px] shrink-0 min-h-screen bg-surface border-r border-border sticky top-0 h-screen">
        <Link to="/admin" className="h-[72px] px-xl flex items-center gap-md border-b border-border shrink-0">
          <div className="w-9 h-9 rounded bg-primary-dark text-on-primary-dark flex items-center justify-center">
            <Shield className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-headline text-title-lg text-text-primary leading-none">LESTARI</p>
            <p className="text-caption text-text-secondary">Panel Administrator</p>
          </div>
        </Link>

        <nav aria-label="Menu Administrator" className="flex-1 p-md flex flex-col gap-xs overflow-y-auto">
          {renderLinks()}
        </nav>

        <div className="p-md border-t border-border flex flex-col gap-xs">
          <button
            type="button"
            onClick={() => setChangePassOpen(true)}
            className="w-full flex items-center gap-md px-md py-sm rounded text-text-secondary hover:bg-soft-mint hover:text-text-primary font-label text-label-lg"
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>Ganti Sandi</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-md px-md py-sm rounded text-on-danger-container hover:bg-danger-container font-label text-label-lg"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer — Animasi Slide & Fade Smooth */}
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
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <p className="font-headline text-title-lg text-text-primary leading-none">LESTARI</p>
                <p className="text-caption text-text-secondary">Panel Administrator</p>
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
          <nav className="flex-1 p-md flex flex-col gap-xs overflow-y-auto">
            {renderLinks(() => setMobileMenuOpen(false))}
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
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
            <h1 className="font-headline text-body-lg sm:text-headline-sm text-text-primary truncate font-semibold">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-xs sm:gap-md shrink-0">
            <div className="sm:hidden">
              <ThemeToggle variant="compact" />
            </div>
            <div className="hidden sm:flex">
              <ThemeToggle variant="segmented" />
            </div>
            <div className="hidden xl:flex">
              <LiveSyncBadge />
            </div>
            {headerRight}
          </div>
        </header>

        <main className="flex-1 p-md sm:p-lg lg:p-3xl pb-[84px] lg:pb-3xl flex flex-col gap-xl lg:gap-2xl">
          {children}
        </main>
      </div>

      <ChangePasswordModal open={changePassOpen} onClose={() => setChangePassOpen(false)} />
    </div>
  );
}

