import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  HelpCircle,
  Info,
  MousePointerClick,
  X,
} from 'lucide-react';
import {
  PAGE_TUTORIALS,
  getTourStepsForTutorial,
  getTutorialForPath,
} from '../../data/pageTutorials';
import { InteractiveTourOverlay } from './InteractiveTourOverlay';

const SEEN_TOURS_STORAGE_KEY = 'lestari_seen_tours_v1';

function readSeenTours() {
  try {
    const raw = localStorage.getItem(SEEN_TOURS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function markTourSeen(tourId) {
  try {
    const current = readSeenTours();
    current[tourId] = true;
    localStorage.setItem(SEEN_TOURS_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // abaikan jika storage penuh
  }
}

export function PageTutorialWidget() {
  const { pathname } = useLocation();
  const currentTutorial = getTutorialForPath(pathname);
  const currentTourSteps = getTourStepsForTutorial(currentTutorial);

  const [modalOpen, setModalOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [viewingId, setViewingId] = useState(currentTutorial.id);
  const [showAllIndex, setShowAllIndex] = useState(false);

  // Sinkronkan halaman aktif & jalankan Tur Panah otomatis saat pertama kali membuka halaman ini
  useEffect(() => {
    setViewingId(currentTutorial.id);
    setShowAllIndex(false);
    setTourOpen(false);

    const seen = readSeenTours();
    if (!seen[currentTutorial.id]) {
      const timer = setTimeout(() => {
        setTourOpen(true);
      }, 450);
      return () => clearTimeout(timer);
    }
  }, [currentTutorial.id]);

  // Tutup modal dengan Escape
  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const activeTutorial =
    PAGE_TUTORIALS.find((t) => t.id === viewingId) || currentTutorial;

  const isIbuRoute = pathname.startsWith('/ibu');
  const isAdminRoute = pathname.startsWith('/admin');

  // Sembunyikan halaman khusus Administrator dari daftar indeks panduan saat berada di luar panel Admin
  const visibleTutorials = isAdminRoute
    ? PAGE_TUTORIALS
    : PAGE_TUTORIALS.filter((item) => item.role !== 'Administrator');

  const handleFinishTour = () => {
    markTourSeen(currentTutorial.id);
    setTourOpen(false);
  };

  const handleStartTourNow = () => {
    setModalOpen(false);
    setTimeout(() => setTourOpen(true), 120);
  };

  return (
    <>
      {/* Tur Panduan Berpanah Interaktif (Spotlight setiap bar/bagian) */}
      <InteractiveTourOverlay
        open={tourOpen}
        steps={currentTourSteps}
        pageTitle={currentTutorial.title}
        onClose={handleFinishTour}
        onComplete={handleFinishTour}
      />

      {/* Tombol Mengambang: Tur Panah & Panduan Halaman */}
      <div
        className={`no-print fixed z-40 right-4 ${
          isIbuRoute ? 'bottom-[76px]' : 'bottom-5'
        } flex items-center gap-xs`}
      >
        <button
          type="button"
          onClick={handleStartTourNow}
          aria-label={`Mulai tur panah halaman ${currentTutorial.title}`}
          title="Putar ulang tur panah halaman ini"
          className="inline-flex items-center gap-xs h-[40px] px-md rounded-full bg-surface text-primary-dark border-2 border-primary-dark shadow-md font-label text-caption font-semibold hover:bg-soft-mint transition-colors"
        >
          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Tur Panah</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setViewingId(currentTutorial.id);
            setShowAllIndex(false);
            setModalOpen(true);
          }}
          aria-label={`Buka panduan halaman ${currentTutorial.title}`}
          className="inline-flex items-center gap-xs h-[40px] px-md rounded-full bg-primary-dark text-on-primary-dark shadow-lg border border-surface/20 font-label text-label-sm hover:opacity-95 transition-all"
        >
          <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Panduan</span>
        </button>
      </div>

      {/* Modal Panduan Lengkap */}
      {modalOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-md sm:p-lg"
          role="dialog"
          aria-modal="true"
          aria-label={`Panduan ${activeTutorial.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="bg-surface border border-border rounded-xl max-w-2xl w-full shadow-xl flex flex-col max-h-[88vh] overflow-hidden">
            {/* Header */}
            <div className="px-xl py-lg bg-soft-mint border-b border-border flex items-start justify-between gap-md">
              <div className="flex items-start gap-md min-w-0">
                <div className="w-10 h-10 rounded bg-primary-dark text-on-primary-dark flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-xs mb-xs">
                    <span className="px-sm py-0.5 rounded-full bg-primary-light text-on-primary-light font-label text-[11px] font-semibold">
                      {activeTutorial.role}
                    </span>
                    <span className="text-caption text-text-secondary font-mono">
                      {activeTutorial.pathLabel}
                    </span>
                    {activeTutorial.id === currentTutorial.id && (
                      <span className="px-sm py-0.5 rounded-full bg-success-container text-on-success-container text-[11px] font-medium">
                        Halaman Aktif
                      </span>
                    )}
                  </div>
                  <h2 className="font-headline text-headline-sm text-text-primary leading-snug">
                    {activeTutorial.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup panduan"
                className="w-9 h-9 rounded hover:bg-primary-light flex items-center justify-center text-text-secondary shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-bar */}
            <div className="px-xl py-sm bg-background border-b border-border flex flex-wrap items-center justify-between gap-sm">
              <span className="text-caption text-text-secondary">
                {showAllIndex
                  ? `Daftar Panduan Halaman (${visibleTutorials.length} Halaman)`
                  : 'Tutorial fungsi halaman & kegunaan setiap tombol'}
              </span>
              <div className="flex items-center gap-md">
                {activeTutorial.id === currentTutorial.id && (
                  <button
                    type="button"
                    onClick={handleStartTourNow}
                    className="inline-flex items-center gap-xs text-caption font-semibold text-primary-dark hover:underline"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Mulai Tur Panah</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAllIndex((prev) => !prev)}
                  className="text-caption font-semibold text-primary-dark hover:underline"
                >
                  {showAllIndex ? '← Kembali ke Detail Panduan' : 'Lihat Daftar Semua Halaman'}
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-xl flex flex-col gap-xl">
              {showAllIndex ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
                  {visibleTutorials.map((item) => {
                    const isCurrent = item.id === currentTutorial.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setViewingId(item.id);
                          setShowAllIndex(false);
                        }}
                        className={`p-md rounded-card border text-left flex items-center justify-between gap-sm transition-colors ${
                          isCurrent
                            ? 'bg-primary-light border-primary text-on-primary-light'
                            : 'bg-surface border-border hover:bg-soft-mint text-text-primary'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-text-secondary">
                            {item.role} · {item.pathLabel}
                          </p>
                          <p className="font-label text-label-sm font-semibold truncate">
                            {item.title}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 shrink-0 text-text-secondary" />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <>
                  {/* 1. Fungsi Halaman */}
                  <section className="flex flex-col gap-xs">
                    <h3 className="font-label text-label-lg text-text-primary flex items-center gap-xs">
                      <Info className="w-4 h-4 text-primary-dark" />
                      <span>Fungsi Halaman</span>
                    </h3>
                    <p className="text-body-md text-text-secondary bg-soft-mint border border-border rounded-card p-lg">
                      {activeTutorial.summary}
                    </p>
                  </section>

                  {/* 2. Langkah Penggunaan */}
                  <section className="flex flex-col gap-sm">
                    <h3 className="font-label text-label-lg text-text-primary flex items-center gap-xs">
                      <CheckCircle2 className="w-4 h-4 text-primary-dark" />
                      <span>Cara Menggunakan Halaman Ini</span>
                    </h3>
                    <ol className="flex flex-col gap-sm">
                      {activeTutorial.steps.map((step, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-sm text-body-md text-text-primary"
                        >
                          <span className="w-6 h-6 rounded-full bg-primary-dark text-on-primary-dark text-caption font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {idx + 1}
                          </span>
                          <span className="text-text-secondary">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </section>

                  {/* 3. Daftar Tombol & Kegunaannya */}
                  <section className="flex flex-col gap-sm">
                    <h3 className="font-label text-label-lg text-text-primary flex items-center gap-xs">
                      <MousePointerClick className="w-4 h-4 text-primary-dark" />
                      <span>Daftar Tombol &amp; Kegunaannya</span>
                    </h3>
                    <div className="flex flex-col gap-sm">
                      {activeTutorial.buttons.map((btn, idx) => (
                        <div
                          key={idx}
                          className="bg-background border border-border rounded-card p-md flex flex-col gap-xs"
                        >
                          <span className="font-label text-label-sm font-semibold text-primary-dark">
                            {btn.name}
                          </span>
                          <p className="text-caption text-text-secondary leading-relaxed">
                            {btn.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* 4. Catatan / Tips */}
                  {activeTutorial.tips && (
                    <section className="bg-info-container border border-info/50 rounded-card p-md flex items-start gap-sm text-on-info-container">
                      <Info className="w-4 h-4 shrink-0 mt-xs" />
                      <p className="text-caption">
                        <strong>Catatan Penting: </strong>
                        {activeTutorial.tips}
                      </p>
                    </section>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-xl py-md bg-surface border-t border-border flex items-center justify-between gap-sm">
              {activeTutorial.id !== currentTutorial.id ? (
                <button
                  type="button"
                  onClick={() => {
                    setViewingId(currentTutorial.id);
                    setShowAllIndex(false);
                  }}
                  className="text-label-sm font-semibold text-primary-dark hover:underline"
                >
                  Kembali ke Panduan Halaman Ini
                </button>
              ) : (
                <span className="text-caption text-text-secondary">
                  LESTARI · Posyandu Lestari Desa Ngadijayan
                </span>
              )}
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-[40px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
