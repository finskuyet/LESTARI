import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Info,
  Wifi,
  WifiOff,
} from 'lucide-react';

const TONE_STYLES = {
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  danger: 'bg-danger-container text-on-danger-container',
  info: 'bg-info-container text-on-info-container',
  primary: 'bg-primary-light text-on-primary-light',
  neutral: 'bg-background border border-border text-text-secondary',
};

const ICONS = {
  check: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
  info: Info,
  camera: Camera,
  clock: Clock,
  wifi: Wifi,
  'wifi-off': WifiOff,
};

export function StatusBadge({ tone = 'success', icon, children, className = '' }) {
  const IconComp = icon ? ICONS[icon] : null;
  return (
    <span
      className={`inline-flex items-center gap-xs px-md py-xs rounded-full font-label text-label-sm whitespace-nowrap ${
        TONE_STYLES[tone] || TONE_STYLES.neutral
      } ${className}`}
    >
      {IconComp && <IconComp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}

export function getMonitoringStatusBadge(status) {
  if (status === 'Normal' || status === 'Sudah Divalidasi' || status === 'Aktif') {
    return { tone: 'success', icon: 'check' };
  }
  if (status === 'Perlu Pemantauan' || status === 'Menunggu Validasi' || status === 'Minta Pengukuran Ulang') {
    return { tone: 'warning', icon: 'warning' };
  }
  if (status === 'Perlu Validasi Posyandu') {
    return { tone: 'info', icon: 'camera' };
  }
  if (status === 'Perlu Tindak Lanjut' || status === 'Ditolak' || status === 'Nonaktif') {
    return { tone: 'danger', icon: 'danger' };
  }
  return { tone: 'neutral', icon: 'info' };
}

