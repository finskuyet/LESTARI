import React, { useState } from 'react';
import { CheckCircle2, Database, Search, ShieldCheck } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useLestari } from '../../context/LestariContext';

export function LogPengaturanPage({ mode = 'log' }) {
  const { activityLogs, isSupabaseConfigured, schedule, updateScheduleInfo } = useLestari();
  const [query, setQuery] = useState('');
  const [formSchedule, setFormSchedule] = useState(schedule);
  const [savedMsg, setSavedMsg] = useState('');

  const filteredLogs = activityLogs.filter((l) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      l.user.toLowerCase().includes(q) ||
      l.activity.toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q)
    );
  });

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateScheduleInfo(formSchedule);
    setSavedMsg('Pengaturan jadwal Posyandu & sistem berhasil disimpan.');
    setTimeout(() => setSavedMsg(''), 3500);
  };

  return (
    <AdminLayout title={mode === 'settings' ? 'Pengaturan Sistem LESTARI' : 'Log Aktivitas Keamanan & Audit'}>
      {savedMsg && (
        <div className="bg-success-container border border-primary rounded-card p-lg flex items-center gap-sm text-on-success-container font-label text-label-lg">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {mode === 'settings' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
          <article className="lg:col-span-7 bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
            <h2 className="font-title text-title-lg text-text-primary">Profil &amp; Jadwal Posyandu</h2>
            <form onSubmit={handleSaveSettings} className="flex flex-col gap-md">
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-sm text-text-primary">Tanggal Jadwal Berikutnya</span>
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
                <span className="font-label text-label-sm text-text-primary">Lokasi Posyandu</span>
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
              <div className="pt-sm">
                <button
                  type="submit"
                  className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-lg hover:opacity-90"
                >
                  Simpan Pengaturan
                </button>
              </div>
            </form>
          </article>

          <article className="lg:col-span-5 bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
            <div className="flex items-center gap-sm">
              <Database className="w-5 h-5 text-primary-dark" />
              <h2 className="font-title text-title-lg text-text-primary">Status Integrasi Supabase</h2>
            </div>
            <div className="bg-soft-mint border border-border rounded p-lg flex flex-col gap-xs">
              <span className="font-label text-label-sm text-text-primary">
                Status Koneksi:{' '}
                <strong className={isSupabaseConfigured ? 'text-primary-dark' : 'text-on-warning-container'}>
                  {isSupabaseConfigured ? 'Terhubung ke Supabase' : 'Mode Simulasi Lokal'}
                </strong>
              </span>
              <p className="text-caption text-text-secondary">
                Salin <code>.env.example</code> menjadi <code>.env</code> lalu masukkan <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> serta jalankan skema <code>supabase/schema.sql</code> untuk mengaktifkan autentikasi dan database PostgreSQL + RLS.
              </p>
            </div>
            <div className="bg-info-container border border-info rounded p-md flex items-start gap-sm text-on-info-container">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-xs" />
              <p className="text-caption">
                Privasi Data: Row Level Security (RLS) membatasi Ibu Balita agar hanya dapat melihat data anak yang terhubung dengan akunnya.
              </p>
            </div>
          </article>
        </section>
      )}

      {/* Activity Log Table */}
      <section className="bg-surface border border-border rounded-card overflow-hidden shadow-sm">
        <div className="px-xl py-lg border-b border-border flex flex-wrap items-center justify-between gap-md">
          <h2 className="font-title text-title-lg text-text-primary">Riwayat Log Aktivitas</h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-text-secondary absolute left-md top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari aktivitas atau pengguna..."
              className="w-full h-[40px] pl-3xl pr-md rounded bg-background border border-border text-body-md"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-soft-mint border-b border-border">
              <tr>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Waktu</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Pengguna</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Aktivitas</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-soft-mint">
                  <td className="px-lg py-md text-body-md text-text-secondary tabular-nums whitespace-nowrap">
                    {log.time}
                  </td>
                  <td className="px-lg py-md text-body-md font-semibold text-text-primary">{log.user}</td>
                  <td className="px-lg py-md text-body-md text-text-primary">{log.activity}</td>
                  <td className="px-lg py-md text-body-md text-text-secondary">{log.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
}

