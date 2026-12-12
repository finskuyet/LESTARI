import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileSpreadsheet, Plus, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { PetugasLayout } from '../../layouts/PetugasLayout';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useLestari } from '../../context/LestariContext';
import { StatusBadge, getMonitoringStatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { GoogleSheetsSyncModal } from '../../components/ui/GoogleSheetsSyncModal';
import { isValidAppsScriptUrl } from '../../lib/googleSheetsSync';

const INITIAL_FORM = {
  name: '',
  nik: '',
  birthDate: '2025-06-12',
  gender: 'Perempuan',
  kmsToken: '',
  motherName: '',
  motherWa: '',
  address: 'Desa Ngadijayan RT 02/RW 01, Kec. Kartasura',
  vaccineStatus: 'Belum',
  vaccineNotes: '',
};

export function DataBalitaPage({ shell = 'petugas' }) {
  const { toddlers, googleSheetsConfig, addToddler, updateToddler } = useLestari();
  const [search, setSearch] = useState('');
  const [sheetsModalOpen, setSheetsModalOpen] = useState(false);
  const isSheetsConnected = isValidAppsScriptUrl(googleSheetsConfig.webhookUrl);
  const [filterOpen, setFilterOpen] = useState(false);
  const [ageFilter, setAgeFilter] = useState('all');
  const [genderFilter, setGenderFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [vaccineFilter, setVaccineFilter] = useState('all');
  const [page, setPage] = useState(1);

  const activeFilterCount =
    (ageFilter !== 'all' ? 1 : 0) +
    (genderFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (vaccineFilter !== 'all' ? 1 : 0);

  const handleResetFilters = () => {
    setAgeFilter('all');
    setGenderFilter('all');
    setStatusFilter('all');
    setVaccineFilter('all');
    setPage(1);
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editingChild, setEditingChild] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState('');

  const pageSize = 6;

  const filtered = useMemo(() => {
    return toddlers.filter((c) => {
      const q = search.trim().toLowerCase();
      if (q && !c.name.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q) && !c.motherName.toLowerCase().includes(q)) {
        return false;
      }
      if (ageFilter === '0-11' && c.ageMonths > 11) return false;
      if (ageFilter === '12-23' && (c.ageMonths < 12 || c.ageMonths > 23)) return false;
      if (ageFilter === '24-59' && c.ageMonths < 24) return false;
      if (genderFilter !== 'all' && c.gender !== genderFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (vaccineFilter !== 'all' && (c.vaccineStatus || 'Belum') !== vaccineFilter) return false;
      return true;
    });
  }, [toddlers, search, ageFilter, genderFilter, statusFilter, vaccineFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const openAddModal = () => {
    setEditingChild(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (child) => {
    setEditingChild(child);
    setForm({
      name: child.name,
      nik: child.nik || '',
      birthDate: child.birthDate || '2025-06-12',
      gender: child.gender,
      kmsToken: child.kmsToken,
      motherName: child.motherName,
      motherWa: child.motherWa,
      address: child.address,
      vaccineStatus: child.vaccineStatus || 'Belum',
      vaccineNotes: child.vaccineNotes || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.motherName.trim()) {
      setFormError('Nama lengkap balita dan nama ibu wajib diisi.');
      return;
    }

    if (editingChild) {
      updateToddler(editingChild.id, {
        name: form.name.trim(),
        nik: form.nik.trim(),
        birthDate: form.birthDate,
        gender: form.gender,
        kmsToken: form.kmsToken.trim() || editingChild.kmsToken,
        motherName: form.motherName.trim(),
        motherWa: form.motherWa.trim(),
        address: form.address.trim(),
        vaccineStatus: form.vaccineStatus || 'Belum',
        vaccineNotes: (form.vaccineNotes || '').trim(),
      });
      setToast(`Data balita ${form.name.trim()} berhasil diperbarui.`);
    } else {
      const created = addToddler(form);
      setToast(`Data balita ${created.name} (${created.id}) berhasil ditambahkan.`);
    }
    setModalOpen(false);
    setTimeout(() => setToast(''), 4000);
  };

  const LayoutComp = shell === 'admin' ? AdminLayout : PetugasLayout;

  const content = (
    <>
      {toast && (
        <div className="bg-success-container border border-primary rounded-card p-lg text-on-success-container font-label text-label-lg">
          {toast}
        </div>
      )}

      {/* Search, Filter Toggle Button, and Add Button */}
      <section className="bg-surface border border-border rounded-card p-lg sm:p-xl shadow-sm flex flex-col gap-md">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-sm sm:gap-md">
          <div className="flex items-center gap-sm flex-1 min-w-0">
            <div className="relative flex-1 min-w-0">
              <span
                className="absolute left-md top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
                aria-hidden="true"
              >
                <Search className="w-4 h-4" />
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama balita atau ID (contoh: LST-0001)..."
                className="w-full h-[44px] pl-3xl pr-lg rounded bg-background border border-border text-body-md text-text-primary placeholder:text-disabled focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              aria-expanded={filterOpen}
              aria-label="Tampilkan atau sembunyikan filter"
              className={`inline-flex items-center justify-center gap-xs h-[44px] px-md sm:px-lg rounded border font-label text-label-sm transition-colors shrink-0 ${
                filterOpen || activeFilterCount > 0
                  ? 'bg-primary-light border-primary text-on-primary-light'
                  : 'bg-background border-border text-text-primary hover:bg-soft-mint'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden xs:inline sm:inline">Filter</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary-dark text-on-primary-dark text-[11px] font-bold tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-sm shrink-0">
            <button
              type="button"
              onClick={() => setSheetsModalOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-xs h-[44px] px-lg rounded border border-primary bg-soft-mint text-primary-dark font-label text-label-sm hover:bg-primary-light shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
              <span>{isSheetsConnected ? 'Google Sheets (Auto)' : 'Google Sheets'}</span>
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-sm h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-lg hover:opacity-90 shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah Data Balita</span>
            </button>
          </div>
        </div>

        {/* Panel Filter Collapsible Smooth (Muncul hanya saat tombol simbol Filter ditekan) */}
        <div
          aria-hidden={!filterOpen}
          className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            filterOpen
              ? 'grid-rows-[1fr] opacity-100 pt-md border-t border-border'
              : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-sm sm:gap-md">
              <label className="flex flex-col gap-xs">
                <span className="font-label text-caption text-text-secondary">Usia Balita</span>
                <select
                  aria-label="Filter Usia"
                  value={ageFilter}
                  onChange={(e) => {
                    setAgeFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full h-[44px] pl-md pr-3xl rounded bg-background border border-border text-body-md text-text-primary focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
                >
                  <option value="all">Semua Usia</option>
                  <option value="0-11">0–11 bulan</option>
                  <option value="12-23">12–23 bulan</option>
                  <option value="24-59">24–59 bulan</option>
                </select>
              </label>

              <label className="flex flex-col gap-xs">
                <span className="font-label text-caption text-text-secondary">Jenis Kelamin</span>
                <select
                  aria-label="Filter Jenis Kelamin"
                  value={genderFilter}
                  onChange={(e) => {
                    setGenderFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full h-[44px] pl-md pr-3xl rounded bg-background border border-border text-body-md text-text-primary focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
                >
                  <option value="all">Semua Gender</option>
                  <option value="Perempuan">Perempuan</option>
                  <option value="Laki-laki">Laki-laki</option>
                </select>
              </label>

              <label className="flex flex-col gap-xs">
                <span className="font-label text-caption text-text-secondary">Status Pemantauan</span>
                <select
                  aria-label="Filter Status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full h-[44px] pl-md pr-3xl rounded bg-background border border-border text-body-md text-text-primary focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
                >
                  <option value="all">Semua Status</option>
                  <option value="Normal">Normal</option>
                  <option value="Perlu Pemantauan">Perlu Pemantauan</option>
                  <option value="Perlu Tindak Lanjut">Perlu Tindak Lanjut</option>
                </select>
              </label>

              <label className="flex flex-col gap-xs">
                <span className="font-label text-caption text-text-secondary">Status Vaksinasi</span>
                <select
                  aria-label="Filter Status Vaksin"
                  value={vaccineFilter}
                  onChange={(e) => {
                    setVaccineFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full h-[44px] pl-md pr-3xl rounded bg-background border border-border text-body-md text-text-primary focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
                >
                  <option value="all">Semua Vaksin</option>
                  <option value="Sudah">Sudah Vaksin</option>
                  <option value="Belum">Belum Vaksin</option>
                </select>
              </label>
            </div>

            {activeFilterCount > 0 && (
              <div className="flex justify-end pt-sm">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-xs text-caption font-semibold text-primary-dark hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Semua Filter</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Toddlers Table */}
      <section className="bg-surface border border-border rounded-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-soft-mint border-b border-border">
              <tr>
                <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary">
                  No
                </th>
                <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary">
                  Balita
                </th>
                <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary">
                  ID Balita
                </th>
                <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary">
                  Tgl Lahir / Usia
                </th>
                <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary">
                  Gender
                </th>
                <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary">
                  Orang Tua &amp; WhatsApp
                </th>
                <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary">
                  Vaksin
                </th>
                <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary">
                  Status
                </th>
                <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-surface">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-lg py-3xl text-center text-body-md text-text-secondary">
                    Tidak ada data balita yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                paginated.map((child, idx) => {
                  const badge = getMonitoringStatusBadge(child.status);
                  const avatarTone =
                    child.status === 'Perlu Tindak Lanjut'
                      ? 'bg-danger-container text-on-danger-container'
                      : child.status === 'Perlu Pemantauan'
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-primary-light text-on-primary-light';

                  return (
                    <tr key={child.id} className="hover:bg-soft-mint transition-colors">
                      <td className="px-lg py-md text-body-md text-text-secondary tabular-nums">
                        {(safePage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="px-lg py-md">
                        <div className="flex items-center gap-sm">
                          {child.photo ? (
                            <img
                              src={child.photo}
                              alt={child.name}
                              className="w-9 h-9 rounded-full object-cover border border-border"
                            />
                          ) : (
                            <div
                              className={`w-9 h-9 rounded-full ${avatarTone} flex items-center justify-center font-label text-label-sm shrink-0`}
                            >
                              {child.initials}
                            </div>
                          )}
                          <span className="text-body-md font-semibold text-text-primary">{child.name}</span>
                        </div>
                      </td>
                      <td className="px-lg py-md text-body-md text-text-secondary tabular-nums">
                        {child.id}
                      </td>
                      <td className="px-lg py-md text-body-md text-text-primary">
                        {child.birthDateLabel} ({child.ageMonths} bln)
                      </td>
                      <td className="px-lg py-md text-body-md text-text-secondary">{child.gender}</td>
                      <td className="px-lg py-md">
                        <p className="text-body-md text-text-primary">{child.motherName}</p>
                        <p className="text-caption text-text-secondary tabular-nums">{child.motherWa}</p>
                      </td>
                      <td className="px-lg py-md">
                        <StatusBadge
                          tone={child.vaccineStatus === 'Sudah' ? 'success' : 'warning'}
                          icon={child.vaccineStatus === 'Sudah' ? 'check' : 'warning'}
                        >
                          {child.vaccineStatus === 'Sudah' ? 'Sudah' : 'Belum'}
                        </StatusBadge>
                      </td>
                      <td className="px-lg py-md">
                        <StatusBadge tone={badge.tone} icon={badge.icon}>
                          {child.status}
                        </StatusBadge>
                      </td>
                      <td className="px-lg py-md">
                        <div className="flex items-center gap-md">
                          <Link
                            to={`/petugas/balita/${child.id}`}
                            className="font-label text-label-sm text-primary-dark hover:underline"
                          >
                            Detail
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal(child)}
                            className="font-label text-label-sm text-text-secondary hover:text-text-primary"
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-xl py-md border-t border-border flex flex-wrap items-center justify-between gap-md bg-surface">
          <span className="text-caption text-text-secondary">
            Menampilkan {paginated.length} dari {filtered.length} balita (total terdaftar simulasi: {137 + toddlers.length})
          </span>
          <div className="flex items-center gap-sm">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-md py-xs rounded border border-border text-label-sm text-text-secondary disabled:opacity-40"
            >
              Sebelumnya
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setPage(num)}
                className={`px-md py-xs rounded text-label-sm ${
                  num === safePage
                    ? 'bg-primary-dark text-on-primary-dark'
                    : 'border border-border text-text-primary'
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-md py-xs rounded border border-border text-label-sm text-text-primary disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </section>

      {/* Modal Tambah / Edit Data Balita */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingChild ? `Edit Data Balita (${editingChild.id})` : 'Tambah Data Balita Baru'}
        description="Lengkapi identitas balita dan nomor WhatsApp orang tua untuk integrasi Kartu KMS Pintar."
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-[44px] px-xl rounded border border-border text-text-primary font-label text-label-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-balita"
              className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-lg hover:opacity-90"
            >
              {editingChild ? 'Simpan Perubahan' : 'Simpan Data Balita'}
            </button>
          </>
        }
      >
        {formError && (
          <div className="mb-md bg-danger-container border border-danger rounded p-md text-caption text-on-danger-container">
            {formError}
          </div>
        )}
        <form id="form-balita" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-lg">
          <label className="flex flex-col gap-xs sm:col-span-2">
            <span className="font-label text-label-sm text-text-primary">Nama Lengkap Balita</span>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Alya Putri"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">NIK / Identitas Anak</span>
            <input
              type="text"
              value={form.nik}
              onChange={(e) => setForm({ ...form, nik: e.target.value })}
              placeholder="3311000000000001"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Tanggal Lahir</span>
            <input
              type="date"
              value={form.birthDate}
              onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Jenis Kelamin</span>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="h-[44px] px-md rounded border border-border text-body-md"
            >
              <option value="Perempuan">Perempuan</option>
              <option value="Laki-laki">Laki-laki</option>
            </select>
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Nomor Kartu KMS (NFC/QR)</span>
            <input
              type="text"
              value={form.kmsToken}
              onChange={(e) => setForm({ ...form, kmsToken: e.target.value })}
              placeholder="KMS-NGD-015"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Nama Ibu</span>
            <input
              type="text"
              required
              value={form.motherName}
              onChange={(e) => setForm({ ...form, motherName: e.target.value })}
              placeholder="Siti Rahma"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Nomor WhatsApp Orang Tua</span>
            <input
              type="tel"
              value={form.motherWa}
              onChange={(e) => setForm({ ...form, motherWa: e.target.value })}
              placeholder="+62 813-xxxx-xxxx"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs sm:col-span-2">
            <span className="font-label text-label-sm text-text-primary">Alamat Lengkap</span>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Desa Ngadijayan RT 02/RW 01, Kec. Kartasura"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Status Vaksinasi</span>
            <select
              value={form.vaccineStatus}
              onChange={(e) => setForm({ ...form, vaccineStatus: e.target.value })}
              className="h-[44px] px-md rounded border border-border text-body-md bg-surface"
            >
              <option value="Sudah">Sudah Vaksin</option>
              <option value="Belum">Belum Vaksin</option>
            </select>
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Catatan Vaksinasi</span>
            <input
              type="text"
              value={form.vaccineNotes}
              onChange={(e) => setForm({ ...form, vaccineNotes: e.target.value })}
              placeholder="Contoh: Imunisasi dasar lengkap"
              className="h-[44px] px-md rounded border border-border text-body-md"
            />
          </label>
        </form>
      </Modal>
      <GoogleSheetsSyncModal
        open={sheetsModalOpen}
        onClose={() => setSheetsModalOpen(false)}
        toddlersOverride={filtered}
      />
    </>
  );

  return <LayoutComp title="Data Balita Posyandu Lestari">{content}</LayoutComp>;
}

