import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  HeartPulse,
  KeyRound,
  QrCode,
  RefreshCw,
  Smartphone,
  Trash2,
  UserPlus,
  Wifi,
} from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { PetugasLayout } from '../../layouts/PetugasLayout';
import { useLestari } from '../../context/LestariContext';
import { Modal } from '../../components/ui/Modal';
import { generateReadablePassword } from '../../data/mockData';
import {
  generateKmsQrDataUrl,
  getWebNfcCapability,
  writeWebNfcToken,
} from '../../lib/kmsHardware';

export function ManajemenPenggunaKMSPage({ shell = 'admin' }) {
  const {
    currentUser,
    users,
    toddlers,
    addUser,
    resetUserPassword,
    toggleUserStatus,
    deleteInactiveUser,
    updateKmsCard,
  } = useLestari();

  const isPetugasShell = shell === 'petugas';
  const [userStatusFilter, setUserStatusFilter] = useState('all'); // 'all' | 'Aktif' | 'Nonaktif'
  const [deleteUserTarget, setDeleteUserTarget] = useState(null);
  const [deleteUserReason, setDeleteUserReason] = useState('');
  const [deleteUserError, setDeleteUserError] = useState('');

  // Pada panel Bidan/Petugas, sembunyikan akun Administrator agar tetap privat & aman
  const scopedUsers = useMemo(
    () => (isPetugasShell ? users.filter((u) => u.role !== 'admin') : users),
    [users, isPetugasShell]
  );

  const inactiveUsersCount = useMemo(
    () => scopedUsers.filter((u) => u.status !== 'Aktif').length,
    [scopedUsers]
  );

  const visibleUsers = useMemo(() => {
    if (userStatusFilter === 'all') return scopedUsers;
    if (userStatusFilter === 'Nonaktif') return scopedUsers.filter((u) => u.status !== 'Aktif');
    return scopedUsers.filter((u) => u.status === 'Aktif');
  }, [scopedUsers, userStatusFilter]);

  const [selectedChildId, setSelectedChildId] = useState(toddlers[0]?.id || 'LST-0001');
  const selectedChild = toddlers.find((t) => t.id === selectedChildId) || toddlers[0] || null;

  // Modal Tambah Pengguna + Kata Sandi Awal
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: generateReadablePassword(),
    role: 'ibu',
    childId: 'LST-0001',
  });
  const [showInitialPass, setShowInitialPass] = useState(true);
  const [userFormError, setUserFormError] = useState('');

  // Modal Reset Sandi
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPassValue, setResetPassValue] = useState('');
  const [resetError, setResetError] = useState('');

  // Kartu Kredensial Siap Kirim WhatsApp (ditampilkan setelah buat akun / reset sandi)
  const [credentialCard, setCredentialCard] = useState(null);
  const [copiedFlag, setCopiedFlag] = useState(false);

  const [linkCardOpen, setLinkCardOpen] = useState(false);
  const [newToken, setNewToken] = useState('');
  const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [writingNfc, setWritingNfc] = useState(false);
  const nfcCap = getWebNfcCapability();

  useEffect(() => {
    let active = true;
    if (!selectedChild?.kmsToken) {
      setQrDataUrl('');
      return () => {
        active = false;
      };
    }
    generateKmsQrDataUrl(selectedChild.kmsToken)
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [selectedChild?.kmsToken]);

  const handleWriteTokenToNfc = async () => {
    setWritingNfc(true);
    try {
      await writeWebNfcToken(selectedChild.kmsToken);
      showToast(
        `Berhasil! Token ${selectedChild.kmsToken} (${selectedChild.name}) telah ditulis ke kartu NFC fisik.`
      );
    } catch (err) {
      showToast(
        err?.message ||
          'Gagal menulis kartu NFC. Pastikan pakai Chrome Android (HTTPS), NFC aktif, dan tempel kartu NFC kosong.'
      );
    } finally {
      setWritingNfc(false);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const openAddUserModal = () => {
    setUserForm({
      name: '',
      email: '',
      password: generateReadablePassword(),
      role: 'ibu',
      childId: toddlers[0]?.id || 'LST-0001',
    });
    setUserFormError('');
    setShowInitialPass(true);
    setAddUserOpen(true);
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    setUserFormError('');
    if (!userForm.name.trim() || !userForm.email.trim()) return;

    const res = addUser(userForm);
    if (!res.ok) {
      setUserFormError(res.error);
      return;
    }

    setAddUserOpen(false);
    setCredentialCard({
      title: 'Akun Berhasil Dibuat',
      name: res.user.name,
      roleLabel: res.user.roleLabel,
      email: res.user.email,
      password: res.user.password,
    });
    setCopiedFlag(false);
  };

  const openResetModal = (user) => {
    setResetTarget(user);
    setResetPassValue(generateReadablePassword());
    setResetError('');
  };

  const handleConfirmReset = (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetError('');
    const res = resetUserPassword(resetTarget.id, resetPassValue);
    if (!res.ok) {
      setResetError(res.error);
      return;
    }
    setResetTarget(null);
    setCredentialCard({
      title: 'Kata Sandi Berhasil Diatur Ulang',
      name: res.user.name,
      roleLabel: res.user.roleLabel,
      email: res.user.email,
      password: res.user.password,
    });
    setCopiedFlag(false);
  };

  const handleCopyWhatsAppMessage = async () => {
    if (!credentialCard) return;
    const msg = [
      `Halo ${credentialCard.name}, berikut akses akun LESTARI (${credentialCard.roleLabel}) Anda:`,
      `Email: ${credentialCard.email}`,
      `Kata Sandi Awal: ${credentialCard.password}`,
      `Silakan login di portal LESTARI lalu ubah kata sandi Anda demi keamanan data anak. Jangan bagikan sandi ini kepada orang lain.`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(msg);
      setCopiedFlag(true);
      setTimeout(() => setCopiedFlag(false), 3000);
    } catch {
      showToast('Salin manual email & sandi pada kotak di atas.');
    }
  };

  const handleLinkCard = (e) => {
    e.preventDefault();
    if (!newToken.trim()) return;
    updateKmsCard(selectedChild.id, { kmsToken: newToken.trim().toUpperCase(), kmsActive: true });
    setLinkCardOpen(false);
    setNewToken('');
    showToast(`Token Kartu KMS ${newToken.trim().toUpperCase()} berhasil dihubungkan ke ${selectedChild.name}.`);
  };

  const handleDeactivateCard = () => {
    updateKmsCard(selectedChild.id, { kmsActive: false });
    setDeactivateConfirmOpen(false);
    showToast(`Kartu KMS ${selectedChild.kmsToken} untuk ${selectedChild.name} telah dinonaktifkan.`);
  };

  const handleToggleStatus = (user) => {
    const res = toggleUserStatus(user.id);
    if (!res?.ok && res?.error) {
      showToast(res.error);
      return;
    }
    showToast(
      `Status ${user.name} diubah menjadi ${res.status}.${
        res.status === 'Nonaktif' ? ' Kini akun dapat dihapus dari daftar.' : ''
      }`
    );
  };

  const openDeleteUserModal = (user) => {
    setDeleteUserTarget(user);
    setDeleteUserReason(user.lastActiveLabel ? `Akun tidak aktif sejak ${user.lastActiveLabel}` : '');
    setDeleteUserError('');
  };

  const handleConfirmDeleteUser = (e) => {
    e.preventDefault();
    if (!deleteUserTarget) return;
    if (!deleteUserReason.trim()) {
      setDeleteUserError('Alasan penghapusan wajib diisi untuk catatan audit.');
      return;
    }
    const res = deleteInactiveUser(deleteUserTarget.id, deleteUserReason);
    if (!res.ok) {
      setDeleteUserError(res.error);
      return;
    }
    setDeleteUserTarget(null);
    setDeleteUserReason('');
    showToast(`Pengguna tidak aktif (${res.deletedName}) berhasil dihapus dari sistem.`);
  };

  const getRolePill = (role) => {
    if (role === 'bidan') return 'bg-primary-light text-on-primary-light';
    if (role === 'kader') return 'bg-info-container text-on-info-container';
    if (role === 'admin') return 'bg-warning-container text-on-warning-container';
    return 'bg-soft-mint text-text-primary';
  };

  const LayoutComp = isPetugasShell ? PetugasLayout : AdminLayout;

  return (
    <LayoutComp
      title={
        isPetugasShell
          ? 'Kelola Pengguna Tidak Aktif & Kartu KMS'
          : 'Manajemen Pengguna & Kartu KMS Pintar'
      }
      headerRight={
        <button
          type="button"
          onClick={openAddUserModal}
          className="inline-flex items-center gap-sm h-[40px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Pengguna</span>
        </button>
      }
    >
      {toast && (
        <div className="bg-success-container border border-primary rounded-card p-lg text-on-success-container font-label text-label-lg">
          {toast}
        </div>
      )}

      {/* Kartu Kredensial Siap Kirim WhatsApp setelah buat akun / reset sandi */}
      {credentialCard && (
        <section className="bg-success-container border border-primary rounded-card p-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-lg">
          <div className="flex flex-col gap-xs">
            <div className="flex items-center gap-xs text-on-success-container font-label text-label-lg">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                {credentialCard.title} — {credentialCard.name} ({credentialCard.roleLabel})
              </span>
            </div>
            <p className="text-body-md text-text-primary">
              Email: <strong className="select-all">{credentialCard.email}</strong> · Kata Sandi:{' '}
              <strong className="px-sm py-0.5 rounded bg-surface border border-border select-all font-mono">
                {credentialCard.password}
              </strong>
            </p>
            <p className="text-caption text-text-secondary">
              Kirimkan kredensial ini secara pribadi melalui WhatsApp ke yang bersangkutan agar dapat login dan mengganti sandinya.
            </p>
          </div>
          <div className="flex items-center gap-sm shrink-0">
            <button
              type="button"
              onClick={handleCopyWhatsAppMessage}
              className="inline-flex items-center gap-xs h-[40px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
            >
              <Copy className="w-4 h-4" />
              <span>{copiedFlag ? 'Tersalin!' : 'Salin Pesan WA'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCredentialCard(null)}
              className="h-[40px] px-md rounded border border-border bg-surface text-text-secondary text-label-sm"
            >
              Tutup
            </button>
          </div>
        </section>
      )}

      {/* Visual Preview Kartu KMS Pintar NFC/QR */}
      {selectedChild && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
        <article
          className={`lg:col-span-5 rounded-xl p-2xl shadow-sm flex flex-col justify-between gap-xl transition-opacity ${
            selectedChild.kmsActive
              ? 'bg-primary-dark text-on-primary-dark'
              : 'bg-neutral text-surface opacity-85'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-sm">
              <HeartPulse className="w-5 h-5" aria-hidden="true" />
              <span className="font-headline text-title-lg">KARTU KMS PINTAR LESTARI</span>
            </div>
            <Wifi className="w-5 h-5 rotate-90" aria-hidden="true" />
          </div>

          <div className="flex items-center justify-between gap-lg">
            <div className="flex flex-col gap-xs">
              <span className="text-caption opacity-80">Nama Balita</span>
              <span className="font-headline text-headline-sm">{selectedChild.name}</span>
              <span className="text-body-md opacity-90 tabular-nums">
                ID: {selectedChild.id} · Token: {selectedChild.kmsToken}
              </span>
              <span className="text-caption opacity-80">
                Posyandu Lestari, Desa Ngadijayan · {selectedChild.kmsActive ? 'AKTIF' : 'NONAKTIF'}
              </span>
            </div>
            <div className="w-24 h-24 rounded bg-white text-text-primary flex flex-col items-center justify-center p-1.5 shrink-0">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR Code Kartu KMS ${selectedChild.kmsToken}`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <>
                  <QrCode className="w-12 h-12" aria-hidden="true" />
                  <span className="text-caption font-semibold">QR KMS</span>
                </>
              )}
            </div>
          </div>
        </article>

        <article className="lg:col-span-7 bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-md">
          <div className="flex flex-wrap items-center justify-between gap-sm">
            <h2 className="font-title text-title-lg text-text-primary">Pengelolaan Kartu KMS NFC/QR</h2>
            <select
              aria-label="Pilih Balita untuk Pratinjau Kartu KMS"
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="h-[38px] px-md rounded border border-border text-body-md bg-background"
            >
              {toddlers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.name} ({c.kmsToken})
                </option>
              ))}
            </select>
          </div>
          <p className="text-body-md text-text-secondary">
            Kartu KMS hanya menyimpan ID unik / token yang terhubung ke database cloud, sehingga aman meskipun anak diantar oleh nenek, kerabat, atau pengasuh.
          </p>
          <div className="flex flex-wrap items-center gap-md pt-sm">
            <button
              type="button"
              onClick={() => {
                setNewToken(selectedChild.kmsToken);
                setLinkCardOpen(true);
              }}
              className="h-[40px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
            >
              Hubungkan Kartu Baru
            </button>
            <button
              type="button"
              onClick={handleWriteTokenToNfc}
              disabled={writingNfc}
              title={
                nfcCap.supported
                  ? 'Tempelkan kartu NFC kosong di belakang HP Android untuk menulis token KMS'
                  : nfcCap.reason
              }
              className="inline-flex items-center gap-xs h-[40px] px-lg rounded bg-soft-mint border border-primary text-primary-dark font-label text-label-sm hover:bg-primary-light disabled:opacity-60"
            >
              <Smartphone className="w-4 h-4" />
              <span>{writingNfc ? 'Tempel Kartu NFC...' : 'Tulis ke Kartu NFC (HP)'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-[40px] px-lg rounded border border-border text-text-primary font-label text-label-sm hover:bg-soft-mint"
            >
              Cetak Kartu KMS
            </button>
            {selectedChild.kmsActive ? (
              <button
                type="button"
                onClick={() => setDeactivateConfirmOpen(true)}
                className="h-[40px] px-lg rounded bg-danger-container text-on-danger-container font-label text-label-sm hover:opacity-90"
              >
                Nonaktifkan Kartu
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  updateKmsCard(selectedChild.id, { kmsActive: true });
                  showToast(`Kartu KMS ${selectedChild.kmsToken} diaktifkan kembali.`);
                }}
                className="h-[40px] px-lg rounded bg-success-container text-on-success-container font-label text-label-sm"
              >
                Aktifkan Kembali
              </button>
            )}
          </div>
        </article>
      </section>
      )}

      {/* Manajemen Pengguna Table */}
      <section className="bg-surface border border-border rounded-card overflow-hidden shadow-sm">
        <div className="px-xl py-lg border-b border-border flex flex-wrap items-center justify-between gap-md">
          <div>
            <h2 className="font-title text-title-lg text-text-primary">
              {isPetugasShell ? 'Daftar Pengguna Posyandu (Ibu & Kader)' : 'Daftar Pengguna Sistem (RBAC)'}
            </h2>
            <p className="text-caption text-text-secondary">
              Nonaktifkan pengguna yang sudah tidak aktif, lalu klik <strong>Hapus</strong> untuk membersihkan akun tidak aktif.
            </p>
          </div>
          <div className="flex items-center gap-xs">
            {[
              { key: 'all', label: `Semua (${scopedUsers.length})` },
              { key: 'Aktif', label: 'Aktif' },
              { key: 'Nonaktif', label: `Tidak Aktif (${inactiveUsersCount})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setUserStatusFilter(tab.key)}
                className={`px-md py-xs rounded font-label text-caption transition-colors ${
                  userStatusFilter === tab.key
                    ? 'bg-primary-dark text-on-primary-dark'
                    : 'bg-background border border-border text-text-secondary hover:text-text-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-soft-mint border-b border-border">
              <tr>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Nama Lengkap</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Email / Username</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Role</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Status</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-lg py-2xl text-center text-body-md text-text-secondary">
                    Tidak ada pengguna pada filter status ini.
                  </td>
                </tr>
              ) : (
                visibleUsers.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  const canDeleteUser = u.status !== 'Aktif' && u.role !== 'admin' && !isSelf;
                  return (
                    <tr key={u.id} className="hover:bg-soft-mint">
                      <td className="px-lg py-md">
                        <p className="text-body-md font-semibold text-text-primary">{u.name}</p>
                        {u.lastActiveLabel && (
                          <p className="text-caption text-text-secondary">Terakhir aktif: {u.lastActiveLabel}</p>
                        )}
                      </td>
                      <td className="px-lg py-md text-body-md text-text-secondary">{u.email}</td>
                      <td className="px-lg py-md">
                        <span className={`px-md py-xs rounded-full text-label-sm ${getRolePill(u.role)}`}>
                          {u.roleLabel}
                        </span>
                      </td>
                      <td className="px-lg py-md">
                        <span
                          className={`px-md py-xs rounded-full text-label-sm ${
                            u.status === 'Aktif'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-danger-container text-on-danger-container'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-lg py-md">
                        <div className="flex flex-wrap items-center gap-sm text-label-sm">
                          <button
                            type="button"
                            onClick={() => openResetModal(u)}
                            className="inline-flex items-center gap-xs text-primary-dark hover:underline font-medium"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Reset Sandi</span>
                          </button>
                          {!isSelf && u.role !== 'admin' && (
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(u)}
                              className="text-text-secondary hover:text-text-primary"
                            >
                              {u.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                          )}
                          {canDeleteUser && (
                            <button
                              type="button"
                              onClick={() => openDeleteUserModal(u)}
                              className="inline-flex items-center gap-0.5 px-sm py-0.5 rounded bg-danger-container text-on-danger-container font-label text-caption hover:opacity-90"
                              title="Hapus akun pengguna yang sudah tidak aktif"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Hapus</span>
                            </button>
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
      </section>

      {/* Modal Tambah Pengguna + Kata Sandi Awal */}
      <Modal
        open={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        title="Tambah Pengguna & Buat Kata Sandi Awal"
        description="Buat akun untuk Bidan, Kader, atau Ibu Balita beserta kata sandi awalnya."
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddUserOpen(false)}
              className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-admin-add-user"
              className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
            >
              Buat Akun &amp; Sandi
            </button>
          </>
        }
      >
        <form id="form-admin-add-user" onSubmit={handleAddUser} className="flex flex-col gap-md">
          {userFormError && (
            <div className="bg-danger-container border border-danger rounded p-md flex items-center gap-sm text-on-danger-container text-caption">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{userFormError}</span>
            </div>
          )}

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Nama Lengkap</span>
            <input
              type="text"
              required
              value={userForm.name}
              onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
              placeholder="Contoh: Ibu Dewi Lestari / Bidan Sari"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Email Login</span>
            <input
              type="email"
              required
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              placeholder="dewi.lestari@lestari.id"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>

          {/* Kata Sandi Awal + Generator Otomatis */}
          <div className="flex flex-col gap-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="admin-initial-password" className="font-label text-label-sm text-text-primary">
                Kata Sandi Awal (min. 6 karakter)
              </label>
              <button
                type="button"
                onClick={() => setUserForm({ ...userForm, password: generateReadablePassword() })}
                className="inline-flex items-center gap-xs text-caption font-semibold text-primary-dark hover:underline"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Buat Otomatis</span>
              </button>
            </div>
            <div className="relative flex items-center">
              <input
                id="admin-initial-password"
                type={showInitialPass ? 'text' : 'password'}
                required
                minLength={6}
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                placeholder="Contoh: Lestari-4829"
                className="w-full h-[44px] pl-md pr-3xl rounded border border-border text-body-md font-mono"
              />
              <button
                type="button"
                onClick={() => setShowInitialPass((p) => !p)}
                aria-label="Tampilkan atau sembunyikan kata sandi"
                className="absolute right-sm p-xs text-text-secondary hover:text-text-primary"
              >
                {showInitialPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Peran (Role)</span>
            <select
              value={userForm.role}
              onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              className="h-[44px] px-md rounded border border-border text-body-md"
            >
              <option value="ibu">Ibu Balita</option>
              <option value="bidan">Bidan</option>
              <option value="kader">Kader Posyandu</option>
              {!isPetugasShell && <option value="admin">Administrator</option>}
            </select>
          </label>
          {userForm.role === 'ibu' && (
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-text-primary">Hubungkan ke Data Anak</span>
              <select
                value={userForm.childId}
                onChange={(e) => setUserForm({ ...userForm, childId: e.target.value })}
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

      {/* Modal Reset Sandi Pengguna */}
      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={`Reset Kata Sandi — ${resetTarget?.name || ''}`}
        description={`Atur kata sandi baru untuk akun ${resetTarget?.email || ''} (${resetTarget?.roleLabel || ''}).`}
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setResetTarget(null)}
              className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-admin-reset-pass"
              className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
            >
              Simpan Sandi Baru
            </button>
          </>
        }
      >
        <form id="form-admin-reset-pass" onSubmit={handleConfirmReset} className="flex flex-col gap-md">
          {resetError && (
            <div className="bg-danger-container border border-danger rounded p-md text-caption text-on-danger-container">
              {resetError}
            </div>
          )}
          <div className="flex flex-col gap-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-text-primary">Kata Sandi Baru</span>
              <button
                type="button"
                onClick={() => setResetPassValue(generateReadablePassword())}
                className="inline-flex items-center gap-xs text-caption font-semibold text-primary-dark hover:underline"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Acak Ulang</span>
              </button>
            </div>
            <input
              type="text"
              required
              minLength={6}
              value={resetPassValue}
              onChange={(e) => setResetPassValue(e.target.value)}
              className="h-[44px] px-md rounded border border-border text-body-md font-mono"
            />
          </div>
          <p className="text-caption text-text-secondary">
            Kata sandi lama akan langsung diganti. Salin dan kirimkan sandi baru ini secara pribadi kepada pengguna.
          </p>
        </form>
      </Modal>

      {/* Modal Hubungkan Kartu KMS Baru */}
      <Modal
        open={linkCardOpen}
        onClose={() => setLinkCardOpen(false)}
        title={`Hubungkan Token KMS Baru — ${selectedChild?.name || ''}`}
        description="Masukkan token unik NFC/QR baru untuk mengganti atau menghubungkan kartu balita."
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setLinkCardOpen(false)}
              className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-link-kms"
              className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm"
            >
              Simpan Token KMS
            </button>
          </>
        }
      >
        <form id="form-link-kms" onSubmit={handleLinkCard} className="flex flex-col gap-md">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Token Unik NFC / QR</span>
            <input
              type="text"
              required
              value={newToken}
              onChange={(e) => setNewToken(e.target.value)}
              placeholder="KMS-NGD-099"
              className="h-[44px] px-md rounded border border-border text-body-md uppercase"
            />
          </label>
        </form>
      </Modal>

      {/* Modal Konfirmasi Nonaktifkan Kartu */}
      <Modal
        open={deactivateConfirmOpen}
        onClose={() => setDeactivateConfirmOpen(false)}
        title="Konfirmasi Nonaktifkan Kartu KMS"
        description={`Apakah Anda yakin ingin menonaktifkan kartu ${selectedChild?.kmsToken || ''} milik ${selectedChild?.name || ''}? Kartu yang nonaktif tidak dapat digunakan saat scan Posyandu.`}
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeactivateConfirmOpen(false)}
              className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleDeactivateCard}
              className="h-[44px] px-xl rounded bg-danger text-surface font-label text-label-sm"
            >
              Ya, Nonaktifkan
            </button>
          </>
        }
      >
        <p className="text-body-md text-text-secondary">
          Tindakan ini direkam pada Log Aktivitas Keamanan Sistem dan dapat diaktifkan kembali kapan saja.
        </p>
      </Modal>

      {/* Modal Konfirmasi Hapus Pengguna Tidak Aktif */}
      <Modal
        open={Boolean(deleteUserTarget)}
        onClose={() => setDeleteUserTarget(null)}
        title={`Hapus Pengguna Tidak Aktif — ${deleteUserTarget?.name || ''}`}
        description="Akun pengguna berstatus Nonaktif akan dihapus permanen dari daftar dan dicatat pada Log Audit Keamanan."
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteUserTarget(null)}
              className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-delete-user"
              className="inline-flex items-center gap-xs h-[44px] px-xl rounded bg-danger text-white font-label text-label-sm hover:opacity-90"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Ya, Hapus Pengguna</span>
            </button>
          </>
        }
      >
        {deleteUserTarget && (
          <form id="form-delete-user" onSubmit={handleConfirmDeleteUser} className="flex flex-col gap-md">
            <div className="bg-danger-container border border-danger rounded-card p-md flex items-start gap-sm text-on-danger-container">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-caption">
                <p className="font-semibold text-body-md">
                  {deleteUserTarget.name} ({deleteUserTarget.roleLabel})
                </p>
                <p>
                  Email: <strong>{deleteUserTarget.email}</strong> · Status:{' '}
                  <strong>{deleteUserTarget.status}</strong>. Akun ini tidak akan dapat login kembali setelah dihapus.
                </p>
              </div>
            </div>

            {deleteUserError && (
              <div className="bg-warning-container border border-warning rounded p-sm text-caption text-on-warning-container">
                {deleteUserError}
              </div>
            )}

            <div className="flex flex-wrap gap-xs">
              {[
                'Pengguna tidak aktif lama (> 6 bulan)',
                'Orang tua / balita sudah pindah domisili',
                'Akun duplikat / sudah tidak digunakan',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setDeleteUserReason(preset);
                    setDeleteUserError('');
                  }}
                  className="px-sm py-xs rounded-full bg-soft-mint border border-border text-caption text-primary-dark hover:bg-primary-light"
                >
                  {preset}
                </button>
              ))}
            </div>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-text-primary">
                Alasan Penghapusan (Wajib untuk Audit)
              </span>
              <textarea
                required
                rows={2}
                value={deleteUserReason}
                onChange={(e) => {
                  setDeleteUserReason(e.target.value);
                  setDeleteUserError('');
                }}
                placeholder="Contoh: Pengguna tidak aktif sejak Mei 2026 karena pindah domisili."
                className="p-md rounded border border-border text-body-md bg-background"
              />
            </label>
          </form>
        )}
      </Modal>
    </LayoutComp>
  );
}
