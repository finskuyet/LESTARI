import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({ open, onClose, title, description, children, footer, maxWidth = 'max-w-2xl' }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-lg"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={`bg-surface border border-border rounded-lg ${maxWidth} w-full p-2xl shadow-lg flex flex-col gap-xl max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex items-start justify-between gap-md border-b border-border pb-md">
          <div>
            <h2 className="font-headline text-headline-sm text-text-primary">{title}</h2>
            {description && <p className="text-caption text-text-secondary mt-xs">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-9 h-9 rounded hover:bg-soft-mint flex items-center justify-center text-text-secondary shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div>{children}</div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-md pt-md border-t border-border">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

