import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  HeartPulse,
  Home,
  KeyRound,
  LogOut,
  MessageCircle,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { useLestari } from '../context/LestariContext';
import { ChangePasswordModal } from '../components/ui/ChangePasswordModal';
import { LiveSyncBadge } from '../components/ui/LiveSyncBadge';
import { ThemeToggle } from '../components/ui/ThemeToggle';

export function IbuLayout({
  title,
  subtitle,
  showBack = false,
  headerVariant = 'light',
  rightBadge,
  children,
}) {
  const { logout } = useLestari();
  const navigate = useNavigate();
  const [changePassOpen, setChangePassOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/ibu', label: 'Beranda', icon: Home, end: true },
    { to: '/ibu/pertumbuhan', label: 'Tumbuh', icon: TrendingUp },
    { to: '/ibu/web-cv', label: 'Web-CV', icon: Camera },
    { to: '/ibu/mpasi', label: 'MPASI', icon: Utensils },
    { to: '/ibu/whatsapp', label: 'Bantuan', icon: MessageCircle },
  ];

  const isPrimaryHeader = headerVariant === 'primary';

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex flex-col pb-[118px]">
      {/* Simple Mobile & Tablet Header */}
      <header
        className={`sticky top-0 z-30 border-b px-md sm:px-lg h-[64px] flex items-center justify-between ${
          isPrimaryHeader
            ? 'bg-primary-dark text-on-primary-dark border-primary-dark'
            : 'bg-surface text-text-primary border-border'
        }`}
      >
        <div className="max-w-lg md:max-w-2xl mx-auto w-full flex items-center justify-between gap-sm">
          <div className="flex items-center gap-sm min-w-0">
            {showBack ? (
              <Link
                to="/ibu"
                aria-label="Kembali ke Beranda"
                className={`w-9 h-9 rounded flex items-center justify-center shrink-0 ${
                  isPrimaryHeader
                    ? 'bg-primary text-on-primary-dark'
                    : 'bg-soft-mint text-primary-dark'
                }`}
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </Link>
            ) : (
              <div className="w-9 h-9 rounded bg-primary-dark text-on-primary-dark flex items-center justify-center shrink-0">
                <HeartPulse className="w-5 h-5" aria-hidden="true" />
              </div>
            )}

            <div className="min-w-0">
              <h1
                className={`font-headline text-body-lg sm:text-title-lg leading-none truncate font-semibold ${
                  isPrimaryHeader ? 'text-on-primary-dark' : 'text-text-primary'
                }`}
              >
                {title || 'LESTARI'}
              </h1>
              {subtitle && (
                <p
                  className={`text-caption truncate mt-0.5 ${
                    isPrimaryHeader ? 'text-on-primary-dark/90' : 'text-text-secondary'
                  }`}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {rightBadge ? (
            <div className="flex items-center gap-xs shrink-0">
              <ThemeToggle variant="compact" />
              <div className="hidden sm:block">{rightBadge}</div>
            </div>
          ) : !showBack ? (
            <div className="flex items-center gap-xs shrink-0">
              <div className="hidden sm:flex">
                <LiveSyncBadge compact />
              </div>
              <ThemeToggle variant="compact" />
              <button
                type="button"
                onClick={() => setChangePassOpen(true)}
                aria-label="Ubah kata sandi"
                title="Ubah kata sandi"
                className="inline-flex items-center justify-center w-[40px] h-[40px] rounded bg-soft-mint text-primary-dark hover:bg-primary-light transition-colors"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Keluar dari akun"
                title="Keluar"
                className="inline-flex items-center justify-center w-[40px] h-[40px] rounded bg-soft-mint text-primary-dark hover:bg-primary-light transition-colors"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <ThemeToggle variant="compact" />
          )}
        </div>
      </header>

      <main className="flex-1 p-md sm:p-lg md:p-xl flex flex-col gap-lg sm:gap-xl max-w-lg md:max-w-2xl mx-auto w-full">
        {children}
      </main>

      {/* Mobile & Tablet Bottom Navigation */}
      <nav
        aria-label="Navigasi Ibu"
        className="fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border min-h-[64px]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="max-w-lg md:max-w-2xl mx-auto h-[64px] px-xs sm:px-sm grid grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-xs transition-colors ${
                    isActive ? 'text-primary-dark' : 'text-text-secondary hover:text-text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                    <span className={`text-caption ${isActive ? 'font-semibold' : ''}`}>
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <ChangePasswordModal open={changePassOpen} onClose={() => setChangePassOpen(false)} />
    </div>
  );
}

