import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from 'lucide-react';

function isElementVisible(el) {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 4 && rect.height > 4;
}

function resolveTargetElement(selector) {
  if (!selector) return null;
  // Mendukung daftar selector cadangan dipisah koma agar responsif desktop & mobile
  const parts = selector.split(',').map((s) => s.trim());
  for (const part of parts) {
    try {
      const nodes = document.querySelectorAll(part);
      for (const node of nodes) {
        if (isElementVisible(node)) return node;
      }
    } catch {
      // abaikan selector tidak valid
    }
  }
  return null;
}

export function InteractiveTourOverlay({ open, steps = [], pageTitle, onClose, onComplete }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState(null);

  // Saring langkah yang elemennya benar-benar ada & terlihat (atau langkah pembuka tanpa selector)
  const validSteps = useMemo(() => {
    if (!open) return [];
    const matched = steps.filter((s) => !s.selector || Boolean(resolveTargetElement(s.selector)));
    return matched.length > 0 ? matched : steps;
  }, [open, steps]);

  const currentStep = validSteps[stepIndex] || validSteps[0];

  const measureCurrent = useCallback(() => {
    if (!open || !currentStep) {
      setTargetRect(null);
      return;
    }
    if (!currentStep.selector) {
      setTargetRect(null);
      return;
    }
    const el = resolveTargetElement(currentStep.selector);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setTargetRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
      bottom: r.bottom,
      right: r.right,
    });
  }, [open, currentStep]);

  // Reset indeks saat tur dibuka ulang atau berganti halaman
  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open, pageTitle]);

  // Scroll halus ke elemen target lalu ukur posisinya
  useEffect(() => {
    if (!open || !currentStep) return;

    const el = resolveTargetElement(currentStep.selector);
    if (el) {
      const r = el.getBoundingClientRect();
      const outOfView = r.top < 72 || r.bottom > window.innerHeight - 90;
      if (outOfView) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    }

    const t1 = setTimeout(measureCurrent, 80);
    const t2 = setTimeout(measureCurrent, 360);

    window.addEventListener('resize', measureCurrent);
    window.addEventListener('scroll', measureCurrent, true);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', measureCurrent);
      window.removeEventListener('scroll', measureCurrent, true);
    };
  }, [open, stepIndex, currentStep, measureCurrent]);

  // Navigasi keyboard (Esc, Panah Kanan, Panah Kiri)
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowRight') {
        if (stepIndex < validSteps.length - 1) setStepIndex((i) => i + 1);
        else onComplete?.();
      }
      if (e.key === 'ArrowLeft' && stepIndex > 0) {
        setStepIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, stepIndex, validSteps.length, onClose, onComplete]);

  if (!open || !currentStep) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex >= validSteps.length - 1;

  // Hitung posisi kartu tooltip + arah panah yang menunjuk langsung ke targetRect
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const tooltipW = Math.min(350, vw - 24);
  const tooltipEstH = 220;
  const pad = 10;
  const gap = 16;

  let placement = 'center'; // 'bottom' | 'top' | 'right' | 'left' | 'center'
  let cardStyle = {
    top: Math.max(16, (vh - tooltipEstH) / 2),
    left: Math.max(12, (vw - tooltipW) / 2),
    width: tooltipW,
  };
  let arrowStyle = null;

  if (targetRect) {
    const spaceBelow = vh - targetRect.bottom;
    const spaceAbove = targetRect.top;
    const spaceRight = vw - targetRect.right;
    const spaceLeft = targetRect.left;

    // Jika target berupa sidebar vertikal tinggi di kiri
    if (targetRect.height > vh * 0.55 && spaceRight >= tooltipW + gap + 12) {
      placement = 'right';
      const top = Math.min(Math.max(20, targetRect.top + 80), vh - tooltipEstH - 20);
      const left = targetRect.right + gap;
      cardStyle = { top, left, width: tooltipW };
      arrowStyle = {
        placement: 'right',
        top: Math.min(Math.max(28, targetRect.top + 110 - top), tooltipEstH - 36),
      };
    } else if (spaceBelow >= tooltipEstH + gap) {
      placement = 'bottom';
      const rawLeft = targetRect.left + targetRect.width / 2 - tooltipW / 2;
      const left = Math.min(Math.max(12, rawLeft), vw - tooltipW - 12);
      const top = targetRect.bottom + gap;
      cardStyle = { top, left, width: tooltipW };
      const targetCenterX = targetRect.left + targetRect.width / 2;
      arrowStyle = {
        placement: 'bottom',
        left: Math.min(Math.max(24, targetCenterX - left), tooltipW - 24),
      };
    } else if (spaceAbove >= tooltipEstH + gap) {
      placement = 'top';
      const rawLeft = targetRect.left + targetRect.width / 2 - tooltipW / 2;
      const left = Math.min(Math.max(12, rawLeft), vw - tooltipW - 12);
      const top = Math.max(12, targetRect.top - tooltipEstH - gap);
      cardStyle = { top, left, width: tooltipW };
      const targetCenterX = targetRect.left + targetRect.width / 2;
      arrowStyle = {
        placement: 'top',
        left: Math.min(Math.max(24, targetCenterX - left), tooltipW - 24),
      };
    } else if (spaceRight >= tooltipW + gap + 12) {
      placement = 'right';
      const top = Math.min(Math.max(16, targetRect.top), vh - tooltipEstH - 16);
      const left = targetRect.right + gap;
      cardStyle = { top, left, width: tooltipW };
      arrowStyle = { placement: 'right', top: 36 };
    } else if (spaceLeft >= tooltipW + gap + 12) {
      placement = 'left';
      const top = Math.min(Math.max(16, targetRect.top), vh - tooltipEstH - 16);
      const left = Math.max(12, targetRect.left - tooltipW - gap);
      cardStyle = { top, left, width: tooltipW };
      arrowStyle = { placement: 'left', top: 36 };
    } else {
      // Target sangat besar memenuhi layar — letakkan kartu di bagian bawah dengan rapi
      placement = 'center';
      cardStyle = {
        bottom: 20,
        left: Math.max(12, (vw - tooltipW) / 2),
        width: tooltipW,
      };
    }
  }

  return (
    <div className="no-print fixed inset-0 z-[60] pointer-events-auto" role="dialog" aria-modal="true">
      {/* Backdrop gelap jika tanpa spotlight target */}
      {!targetRect && (
        <div
          className="fixed inset-0 bg-[#111D18]/60 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Kotak Spotlight Menyorot Elemen/Bar Target */}
      {targetRect && (
        <>
          {/* Lapisan penangkap klik di luar target */}
          <div className="fixed inset-0 bg-transparent" onClick={onClose} />
          <div
            className="fixed pointer-events-none rounded-card border-2 border-warning transition-all duration-300 ease-out"
            style={{
              top: Math.max(4, targetRect.top - pad / 2),
              left: Math.max(4, targetRect.left - pad / 2),
              width: Math.min(vw - 8, targetRect.width + pad),
              height: Math.min(vh - 8, targetRect.height + pad),
              boxShadow: '0 0 0 9999px rgba(17, 29, 24, 0.58), 0 0 0 4px rgba(46, 139, 104, 0.35)',
            }}
          />
        </>
      )}

      {/* Kartu Tooltip Berpanah */}
      <div
        className="fixed bg-surface border-2 border-primary-dark rounded-card shadow-2xl p-lg flex flex-col gap-md transition-all duration-300 ease-out"
        style={cardStyle}
      >
        {/* Panah Penunjuk Langsung ke Elemen Target */}
        {arrowStyle?.placement === 'bottom' && (
          <div
            className="absolute -top-[9px] w-4 h-4 bg-surface border-l-2 border-t-2 border-primary-dark rotate-45"
            style={{ left: arrowStyle.left - 8 }}
          />
        )}
        {arrowStyle?.placement === 'top' && (
          <div
            className="absolute -bottom-[9px] w-4 h-4 bg-surface border-r-2 border-b-2 border-primary-dark rotate-45"
            style={{ left: arrowStyle.left - 8 }}
          />
        )}
        {arrowStyle?.placement === 'right' && (
          <div
            className="absolute -left-[9px] w-4 h-4 bg-surface border-l-2 border-b-2 border-primary-dark rotate-45"
            style={{ top: arrowStyle.top }}
          />
        )}
        {arrowStyle?.placement === 'left' && (
          <div
            className="absolute -right-[9px] w-4 h-4 bg-surface border-r-2 border-t-2 border-primary-dark rotate-45"
            style={{ top: arrowStyle.top }}
          />
        )}

        {/* Header Tooltip */}
        <div className="flex items-start justify-between gap-sm">
          <div className="flex items-center gap-xs">
            <span className="inline-flex items-center gap-xs px-sm py-0.5 rounded-full bg-primary-light text-on-primary-light text-[11px] font-semibold">
              <Sparkles className="w-3 h-3" />
              Langkah {stepIndex + 1} / {validSteps.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tur panduan"
            className="w-7 h-7 rounded hover:bg-soft-mint flex items-center justify-center text-text-secondary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Konten Penjelasan */}
        <div className="flex flex-col gap-xs">
          <h3 className="font-headline text-title-lg text-text-primary leading-snug">
            {currentStep.title}
          </h3>
          <p className="text-body-md text-text-secondary leading-relaxed">
            {currentStep.desc}
          </p>
        </div>

        {/* Indikator Progress Dots */}
        <div className="flex items-center gap-1.5">
          {validSteps.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Ke langkah ${idx + 1}`}
              onClick={() => setStepIndex(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === stepIndex ? 'w-5 bg-primary-dark' : 'w-1.5 bg-border hover:bg-disabled'
              }`}
            />
          ))}
        </div>

        {/* Kontrol Navigasi Tur */}
        <div className="flex items-center justify-between gap-sm pt-xs border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="text-caption font-medium text-text-secondary hover:text-text-primary"
          >
            Lewati
          </button>

          <div className="flex items-center gap-xs">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-xs h-[34px] px-md rounded border border-border text-text-primary font-label text-caption hover:bg-soft-mint"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onComplete?.();
                else setStepIndex((i) => i + 1);
              }}
              className="inline-flex items-center gap-xs h-[34px] px-md rounded bg-primary-dark text-on-primary-dark font-label text-caption hover:opacity-90"
            >
              {isLast ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Selesai</span>
                </>
              ) : (
                <>
                  <span>Lanjut</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
