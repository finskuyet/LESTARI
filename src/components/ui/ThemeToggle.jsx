import React from 'react';
import { Moon, MoonStar, Sun } from 'lucide-react';
import { useLestari } from '../../context/LestariContext';

const THEME_OPTIONS = [
  { id: 'light', label: 'Terang', shortLabel: 'Terang', icon: Sun },
  { id: 'dark', label: 'Gelap', shortLabel: 'Gelap', icon: Moon },
  { id: 'night', label: 'Malam', shortLabel: 'Malam', icon: MoonStar },
];

/**
 * Pemilih tema 3 mode: Terang, Gelap, dan Malam (hangat/nyaman di mata).
 * - variant="segmented": 3 tombol kecil menyatu (cocok untuk Desktop Navbar & Topbar)
 * - variant="compact": 1 tombol klik untuk berganti siklus Terang -> Gelap -> Malam (cocok untuk Header Mobile Ibu)
 */
export function ThemeToggle({ variant = 'segmented' }) {
  const { theme, setTheme } = useLestari();

  if (variant === 'compact') {
    const currentIdx = THEME_OPTIONS.findIndex((t) => t.id === theme);
    const activeOpt = THEME_OPTIONS[currentIdx] || THEME_OPTIONS[0];
    const nextOpt = THEME_OPTIONS[(currentIdx + 1) % THEME_OPTIONS.length];
    const ActiveIcon = activeOpt.icon;

    return (
      <button
        type="button"
        onClick={() => setTheme(nextOpt.id)}
        aria-label={`Tema saat ini: ${activeOpt.label}. Klik untuk ganti ke Mode ${nextOpt.label}`}
        title={`Mode ${activeOpt.label} (Klik untuk Mode ${nextOpt.label})`}
        className="inline-flex items-center justify-center gap-xs h-[40px] px-sm rounded bg-soft-mint border border-border text-primary-dark hover:bg-primary-light transition-colors shrink-0"
      >
        <ActiveIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="text-caption font-semibold hidden xs:inline">{activeOpt.shortLabel}</span>
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Pilih Mode Tampilan"
      className="inline-flex items-center p-0.5 rounded bg-background border border-border gap-0.5 shrink-0"
    >
      {THEME_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            aria-pressed={active}
            title={`Mode ${opt.label}`}
            className={`inline-flex items-center gap-xs h-[32px] px-sm rounded text-caption font-medium transition-colors ${
              active
                ? 'bg-primary-dark text-on-primary-dark shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
