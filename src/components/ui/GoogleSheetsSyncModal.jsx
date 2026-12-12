import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { Modal } from './Modal';
import { useLestari } from '../../context/LestariContext';
import {
  APPS_SCRIPT_TEMPLATE,
  copyToddlersForGoogleSheets,
  isValidAppsScriptUrl,
} from '../../lib/googleSheetsSync';

export function GoogleSheetsSyncModal({ open, onClose, toddlersOverride = null }) {
  const {
    toddlers,
    checkups,
    googleSheetsConfig,
    updateGoogleSheetsConfig,
    syncToGoogleSheetsNow,
  } = useLestari();

  const [webhookUrl, setWebhookUrl] = useState(googleSheetsConfig.webhookUrl || '');
  const [spreadsheetUrl, setSpreadsheetUrl] = useState(googleSheetsConfig.spreadsheetUrl || '');
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(
    googleSheetsConfig.autoSyncEnabled !== false
  );
  const [showGuide, setShowGuide] = useState(!googleSheetsConfig.webhookUrl);
  const [copiedScript, setCopiedScript] = useState(false);
  const [instantNotice, setInstantNotice] = useState('');
  const [localError, setLocalError] = useState('');
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (open) {
      setWebhookUrl(googleSheetsConfig.webhookUrl || '');
      setSpreadsheetUrl(googleSheetsConfig.spreadsheetUrl || '');
      setAutoSyncEnabled(googleSheetsConfig.autoSyncEnabled !== false);
      setLocalError('');
      setInstantNotice('');
    }
  }, [open, googleSheetsConfig]);

  const targetToddlers = toddlersOverride || toddlers;
  const isConnected = isValidAppsScriptUrl(webhookUrl);

  const handleSaveAndSync = async (e) => {
    e.preventDefault();
    setLocalError('');
    setInstantNotice('');

    const cleanWebhook = webhookUrl.trim();
    const cleanSheetUrl = spreadsheetUrl.trim();

    if (!isValidAppsScriptUrl(cleanWebhook)) {
      setLocalError(
        'URL Web App Google Apps Script harus diawali https://script.google.com/macros/s/... dan diakhiri /exec.'
      );
      return;
    }

    updateGoogleSheetsConfig({
      webhookUrl: cleanWebhook,
      spreadsheetUrl: cleanSheetUrl,
      autoSyncEnabled,
    });

    setSyncing(true);
    const res = await syncToGoogleSheetsNow(cleanWebhook);
    setSyncing(false);

    if (res.ok) {
      setInstantNotice(res.message);
    } else {
      setLocalError(res.error || 'Gagal mengirim data ke Google Sheets.');
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      setLocalError('Browser menolak akses clipboard. Silakan blok dan salin script secara manual.');
    }
  };

  const handleCopyAndOpenNewSheet = async () => {
    setLocalError('');
    try {
      const res = await copyToddlersForGoogleSheets(targetToddlers);
      setInstantNotice(
        `${res.count} data balita berhasil disalin rapi per kolom! Di tab Google Sheets baru yang terbuka, cukup tekan Ctrl+V (atau Tempel) pada sel A1.`
      );
      window.open('https://sheets.new', '_blank', 'noopener,noreferrer');
    } catch {
      setLocalError('Gagal menyalin ke clipboard.');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Otomatis ke Google Sheets (Tabel Rapi)"
      description="Hubungkan LESTARI ke Google Sheets agar Data Balita & Riwayat Pemeriksaan otomatis tersinkron dengan header hijau, garis tabel, warna status, dan kolom anti-berantakan."
      maxWidth="max-w-2xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-sm w-full">
          {spreadsheetUrl.trim() ? (
            <a
              href={spreadsheetUrl.trim()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-xs h-[42px] px-lg rounded border border-border text-primary-dark font-label text-label-sm hover:bg-soft-mint"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>Buka Google Sheet</span>
            </a>
          ) : (
            <span className="text-caption text-text-secondary">
              {targetToddlers.length} balita · {checkups.length} pemeriksaan siap sinkron
            </span>
          )}

          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={onClose}
              className="h-[42px] px-lg rounded border border-border text-text-primary font-label text-label-sm hover:bg-soft-mint"
            >
              Tutup
            </button>
            <button
              type="submit"
              form="form-google-sheets"
              disabled={syncing}
              className="inline-flex items-center gap-xs h-[42px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90 disabled:opacity-60"
            >
              {syncing ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{syncing ? 'Menyinkronkan...' : 'Simpan & Sinkronkan Sekarang'}</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-lg">
        {/* Status Sinkronisasi Saat Ini */}
        {googleSheetsConfig.lastSyncAt && (
          <div className="bg-success-container border border-primary rounded-card p-md flex items-center justify-between gap-sm text-on-success-container">
            <div className="flex items-center gap-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-caption font-medium">
                {googleSheetsConfig.lastSyncMessage ||
                  `Sinkronisasi terakhir: ${googleSheetsConfig.lastSyncAt}`}
              </span>
            </div>
            <span className="text-caption font-semibold tabular-nums shrink-0">
              {googleSheetsConfig.lastSyncAt}
            </span>
          </div>
        )}

        {instantNotice && (
          <div className="bg-info-container border border-info rounded-card p-md flex items-start gap-sm text-on-info-container text-caption">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{instantNotice}</span>
          </div>
        )}

        {localError && (
          <div className="bg-danger-container border border-danger rounded-card p-md flex items-start gap-sm text-on-danger-container text-caption">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{localError}</span>
          </div>
        )}

        {/* Opsi 1: Sinkronisasi Otomatis Real-Time via Google Apps Script */}
        <form id="form-google-sheets" onSubmit={handleSaveAndSync} className="flex flex-col gap-md">
          <div className="flex items-center justify-between gap-sm">
            <div className="flex items-center gap-sm">
              <div className="w-9 h-9 rounded bg-primary-light text-on-primary-light flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-label text-label-lg text-text-primary">
                  1. Sinkronisasi Otomatis ke Google Sheets (Gratis)
                </h3>
                <p className="text-caption text-text-secondary">
                  Otomatis menulis &amp; merapikan 2 tab: <strong>Data Balita</strong> &amp;{' '}
                  <strong>Riwayat Pemeriksaan</strong>.
                </p>
              </div>
            </div>
            <span
              className={`px-sm py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                isConnected
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {isConnected ? 'URL Siap' : 'Perlu URL /exec'}
            </span>
          </div>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">
              URL Web App Google Apps Script (Wajib untuk Auto-Sync)
            </span>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => {
                setWebhookUrl(e.target.value);
                setLocalError('');
              }}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
              className="h-[44px] px-md rounded bg-background border border-border text-body-md text-text-primary focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">
              Link Google Sheet Anda (Opsional — agar muncul tombol Buka Sheet)
            </span>
            <input
              type="url"
              value={spreadsheetUrl}
              onChange={(e) => setSpreadsheetUrl(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              className="h-[44px] px-md rounded bg-background border border-border text-body-md text-text-primary focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
            />
          </label>

          <label className="inline-flex items-center gap-sm cursor-pointer bg-soft-mint border border-border rounded p-md">
            <input
              type="checkbox"
              checked={autoSyncEnabled}
              onChange={(e) => setAutoSyncEnabled(e.target.checked)}
              className="rounded border-border text-primary-dark focus:ring-primary"
            />
            <span className="text-caption sm:text-body-md text-text-primary">
              <strong>Aktifkan Auto-Sync Otomatis</strong> — setiap kali Bidan/Kader menambah balita,
              mengukur, atau memvalidasi data, Google Sheets langsung diperbarui otomatis.
            </span>
          </label>
        </form>

        {/* Panduan Pasang Apps Script 1 Menit + Tombol Salin Script */}
        <section className="border border-border rounded-card overflow-hidden">
          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            className="w-full px-lg py-md bg-soft-mint flex items-center justify-between gap-sm text-left"
          >
            <span className="font-label text-label-sm text-primary-dark">
              Cara Pasang Auto-Sync Google Sheets (1x Setup · 1 Menit · 100% Gratis)
            </span>
            {showGuide ? (
              <ChevronUp className="w-4 h-4 text-primary-dark shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-primary-dark shrink-0" />
            )}
          </button>

          {showGuide && (
            <div className="p-lg bg-surface flex flex-col gap-md border-t border-border">
              <ol className="list-decimal pl-lg flex flex-col gap-xs text-caption text-text-secondary">
                <li>
                  Buka Google Sheets baru di{' '}
                  <a
                    href="https://sheets.new"
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary-dark font-semibold underline"
                  >
                    sheets.new
                  </a>{' '}
                  lalu beri nama spreadsheet (misal: <em>Data Posyandu LESTARI</em>).
                </li>
                <li>
                  Klik menu <strong>Ekstensi (Extensions) → Apps Script</strong>.
                </li>
                <li>
                  Klik tombol <strong>Salin Script Otomatis</strong> di bawah, hapus kode lama di
                  Apps Script, lalu tempel (<code>Ctrl+V</code>) dan simpan (<code>Ctrl+S</code>).
                </li>
                <li>
                  Klik <strong>Terapkan (Deploy) → Deployment baru → Aplikasi web (Web app)</strong>.
                  Setel <em>Jalankan sebagai: Saya</em> dan <em>Yang memiliki akses: Siapa saja (Anyone)</em>.
                </li>
                <li>
                  Salin <strong>URL Aplikasi Web</strong> (berakhiran <code>/exec</code>), lalu tempel
                  ke kolom di atas dan klik <strong>Simpan &amp; Sinkronkan Sekarang</strong>.
                </li>
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-sm">
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="inline-flex items-center gap-xs h-[38px] px-md rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
                >
                  {copiedScript ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{copiedScript ? 'Script Tersalin!' : 'Salin Script Otomatis (Code.gs)'}</span>
                </button>
                <a
                  href="https://sheets.new"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-xs text-caption font-semibold text-primary-dark hover:underline"
                >
                  <span>Buat Google Sheet Baru (sheets.new)</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <pre className="max-h-36 overflow-auto p-md rounded bg-background border border-border text-[11px] font-mono text-text-secondary">
                {APPS_SCRIPT_TEMPLATE}
              </pre>
            </div>
          )}
        </section>

        {/* Opsi 2: Tanpa Setup — 1 Klik Salin Rapi & Buka sheets.new */}
        <section className="bg-background border border-border rounded-card p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <div>
            <h3 className="font-label text-label-sm text-text-primary">
              2. Cara Cepat Tanpa Setup (Salin Rapi → Tempel di Google Sheets)
            </h3>
            <p className="text-caption text-text-secondary">
              Menyalin {targetToddlers.length} data balita dalam format kolom tabulasi &amp; membuka{' '}
              <code>sheets.new</code>. Tinggal tekan <code>Ctrl+V</code> di sel A1, semua kolom
              langsung rapi!
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyAndOpenNewSheet}
            className="inline-flex items-center justify-center gap-xs h-[40px] px-md rounded bg-surface border border-border text-primary-dark font-label text-label-sm hover:bg-soft-mint shrink-0"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span>Salin &amp; Buka sheets.new</span>
          </button>
        </section>
      </div>
    </Modal>
  );
}
