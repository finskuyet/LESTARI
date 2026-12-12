import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Copy, MessageCircle, RefreshCw, UserPlus } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useLestari } from '../../context/LestariContext';
import { Modal } from '../../components/ui/Modal';
import { generateReadablePassword } from '../../data/mockData';

export function DashboardAdminPage() {
  const { users, toddlers, waSentCount, activityLogs, addUser } = useLestari();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    name: '',
    email: '',
    password: generateReadablePassword(),
    role: 'ibu',
    childId: 'LST-0001',
  });
  const [inviteError, setInviteError] = useState('');
  const [createdCredential, setCreatedCredential] = useState(null);
  const [copied, setCopied] = useState(false);

  const activeKmsCount = toddlers.filter((t) => t.kmsActive).length;
  const totalUsers = users.length;
  const totalToddlers = toddlers.length;
  const bidanCount = users.filter((u) => u.role === 'bidan' && u.status === 'Aktif').length;
  const kaderCount = users.filter((u) => u.role === 'kader' && u.status === 'Aktif').length;
  const activeOfficers = bidanCount + kaderCount;

  const openInviteModal = () => {
    setInviteForm({
      name: '',
      email: '',
      password: generateReadablePassword(),
      role: 'ibu',
      childId: toddlers[0]?.id || 'LST-0001',
    });
    setInviteError('');
    setInviteOpen(true);
  };

  const handleInvite = (e) => {
    e.preventDefault();
    setInviteError('');
    if (!inviteForm.name.trim() || !inviteForm.email.trim()) return;
    const res = addUser(inviteForm);
    if (!res.ok) {
      setInviteError(res.error);
      return;
    }
    setInviteOpen(false);
    setCreatedCredential({
      name: res.user.name,
      roleLabel: res.user.roleLabel,
      email: res.user.email,
      password: res.user.password,
    });
    setCopied(false);
  };

  const handleCopyWa = async () => {
    if (!createdCredential) return;
    const msg = [
      `Halo ${createdCredential.name}, berikut akses akun LESTARI (${createdCredential.roleLabel}) Anda:`,
      `Email: ${createdCredential.email}`,
      `Kata Sandi Awal: ${createdCredential.password}`,
      `Silakan login di portal LESTARI lalu ubah kata sandi Anda demi keamanan data anak.`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(msg);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // abaikan
    }
  };

  return (
    <AdminLayout
      title="Dashboard Administrator"
      headerRight={
        <button
          type="button"
          onClick={openInviteModal}
          className="inline-flex items-center justify-center gap-sm h-[40px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span>Undang Pengguna</span>
        </button>
      }
    >
      {createdCredential && (
        <section className="bg-success-container border border-primary rounded-card p-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <p className="font-label text-label-lg text-on-success-container">
              Akun {createdCredential.name} ({createdCredential.roleLabel}) berhasil dibuat!
            </p>
            <p className="text-body-md text-text-primary">
              Email: <strong className="select-all">{createdCredential.email}</strong> · Sandi Awal:{' '}
              <strong className="px-sm py-0.5 rounded bg-surface border border-border font-mono select-all">
                {createdCredential.password}
              </strong>
            </p>
          </div>
          <div className="flex items-center gap-sm shrink-0">
            <button
              type="button"
              onClick={handleCopyWa}
              className="inline-flex items-center gap-xs h-[40px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm"
            >
              <Copy className="w-4 h-4" />
              <span>{copied ? 'Tersalin!' : 'Salin Pesan WA'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCreatedCredential(null)}
              className="h-[40px] px-md rounded border border-border bg-surface text-text-secondary text-label-sm"
            >
              Tutup
            </button>
          </div>
        </section>
      )}

      {/* Admin Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-xl">
        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-sm">
          <span className="text-body-md text-text-secondary">Total Pengguna</span>
          <p className="font-headline text-headline-lg text-text-primary tabular-nums">{totalUsers}</p>
          <span className="text-caption text-text-secondary">Bidan, Kader, Ibu &amp; Admin</span>
        </article>
        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-sm">
          <span className="text-body-md text-text-secondary">Total Balita</span>
          <p className="font-headline text-headline-lg text-text-primary tabular-nums">{totalToddlers}</p>
          <span className="text-caption text-text-secondary">Posyandu Lestari Ngadijayan</span>
        </article>
        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-sm">
          <span className="text-body-md text-text-secondary">Total Petugas Aktif</span>
          <p className="font-headline text-headline-lg text-text-primary tabular-nums">{activeOfficers}</p>
          <span className="text-caption text-text-secondary">
            {bidanCount} Bidan · {kaderCount} Kader Posyandu
          </span>
        </article>
        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-sm">
          <span className="text-body-md text-text-secondary">Kartu KMS Pintar Aktif</span>
          <p className="font-headline text-headline-lg text-text-primary tabular-nums">{activeKmsCount}</p>
          <span className="text-caption text-on-success-container">NFC/QR Token Terdaftar</span>
        </article>
      </section>

      {/* System Integrations Status */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-xl">
        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-md">
          <div className="flex items-center justify-between gap-sm">
            <h2 className="font-title text-title-lg text-text-primary">Status Perangkat IoT</h2>
            <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Simulasi Siap
            </span>
          </div>
          <p className="text-body-md text-text-secondary">
            Unit Smart Stadiometer &amp; Scale (ESP32-NGD-01) berjalan pada mode simulasi. Sinkronisasi terakhir: 11 Desember 2026, 09:42 WIB.
          </p>
          <Link to="/admin/monitoring" className="font-label text-label-sm text-primary-dark hover:underline self-start">
            Buka Diagnostik Perangkat →
          </Link>
        </article>

        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-md">
          <div className="flex items-center justify-between gap-sm">
            <h2 className="font-title text-title-lg text-text-primary">WhatsApp Gateway LESTARI</h2>
            <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Mode Simulasi
            </span>
          </div>
          <p className="text-body-md text-text-secondary">
            Nomor resmi +62 812-0000-1122 (Simulasi). {waSentCount} pesan hasil pemeriksaan tercatat terkirim bulan ini (0 gagal).
          </p>
          <Link to="/admin/monitoring" className="font-label text-label-sm text-primary-dark hover:underline self-start">
            Kelola Integrasi WhatsApp →
          </Link>
        </article>
      </section>

      {/* Activity Logs Table */}
      <section className="flex flex-col gap-md">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-lg text-text-primary">
            Log Aktivitas Keamanan &amp; Sistem Terbaru
          </h2>
          <Link to="/admin/log" className="font-label text-label-sm text-primary-dark hover:underline">
            Lihat Semua Log
          </Link>
        </div>

        <div className="bg-surface border border-border rounded-card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-soft-mint border-b border-border">
                <tr>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Waktu
                  </th>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Pengguna
                  </th>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Aktivitas
                  </th>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Keterangan
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {activityLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-lg py-2xl text-center text-body-md text-text-secondary">
                      Belum ada aktivitas yang tercatat.
                    </td>
                  </tr>
                ) : (
                  activityLogs.slice(0, 8).map((log) => (
                    <tr key={log.id} className="hover:bg-soft-mint">
                      <td className="px-lg py-md text-body-md text-text-secondary tabular-nums whitespace-nowrap">
                        {log.time}
                      </td>
                      <td className="px-lg py-md text-body-md font-semibold text-text-primary">
                        {log.user}
                      </td>
                      <td className="px-lg py-md text-body-md text-text-primary">{log.activity}</td>
                      <td className="px-lg py-md text-body-md text-text-secondary">{log.description}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Modal Undang Pengguna + Kata Sandi Awal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Undang Pengguna & Buat Kata Sandi Awal"
        description="Buat akun baru untuk Bidan, Kader, Ibu Balita, atau Administrator."
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-invite-user"
              className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm"
            >
              Buat Akun &amp; Sandi
            </button>
          </>
        }
      >
        <form id="form-invite-user" onSubmit={handleInvite} className="flex flex-col gap-md">
          {inviteError && (
            <div className="bg-danger-container border border-danger rounded p-md flex items-center gap-sm text-on-danger-container text-caption">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{inviteError}</span>
            </div>
          )}

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Nama Lengkap</span>
            <input
              type="text"
              required
              value={inviteForm.name}
              onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
              placeholder="Contoh: Ibu Dewi Lestari / Bidan Sari"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Email Login</span>
            <input
              type="email"
              required
              value={inviteForm.email}
              onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
              placeholder="dewi@lestari.id"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <div className="flex flex-col gap-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-text-primary">Kata Sandi Awal (min. 6 karakter)</span>
              <button
                type="button"
                onClick={() => setInviteForm({ ...inviteForm, password: generateReadablePassword() })}
                className="inline-flex items-center gap-xs text-caption font-semibold text-primary-dark hover:underline"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Buat Otomatis</span>
              </button>
            </div>
            <input
              type="text"
              required
              minLength={6}
              value={inviteForm.password}
              onChange={(e) => setInviteForm({ ...inviteForm, password: e.target.value })}
              className="h-[44px] px-md rounded border border-border text-body-md font-mono"
            />
          </div>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Peran (Role)</span>
            <select
              value={inviteForm.role}
              onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
              className="h-[44px] px-md rounded border border-border text-body-md"
            >
              <option value="ibu">Ibu Balita</option>
              <option value="bidan">Bidan</option>
              <option value="kader">Kader Posyandu</option>
              <option value="admin">Administrator</option>
            </select>
          </label>
          {inviteForm.role === 'ibu' && (
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-text-primary">Hubungkan ke Data Anak</span>
              <select
                value={inviteForm.childId}
                onChange={(e) => setInviteForm({ ...inviteForm, childId: e.target.value })}
                className="h-[44px] px-md rounded border border-border text-body-md"
              >
                {toddlers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id} — {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </form>
      </Modal>
    </AdminLayout>
  );
}
