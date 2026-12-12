import React, { useEffect, useState } from 'react';
import { Radio, RefreshCw } from 'lucide-react';
import { useLestari } from '../../context/LestariContext';

function formatWIBClock(date) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss} WIB`;
}

export function LiveSyncBadge({ compact = false }) {
  const { realtimeStatus, lastSyncToast } = useLestari();
  const [clock, setClock] = useState(() => formatWIBClock(new Date()));

  useEffect(() => {
    const timer = setInterval(() => {
      setClock(formatWIBClock(new Date()));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const isCloudLive = realtimeStatus === 'cloud_live';
  const isConnecting = realtimeStatus === 'connecting';
  const isError = realtimeStatus === 'cloud_error';

  const statusLabel = isCloudLive
    ? 'Live Antar-Device'
    : isConnecting
    ? 'Menyambung Live...'
    : isError
    ? 'Live Lokal (Cloud Terputus)'
    : 'Live Lokal';

  const pillClass = isCloudLive
    ? 'bg-success-container text-on-success-container'
    : isError
    ? 'bg-warning-container text-on-warning-container'
    : 'bg-info-container text-on-info-container';

  const dotClass = isCloudLive
    ? 'bg-primary'
    : isError
    ? 'bg-warning'
    : 'bg-info';

  return (
    <>
      <div
        className={`inline-flex items-center gap-xs px-sm sm:px-md py-xs rounded-full font-label text-caption ${pillClass}`}
        title={
          isCloudLive
            ? 'Tersambung ke Supabase Realtime: perubahan di satu perangkat otomatis tampil di perangkat lain.'
            : 'Mode Simulasi Live Lokal: sinkron instan antar-tab di browser ini. Hubungkan database cloud oleh Administrator untuk sinkron antar-perangkat berbeda (HP ↔ Laptop).'
        }
      >
        <span className="relative flex h-2 w-2 shrink-0">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotClass}`}
          />
          <span className={`relative inline-flex rounded-full h-2 w-2 ${dotClass}`} />
        </span>
        {!compact && <span className="font-semibold whitespace-nowrap">{statusLabel}</span>}
        {!compact && <span className="opacity-50">·</span>}
        <span className="tabular-nums font-medium whitespace-nowrap">{clock}</span>
      </div>

      {/* Toast notifikasi halus ketika ada pembaruan data masuk dari perangkat/tab lain */}
      {lastSyncToast && (
        <div
          role="status"
          className="no-print fixed top-[80px] right-4 z-50 bg-primary-dark text-on-primary-dark border border-surface/20 shadow-lg rounded-card px-md py-sm flex items-center gap-sm max-w-sm"
        >
          {isCloudLive ? (
            <Radio className="w-4 h-4 shrink-0 text-warning animate-pulse" />
          ) : (
            <RefreshCw className="w-4 h-4 shrink-0 text-warning" />
          )}
          <div className="flex flex-col">
            <span className="font-label text-caption font-semibold">Sinkronisasi Real-Time</span>
            <span className="text-[11px] opacity-90">{lastSyncToast}</span>
          </div>
        </div>
      )}
    </>
  );
}
