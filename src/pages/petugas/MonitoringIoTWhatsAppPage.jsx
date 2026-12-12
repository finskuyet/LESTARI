import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Lock,
  RefreshCw,
  Send,
  ShieldCheck,
  Users,
  Wifi,
} from 'lucide-react';
import { PetugasLayout } from '../../layouts/PetugasLayout';
import { AdminLayout } from '../../layouts/AdminLayout';
import { buildWaMeUrl, useLestari } from '../../context/LestariContext';
import { SimulationNotice } from '../../components/ui/SimulationNotice';

export function MonitoringIoTWhatsAppPage({ shell = 'petugas' }) {
  const {
    waConfig,
    waMessages,
    waSentCount,
    isSupabaseConfigured,
    broadcastWhatsAppSimulation,
    updateWaConfig,
  } = useLestari();
  const [lastSyncLabel, setLastSyncLabel] = useState('11 Desember 2026, 09:42 WIB');
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState('');
  const [channelFilter, setChannelFilter] = useState('all'); // 'all' | 'group' | 'private'
  const [publicAnnouncementText, setPublicAnnouncementText] = useState('');
  const [configDraft, setConfigDraft] = useState({
    groupName: waConfig.groupName || 'Grup Publik Posyandu Lestari Ngadijayan',
    groupInviteUrl: waConfig.groupInviteUrl || '',
    botPhone: waConfig.botPhone || '+62 812-0000-1122',
    autoRoutePublicToGroup: waConfig.autoRoutePublicToGroup !== false,
  });

  const handleSaveWaConfig = (e) => {
    e.preventDefault();
    updateWaConfig({
      groupName: configDraft.groupName.trim() || 'Grup Publik Posyandu Lestari Ngadijayan',
      groupInviteUrl: configDraft.groupInviteUrl.trim(),
      botPhone: configDraft.botPhone.trim() || '+62 812-0000-1122',
      autoRoutePublicToGroup: configDraft.autoRoutePublicToGroup,
    });
    setToast('Pengaturan Grup WA Publik & Nomor WA Bot berhasil disimpan.');
    setTimeout(() => setToast(''), 3500);
  };

  const handleSendPublicGroupInfo = (e) => {
    e.preventDefault();
    if (!publicAnnouncementText.trim()) return;
    broadcastWhatsAppSimulation('general', publicAnnouncementText.trim());
    setPublicAnnouncementText('');
    setToast(`Info publik berhasil dikirim otomatis ke ${waConfig.groupName}.`);
    setTimeout(() => setToast(''), 3500);
  };

  const handleTestSync = () => {
    setSyncing(true);
    setTimeout(() => {
      const now = new Date();
      setLastSyncLabel(
        `11 Desember 2026, ${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes()
        ).padStart(2, '0')} WIB`
      );
      setSyncing(false);
      setToast('Uji sinkronisasi simulasi perangkat ESP32-NGD-01 selesai.');
      setTimeout(() => setToast(''), 3500);
    }, 500);
  };

  const handleBroadcast = (type) => {
    broadcastWhatsAppSimulation(type);
    setToast(
      type === 'personal'
        ? 'Simulasi pengingat pribadi WhatsApp berhasil dikirim ke daftar orang tua terverifikasi.'
        : 'Simulasi pengumuman jadwal umum berhasil dicatat pada riwayat WhatsApp.'
    );
    setTimeout(() => setToast(''), 3500);
  };

  const LayoutComp = shell === 'admin' ? AdminLayout : PetugasLayout;

  const diagnostics = [
    {
      name: 'Mikrokontroler ESP32',
      sub: 'Wi-Fi Posyandu-Lestari',
      status: 'Simulasi',
      tone: 'bg-info-container text-on-info-container',
    },
    {
      name: 'Load Cell 20–50 kg + HX711',
      sub: 'Kalibrasi Tare Siap',
      status: 'Normal (Sim.)',
      tone: 'bg-success-container text-on-success-container',
    },
    {
      name: 'Sensor Tinggi VL53L0X',
      sub: 'Non-Kontak Akurat',
      status: 'Normal (Sim.)',
      tone: 'bg-success-container text-on-success-container',
    },
    {
      name: 'NFC Reader PN532 / RC522',
      sub: 'Pembaca Kartu KMS',
      status: 'Siap (Sim.)',
      tone: 'bg-success-container text-on-success-container',
    },
    {
      name: 'Layar OLED 2,4 inci',
      sub: 'Tombol Tare & Save',
      status: 'Aktif (Sim.)',
      tone: 'bg-success-container text-on-success-container',
    },
    {
      name: 'Database Cloud Supabase',
      sub: isSupabaseConfigured ? 'Row Level Security Aktif' : 'Siap dihubungkan oleh Administrator',
      status: isSupabaseConfigured ? 'Terhubung' : 'Mode Simulasi',
      tone: isSupabaseConfigured
        ? 'bg-success-container text-on-success-container'
        : 'bg-warning-container text-on-warning-container',
    },
  ];

  return (
    <LayoutComp
      title="Monitoring IoT & Integrasi WhatsApp"
      headerRight={
        <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
          <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
          Mode Simulasi Aktif
        </span>
      }
    >
      <SimulationNotice
        title="Transparansi Integrasi Perangkat & Gateway"
        message="Panel ini menampilkan diagnostik perangkat IoT ESP32 dan WhatsApp Gateway menggunakan data simulasi karena perangkat keras fisik dan WhatsApp Business API belum dihubungkan ke server ini."
      />

      {toast && (
        <div className="bg-success-container border border-primary rounded-card p-lg flex items-center gap-sm text-on-success-container font-label text-label-lg">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* IoT Hardware Diagnostics */}
      <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <div>
            <h2 className="font-title text-title-lg text-text-primary">
              Smart Stadiometer &amp; Scale (ESP32-NGD-01)
            </h2>
            <p className="text-caption text-text-secondary">
              Sinkronisasi terakhir: {lastSyncLabel} · Baterai Isi Ulang: 88% (Simulasi)
            </p>
          </div>
          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={handleTestSync}
              disabled={syncing}
              className="inline-flex items-center gap-xs h-[36px] px-md rounded border border-border text-text-primary font-label text-label-sm hover:bg-soft-mint"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>Uji Sinkronisasi</span>
            </button>
            <span className="px-md py-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
              Simulasi Siap
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-md">
          {diagnostics.map((d) => (
            <div
              key={d.name}
              className="bg-soft-mint border border-border rounded p-lg flex items-center justify-between gap-sm"
            >
              <div>
                <p className="font-label text-label-sm text-text-primary">{d.name}</p>
                <p className="text-caption text-text-secondary">{d.sub}</p>
              </div>
              <span className={`px-sm py-xs rounded-full text-label-sm whitespace-nowrap ${d.tone}`}>
                {d.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* WhatsApp Gateway Petugas */}
      <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <div>
            <h2 className="font-title text-title-lg text-text-primary">
              Integrasi WhatsApp Gateway Posyandu
            </h2>
            <p className="text-caption text-text-secondary">
              Nomor Bot/Petugas: {waConfig.botPhone} · Grup Publik: {waConfig.groupName}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-sm">
            <button
              type="button"
              onClick={() => handleBroadcast('general')}
              className="h-[40px] px-lg rounded border border-border text-text-primary font-label text-label-sm hover:bg-soft-mint"
            >
              Kirim Jadwal Umum
            </button>
            <button
              type="button"
              onClick={() => handleBroadcast('personal')}
              className="h-[40px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
            >
              Kirim Pengingat Pribadi
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
          <div className="bg-background border border-border rounded p-lg">
            <p className="text-caption text-text-secondary">Pesan Terkirim Bulan Ini</p>
            <p className="font-headline text-headline-md text-text-primary tabular-nums">{waSentCount}</p>
          </div>
          <div className="bg-success-container border border-border rounded p-lg">
            <p className="text-caption text-on-success-container">Berhasil Terkirim</p>
            <p className="font-headline text-headline-md text-on-success-container tabular-nums">
              {waSentCount}
            </p>
          </div>
          <div className="bg-background border border-border rounded p-lg">
            <p className="text-caption text-text-secondary">Gagal</p>
            <p className="font-headline text-headline-md text-text-primary tabular-nums">0</p>
          </div>
        </div>

        {/* Pengaturan Grup WA Publik & Routing Otomatis */}
        <form
          onSubmit={handleSaveWaConfig}
          className="bg-soft-mint border border-border rounded-card p-lg flex flex-col gap-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-sm">
            <div>
              <h3 className="font-label text-label-lg text-text-primary">
                Konfigurasi Routing Otomatis Grup WA &amp; WA Pribadi
              </h3>
              <p className="text-caption text-text-secondary">
                Info publik (jadwal &amp; edukasi) otomatis masuk ke Grup WA. Detail anak selalu masuk ke WA pribadi terverifikasi.
              </p>
            </div>
            <label className="inline-flex items-center gap-xs text-caption font-semibold text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={configDraft.autoRoutePublicToGroup}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, autoRoutePublicToGroup: e.target.checked })
                }
                className="rounded border-border text-primary-dark focus:ring-primary"
              />
              <span>Otomatis kirim Info Publik ke Grup WA</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            <label className="flex flex-col gap-xs">
              <span className="font-label text-caption text-text-secondary">Nama Grup WA Posyandu</span>
              <input
                type="text"
                value={configDraft.groupName}
                onChange={(e) => setConfigDraft({ ...configDraft, groupName: e.target.value })}
                className="h-[40px] px-md rounded bg-surface border border-border text-body-md"
              />
            </label>
            <label className="flex flex-col gap-xs">
              <span className="font-label text-caption text-text-secondary">Nomor WA Bot / Bidan</span>
              <input
                type="tel"
                value={configDraft.botPhone}
                onChange={(e) => setConfigDraft({ ...configDraft, botPhone: e.target.value })}
                className="h-[40px] px-md rounded bg-surface border border-border text-body-md"
              />
            </label>
            <label className="flex flex-col gap-xs">
              <span className="font-label text-caption text-text-secondary">
                Link Undangan Grup WA (Opsional)
              </span>
              <input
                type="url"
                value={configDraft.groupInviteUrl}
                onChange={(e) => setConfigDraft({ ...configDraft, groupInviteUrl: e.target.value })}
                placeholder="https://chat.whatsapp.com/..."
                className="h-[40px] px-md rounded bg-surface border border-border text-body-md"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="h-[38px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
            >
              Simpan Pengaturan WA
            </button>
          </div>
        </form>

        {/* Kirim Info Publik Cepat ke Grup WA */}
        <form
          onSubmit={handleSendPublicGroupInfo}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-sm"
        >
          <input
            type="text"
            value={publicAnnouncementText}
            onChange={(e) => setPublicAnnouncementText(e.target.value)}
            placeholder={`Tulis pengumuman publik untuk otomatis masuk ke ${waConfig.groupName}...`}
            className="flex-1 h-[42px] px-md rounded bg-background border border-border text-body-md"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-xs h-[42px] px-lg rounded bg-surface border border-border text-primary-dark font-label text-label-sm hover:bg-soft-mint shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Posting ke Grup WA Publik</span>
          </button>
        </form>

        {/* Riwayat Pesan Terbaru */}
        <div className="flex flex-col gap-sm">
          <div className="flex flex-wrap items-center justify-between gap-sm">
            <h3 className="font-label text-label-lg text-text-primary">Riwayat Pesan Terakhir</h3>
            <div className="flex items-center gap-xs">
              {[
                { key: 'all', label: 'Semua' },
                { key: 'group', label: 'Grup WA Publik' },
                { key: 'private', label: 'WA Pribadi' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setChannelFilter(tab.key)}
                  className={`px-md py-xs rounded font-label text-caption transition-colors ${
                    channelFilter === tab.key
                      ? 'bg-primary-dark text-on-primary-dark'
                      : 'bg-background border border-border text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-border rounded overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-soft-mint border-b border-border">
                <tr>
                  <th className="px-md py-sm font-label text-label-sm text-text-secondary">Waktu</th>
                  <th className="px-md py-sm font-label text-label-sm text-text-secondary">Kanal</th>
                  <th className="px-md py-sm font-label text-label-sm text-text-secondary">Penerima &amp; No. WA</th>
                  <th className="px-md py-sm font-label text-label-sm text-text-secondary">Jenis</th>
                  <th className="px-md py-sm font-label text-label-sm text-text-secondary">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {waMessages.filter((m) => (channelFilter === 'all' ? true : m.channel === channelFilter))
                  .length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-md py-xl text-center text-body-md text-text-secondary">
                      Belum ada riwayat pesan WhatsApp.
                    </td>
                  </tr>
                ) : (
                  [...waMessages]
                    .filter((m) => (channelFilter === 'all' ? true : m.channel === channelFilter))
                    .reverse()
                    .slice(0, 8)
                    .map((m) => {
                    const isGroup = m.channel === 'group';
                    const waLink =
                      !isGroup && m.phone && /\d{9,}/.test(m.phone)
                        ? buildWaMeUrl(
                            m.phone,
                            m.details ? `${m.intro || ''}\n${m.details.join('\n')}` : m.text || ''
                          )
                        : '';
                    return (
                      <tr key={m.id}>
                        <td className="px-md py-sm text-caption text-text-secondary tabular-nums">{m.time}</td>
                        <td className="px-md py-sm">
                          <span
                            className={`inline-flex items-center gap-xs px-sm py-0.5 rounded-full text-caption font-medium whitespace-nowrap ${
                              isGroup
                                ? 'bg-info-container text-on-info-container'
                                : 'bg-primary-light text-on-primary-light'
                            }`}
                          >
                            {isGroup ? (
                              <Users className="w-3 h-3" aria-hidden="true" />
                            ) : (
                              <Lock className="w-3 h-3" aria-hidden="true" />
                            )}
                            <span>{isGroup ? 'Grup WA' : 'WA Pribadi'}</span>
                          </span>
                        </td>
                        <td className="px-md py-sm">
                          <p className="text-body-md text-text-primary">{m.recipient}</p>
                          <p className="text-caption text-text-secondary tabular-nums">{m.phone}</p>
                        </td>
                        <td className="px-md py-sm text-body-md text-text-secondary">{m.type}</td>
                        <td className="px-md py-sm">
                          <div className="flex flex-wrap items-center gap-xs">
                            <span className="px-sm py-xs rounded-full bg-success-container text-on-success-container text-caption font-medium whitespace-nowrap">
                              {m.status}
                            </span>
                            {waLink && (
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noreferrer"
                                title="Buka di aplikasi WhatsApp"
                                className="inline-flex items-center gap-0.5 text-caption font-semibold text-primary-dark hover:underline"
                              >
                                <span>wa.me</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-info-container border border-info rounded p-md flex items-start gap-sm text-on-info-container">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-xs" aria-hidden="true" />
          <p className="text-caption">
            Aturan Privasi: Data pribadi dan hasil pemeriksaan anak hanya dikirim ke WhatsApp pribadi orang tua terverifikasi. Grup WhatsApp hanya untuk pengumuman umum dan edukasi kesehatan.
          </p>
        </div>
      </section>
    </LayoutComp>
  );
}

