import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Camera,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Printer,
  RefreshCw,
  Send,
} from 'lucide-react';
import { PetugasLayout } from '../../layouts/PetugasLayout';
import { useLestari } from '../../context/LestariContext';
import { Modal } from '../../components/ui/Modal';
import { GoogleSheetsSyncModal } from '../../components/ui/GoogleSheetsSyncModal';
import { isValidAppsScriptUrl } from '../../lib/googleSheetsSync';

export function LaporanNotifikasiPage() {
  const {
    toddlers,
    checkups,
    schedule,
    notifications,
    googleSheetsConfig,
    broadcastWhatsAppSimulation,
    updateScheduleInfo,
    syncToGoogleSheetsNow,
  } = useLestari();

  const [toast, setToast] = useState('');
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [sheetsModalOpen, setSheetsModalOpen] = useState(false);
  const [formSchedule, setFormSchedule] = useState(schedule);

  const isSheetsConnected = isValidAppsScriptUrl(googleSheetsConfig.webhookUrl);
  const isSheetsSyncing = googleSheetsConfig.lastSyncStatus === 'syncing';

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleQuickSyncGoogleSheets = async () => {
    if (!isSheetsConnected) {
      setSheetsModalOpen(true);
      return;
    }
    const res = await syncToGoogleSheetsNow();
    if (res.ok) {
      showToast(res.message);
    } else {
      setSheetsModalOpen(true);
    }
  };

  const checkedCount = toddlers.filter((t) => t.lastWeightKg != null || t.lastHeightCm != null).length;
  const uncheckedCount = Math.max(0, toddlers.length - checkedCount);
  const monitorCount = toddlers.filter((t) => t.status === 'Perlu Pemantauan').length;
  const followUpCount = toddlers.filter((t) => t.status === 'Perlu Tindak Lanjut').length;

  const handleSendReminder = () => {
    broadcastWhatsAppSimulation('personal');
    showToast(
      uncheckedCount > 0
        ? `Pengingat WhatsApp pribadi berhasil disimulasikan untuk ${uncheckedCount} orang tua belum hadir.`
        : 'Belum ada balita yang belum diperiksa saat ini.'
    );
  };

  const handleSaveSchedule = (e) => {
    e.preventDefault();
    updateScheduleInfo(formSchedule);
    setScheduleModalOpen(false);
    showToast('Jadwal Posyandu dan pengingat otomatis berhasil diperbarui.');
  };

  const getNotifIcon = (name) => {
    if (name === 'alert-triangle') return AlertTriangle;
    if (name === 'check-circle-2') return CheckCircle2;
    if (name === 'camera') return Camera;
    return CalendarDays;
  };

  const getNotifBg = (tone) => {
    if (tone === 'warning') return 'bg-warning-container/40 text-on-warning-container';
    if (tone === 'success') return 'bg-success-container/40 text-on-success-container';
    if (tone === 'info') return 'bg-info-container/40 text-on-info-container';
    return 'bg-background text-primary-dark';
  };

  return (
    <PetugasLayout
      title="Laporan, Kehadiran & Notifikasi"
      headerRight={
        <div className="flex items-center gap-sm no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-xs h-[40px] px-md rounded border border-border bg-surface text-text-primary font-label text-label-sm hover:bg-soft-mint"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Cetak</span>
          </button>
          <button
            type="button"
            onClick={() => setSheetsModalOpen(true)}
            className="inline-flex items-center gap-xs h-[40px] px-md rounded border border-primary bg-soft-mint text-primary-dark font-label text-label-sm hover:bg-primary-light"
          >
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">
              {isSheetsConnected ? 'Google Sheets (Auto)' : 'Google Sheets'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-xs h-[40px] px-md rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Ekspor PDF</span>
          </button>
        </div>
      }
    >
      {toast && (
        <div className="bg-success-container border border-primary rounded-card p-lg text-on-success-container font-label text-label-lg">
          {toast}
        </div>
      )}

      {/* Kehadiran & Jadwal Posyandu */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
        <article className="lg:col-span-7 bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
          <div className="flex flex-wrap items-center justify-between gap-md">
            <div>
              <h2 className="font-title text-title-lg text-text-primary">
                Monitoring Kehadiran Desember 2026
              </h2>
              <p className="text-caption text-text-secondary">
                {uncheckedCount} balita belum hadir pada jadwal bulan ini
              </p>
            </div>
            <button
              type="button"
              onClick={handleSendReminder}
              className="inline-flex items-center gap-xs h-[40px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Kirim Pengingat WA</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-md">
            <div className="bg-soft-mint border border-border rounded p-md">
              <p className="text-caption text-text-secondary">Sudah Diperiksa</p>
              <p className="font-headline text-headline-md text-on-success-container tabular-nums">{checkedCount}</p>
            </div>
            <div className="bg-background border border-border rounded p-md">
              <p className="text-caption text-text-secondary">Belum Diperiksa</p>
              <p className="font-headline text-headline-md text-text-primary tabular-nums">{uncheckedCount}</p>
            </div>
            <div className="bg-warning-container border border-border rounded p-md">
              <p className="text-caption text-on-warning-container">Perlu Pantau</p>
              <p className="font-headline text-headline-md text-on-warning-container tabular-nums">{monitorCount}</p>
            </div>
            <div className="bg-danger-container border border-border rounded p-md">
              <p className="text-caption text-on-danger-container">Tindak Lanjut</p>
              <p className="font-headline text-headline-md text-on-danger-container tabular-nums">{followUpCount}</p>
            </div>
          </div>
        </article>

        {/* Jadwal Posyandu Berikutnya */}
        <article className="lg:col-span-5 bg-primary-light border border-border rounded-card p-xl flex flex-col justify-between gap-md">
          <div className="flex items-center gap-md">
            <div className="w-10 h-10 rounded bg-primary-dark text-on-primary-dark flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-title text-title-lg text-on-primary-light">
                Jadwal Posyandu Berikutnya
              </h2>
              <p className="text-body-md font-semibold text-on-primary-light">
                {schedule.dateLabel} · {schedule.timeRange}
              </p>
            </div>
          </div>
          <p className="text-body-md text-on-primary-light">Lokasi: {schedule.location}.</p>
          <button
            type="button"
            onClick={() => {
              setFormSchedule(schedule);
              setScheduleModalOpen(true);
            }}
            className="self-start h-[40px] px-lg rounded bg-surface text-primary-dark border border-border font-label text-label-sm hover:bg-soft-mint"
          >
            Atur Pengingat Jadwal
          </button>
        </article>
      </section>

      {/* Sinkronisasi Otomatis Google Sheets */}
      <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-lg">
        <div className="flex items-start gap-md">
          <div className="w-11 h-11 rounded bg-primary-light text-on-primary-light flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-xs">
            <div className="flex flex-wrap items-center gap-sm">
              <h2 className="font-title text-title-lg text-text-primary">
                Sinkronisasi Otomatis Google Sheets
              </h2>
              <span
                className={`px-sm py-0.5 rounded-full text-caption font-semibold ${
                  isSheetsConnected
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                {isSheetsConnected
                  ? googleSheetsConfig.autoSyncEnabled
                    ? 'Auto-Sync Aktif'
                    : 'Terhubung (Manual)'
                  : 'Belum Dikonfigurasi'}
              </span>
            </div>
            <p className="text-caption sm:text-body-md text-text-secondary">
              {isSheetsConnected
                ? googleSheetsConfig.lastSyncMessage ||
                  `Siap menyinkronkan ${toddlers.length} data balita & ${checkups.length} pemeriksaan rapi per kolom ke Google Sheets.`
                : 'Hubungkan Google Sheets sekali saja agar seluruh Data Balita & Riwayat Pemeriksaan otomatis tersimpan rapi (header hijau, warna status, kolom tidak berantakan).'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-sm shrink-0">
          {googleSheetsConfig.spreadsheetUrl && (
            <a
              href={googleSheetsConfig.spreadsheetUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-xs h-[40px] px-md rounded border border-border bg-background text-primary-dark font-label text-label-sm hover:bg-soft-mint"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>Buka Sheet</span>
            </a>
          )}
          <button
            type="button"
            onClick={handleQuickSyncGoogleSheets}
            disabled={isSheetsSyncing}
            className="inline-flex items-center gap-xs h-[40px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90 disabled:opacity-60"
          >
            {isSheetsSyncing ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isSheetsConnected ? 'Sinkronkan Sekarang' : 'Hubungkan Google Sheets'}</span>
          </button>
          {isSheetsConnected && (
            <button
              type="button"
              onClick={() => setSheetsModalOpen(true)}
              className="h-[40px] px-md rounded border border-border text-text-primary font-label text-label-sm hover:bg-soft-mint"
            >
              Pengaturan
            </button>
          )}
        </div>
      </section>

      {/* Pusat Notifikasi Sistem */}
      <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
        <h2 className="font-title text-title-lg text-text-primary">Pusat Notifikasi Petugas</h2>
        {notifications.length === 0 ? (
          <p className="text-body-md text-text-secondary py-lg text-center">
            Belum ada notifikasi baru. Notifikasi otomatis muncul saat ada pemeriksaan atau validasi baru.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            {notifications.map((n) => {
              const Icon = getNotifIcon(n.icon);
              return (
                <div
                  key={n.id}
                  className={`border border-border rounded p-lg flex items-start gap-md ${getNotifBg(n.tone)}`}
                >
                  <Icon className="w-5 h-5 shrink-0 mt-xs" aria-hidden="true" />
                  <div>
                    <p className="font-label text-label-lg text-text-primary">{n.title}</p>
                    <p className="text-caption text-text-secondary">{n.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Atur Jadwal */}
      <Modal
        open={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        title="Atur Jadwal & Pengingat Posyandu"
        description="Perubahan jadwal akan otomatis tampil pada Dashboard Ibu dan Bot WhatsApp LESTARI."
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setScheduleModalOpen(false)}
              className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-schedule"
              className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm"
            >
              Simpan Jadwal
            </button>
          </>
        }
      >
        <form id="form-schedule" onSubmit={handleSaveSchedule} className="flex flex-col gap-md">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Tanggal Posyandu</span>
            <input
              type="text"
              value={formSchedule.dateLabel}
              onChange={(e) => setFormSchedule({ ...formSchedule, dateLabel: e.target.value })}
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Jam Layanan</span>
            <input
              type="text"
              value={formSchedule.timeRange}
              onChange={(e) => setFormSchedule({ ...formSchedule, timeRange: e.target.value })}
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Lokasi</span>
            <input
              type="text"
              value={formSchedule.location}
              onChange={(e) =>
                setFormSchedule({
                  ...formSchedule,
                  location: e.target.value,
                  shortLocation: e.target.value,
                })
              }
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
        </form>
      </Modal>
      <GoogleSheetsSyncModal
        open={sheetsModalOpen}
        onClose={() => setSheetsModalOpen(false)}
      />
    </PetugasLayout>
  );
}

