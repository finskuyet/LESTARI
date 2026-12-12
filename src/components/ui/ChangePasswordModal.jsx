import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Modal } from './Modal';
import { useLestari } from '../../context/LestariContext';

export function ChangePasswordModal({ open, onClose }) {
  const { changeOwnPassword } = useLestari();
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setOldPass('');
    setNewPass('');
    setConfirmPass('');
    setError('');
    setSuccess('');
  };

  const handleClose = () => {
    resetForm();
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPass.trim().length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPass !== confirmPass) {
      setError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setSaving(true);
    try {
      const res = await changeOwnPassword(oldPass, newPass);
      if (!res.ok) {
        setError(res.error || 'Gagal mengganti kata sandi.');
        return;
      }
      setSuccess('Kata sandi Anda berhasil diperbarui. Gunakan sandi baru pada login berikutnya.');
      setOldPass('');
      setNewPass('');
      setConfirmPass('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Ubah Kata Sandi Akun"
      description="Ganti kata sandi awal dari Administrator dengan sandi pribadi Anda agar lebih aman."
      maxWidth="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
          >
            Tutup
          </button>
          <button
            type="submit"
            form="form-change-own-pass"
            disabled={saving}
            className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90 disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan Sandi Baru'}
          </button>
        </>
      }
    >
      <form id="form-change-own-pass" onSubmit={handleSubmit} className="flex flex-col gap-md">
        {error && (
          <div className="bg-danger-container border border-danger rounded p-md flex items-center gap-sm text-on-danger-container text-caption">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-success-container border border-primary rounded p-md flex items-center gap-sm text-on-success-container text-caption font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-sm text-text-primary">Kata Sandi Lama</span>
          <input
            type={showPass ? 'text' : 'password'}
            required
            value={oldPass}
            onChange={(e) => setOldPass(e.target.value)}
            placeholder="Masukkan kata sandi saat ini"
            className="h-[44px] px-md rounded border border-border text-body-md"
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-sm text-text-primary">Kata Sandi Baru (min. 6 karakter)</span>
          <input
            type={showPass ? 'text' : 'password'}
            required
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="Masukkan kata sandi baru"
            className="h-[44px] px-md rounded border border-border text-body-md"
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-sm text-text-primary">Ulangi Kata Sandi Baru</span>
          <input
            type={showPass ? 'text' : 'password'}
            required
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
            placeholder="Ketik ulang kata sandi baru"
            className="h-[44px] px-md rounded border border-border text-body-md"
          />
        </label>

        <button
          type="button"
          onClick={() => setShowPass((prev) => !prev)}
          className="inline-flex items-center gap-xs text-caption text-primary-dark font-medium self-start"
        >
          {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}</span>
        </button>
      </form>
    </Modal>
  );
}
