import React from 'react';
import { Info } from 'lucide-react';

export function SimulationNotice({ title = 'Mode Simulasi Prototipe', message, className = '' }) {
  return (
    <div
      className={`bg-info-container border border-info/50 rounded-card p-md flex items-start gap-sm text-on-info-container ${className}`}
    >
      <Info className="w-4 h-4 shrink-0 mt-xs" aria-hidden="true" />
      <p className="text-caption">
        <span className="font-semibold">{title}: </span>
        {message}
      </p>
    </div>
  );
}

