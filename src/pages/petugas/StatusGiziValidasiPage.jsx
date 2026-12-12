import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { PetugasLayout } from '../../layouts/PetugasLayout';
import { useLestari } from '../../context/LestariContext';
import { StatusBadge, getMonitoringStatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatIndonesianNumber } from '../../data/mockData';

export function StatusGiziValidasiPage() {
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('id');

  const {
    checkups,
    toddlers,
    pendingValidationsCount,
    validateCheckup,
    updateCheckupAction,
  } = useLestari();

  const [selectedId, setSelectedId] = useState(initialId || checkups[0]?.id);
  const [officerNote, setOfficerNote] = useState('');
  const [banner, setBanner] = useState('');

  // Modal states
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editWeight, setEditWeight] = useState('');
  const [editHeight, setEditHeight] = useState('');
  const [editHeadCirc, setEditHeadCirc] = useState('');
  const [editWaistCirc, setEditWaistCirc] = useState('');
  const [editVaccineStatus, setEditVaccineStatus] = useState('Belum');
  const [editVaccineNotes, setEditVaccineNotes] = useState('');
  const [editReason, setEditReason] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const activeCheckup = useMemo(
    () => checkups.find((c) => c.id === selectedId) || checkups[0],
    [checkups, selectedId]
  );

  const activeChild = useMemo(
    () => toddlers.find((t) => t.id === activeCheckup?.childId),
    [toddlers, activeCheckup]
  );

  const handleValidate = () => {
    if (!activeCheckup) return;
    validateCheckup(
      activeCheckup.id,
      officerNote.trim() ||
        'Hasil pengukuran sesuai pemantauan Posyandu Lestari. Lanjutkan asupan gizi seimbang.'
    );
    setBanner(
      `Hasil ${activeCheckup.childName} (${activeCheckup.childId}) telah divalidasi dan dikirimkan ke dashboard serta WhatsApp pribadi Ibu ${activeCheckup.motherName} (Mode Simulasi).`
    );
    setOfficerNote('');
  };

  const handleRequestRemeasure = () => {
    if (!activeCheckup) return;
    updateCheckupAction(activeCheckup.id, 'Minta Pengukuran Ulang', {
      reason: 'Petugas meminta pengukuran ulang antropometri di Posyandu.',
    });
    setBanner(`Permintaan pengukuran ulang untuk ${activeCheckup.childName} telah dicatat.`);
  };

  const openEditModal = () => {
    if (!activeCheckup) return;
    setEditWeight(activeCheckup.weightKg ?? '');
    setEditHeight(activeCheckup.heightCm ?? '');
    setEditHeadCirc(activeCheckup.headCircCm ?? '');
    setEditWaistCirc(activeCheckup.waistCircCm ?? '');
    setEditVaccineStatus(activeCheckup.vaccineStatus || activeChild?.vaccineStatus || 'Belum');
    setEditVaccineNotes(activeCheckup.vaccineNotes || activeChild?.vaccineNotes || '');
    setEditReason('');
    setEditModalOpen(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editReason.trim()) return;
    updateCheckupAction(activeCheckup.id, 'Menunggu Validasi', {
      weightKg: editWeight !== '' ? Number(editWeight) : null,
      heightCm: editHeight !== '' ? Number(editHeight) : activeCheckup.heightCm,
      headCircCm: editHeadCirc !== '' ? Number(editHeadCirc) : null,
      waistCircCm: editWaistCirc !== '' ? Number(editWaistCirc) : null,
      vaccineStatus: editVaccineStatus,
      vaccineNotes: editVaccineNotes.trim(),
      reason: `Diedit petugas: ${editReason.trim()}`,
    });
    setEditModalOpen(false);
    setBanner(`Data pengukuran ${activeCheckup.childName} berhasil diperbarui dengan catatan alasan.`);
  };

  const handleReject = () => {
    updateCheckupAction(activeCheckup.id, 'Ditolak', {
      reason: rejectReason.trim() || 'Data tidak valid / memerlukan verifikasi langsung.',
    });
    setRejectModalOpen(false);
    setRejectReason('');
    setBanner(`Data pemeriksaan ${activeCheckup.childName} telah ditolak.`);
  };

  const renderIndexCard = (label, idxObj) => {
    const iconType =
      idxObj.tone === 'danger'
        ? 'danger'
        : idxObj.tone === 'warning'
        ? 'warning'
        : idxObj.tone === 'neutral'
        ? 'info'
        : 'check';

    return (
      <article className="bg-soft-mint border border-border rounded-card p-lg flex flex-col gap-sm">
        <span className="font-label text-label-sm text-text-secondary">{label}</span>
        <p className="font-headline text-headline-md text-text-primary tabular-nums">
          Z-score: {idxObj.value}
        </p>
        <StatusBadge tone={idxObj.tone} icon={iconType} className="self-start">
          {idxObj.category}
        </StatusBadge>
      </article>
    );
  };

  return (
    <PetugasLayout
      title="Status Gizi & Validasi Pemeriksaan"
      headerRight={
        <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
          {pendingValidationsCount} Data Menunggu Validasi
        </span>
      }
    >
      {banner && (
        <div className="bg-success-container border border-primary rounded-card p-lg flex items-center gap-md text-on-success-container">
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="font-label text-label-lg">{banner}</span>
        </div>
      )}

      {/* Queue Selector */}
      <section className="flex flex-col gap-sm">
        <h2 className="font-label text-label-lg text-text-secondary">Antrean Data Pemeriksaan</h2>
        {checkups.length === 0 ? (
          <div className="bg-surface border border-border rounded-card p-2xl text-center flex flex-col items-center gap-sm">
            <p className="font-title text-title-md text-text-primary">Belum Ada Antrean Validasi</p>
            <p className="text-body-md text-text-secondary">
              Data pemeriksaan baru dari menu Pemeriksaan &amp; Scan KMS atau Web-CV Ibu akan otomatis muncul di sini untuk divalidasi Bidan.
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-sm overflow-x-auto pb-xs">
            {checkups.map((item) => {
              const active = item.id === activeCheckup?.id;
              const badge = getMonitoringStatusBadge(item.status);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setBanner('');
                  }}
                  className={`px-lg py-sm rounded-card border text-left flex items-center gap-sm shrink-0 transition-colors ${
                    active
                      ? 'bg-primary-light border-primary text-on-primary-light'
                      : 'bg-surface border-border text-text-primary hover:bg-soft-mint'
                  }`}
                >
                  <div>
                    <p className="font-label text-label-sm font-semibold">{item.childName}</p>
                    <p className="text-caption text-text-secondary">{item.source}</p>
                  </div>
                  <StatusBadge tone={badge.tone} icon={badge.icon}>
                    {item.status}
                  </StatusBadge>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {activeCheckup && (
        <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
          <div className="flex flex-wrap items-center justify-between gap-md pb-md border-b border-border">
            <div className="flex items-center gap-md">
              {activeChild?.photo ? (
                <img
                  src={activeChild.photo}
                  alt={activeCheckup.childName}
                  className="w-12 h-12 rounded-full object-cover border border-border"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-primary-light text-on-primary-light flex items-center justify-center font-label text-label-lg">
                  {activeChild?.initials || 'BL'}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-sm">
                  <h2 className="font-headline text-headline-sm text-text-primary">
                    {activeCheckup.childName} ({activeCheckup.childId})
                  </h2>
                  {activeCheckup.isPreScreening && (
                    <StatusBadge tone="info" icon="camera">
                      Hasil Pre-Screening Mandiri — Perlu Validasi Posyandu
                    </StatusBadge>
                  )}
                </div>
                <p className="text-body-md text-text-secondary">
                  Sumber: {activeCheckup.source} · {activeCheckup.date} · Pemeriksa: {activeCheckup.examiner}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-md w-full xl:w-auto pt-sm xl:pt-0">
              <div className="bg-background border border-border rounded px-md py-sm">
                <p className="text-caption text-text-secondary">Berat Badan</p>
                <p className="font-headline text-title-lg text-text-primary tabular-nums">
                  {activeCheckup.weightKg ? `${formatIndonesianNumber(activeCheckup.weightKg)} kg` : 'Belum diukur'}
                </p>
              </div>
              <div className="bg-background border border-border rounded px-md py-sm">
                <p className="text-caption text-text-secondary">Tinggi Badan</p>
                <p className="font-headline text-title-lg text-text-primary tabular-nums">
                  {formatIndonesianNumber(activeCheckup.heightCm)} cm
                </p>
              </div>
              <div className="bg-background border border-border rounded px-md py-sm">
                <p className="text-caption text-text-secondary">Lingkar Kepala</p>
                <p className="font-headline text-title-lg text-text-primary tabular-nums">
                  {activeCheckup.headCircCm ? `${formatIndonesianNumber(activeCheckup.headCircCm)} cm` : '—'}
                </p>
              </div>
              <div className="bg-background border border-border rounded px-md py-sm">
                <p className="text-caption text-text-secondary">Lingkar Perut</p>
                <p className="font-headline text-title-lg text-text-primary tabular-nums">
                  {activeCheckup.waistCircCm ? `${formatIndonesianNumber(activeCheckup.waistCircCm)} cm` : '—'}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1 bg-background border border-border rounded px-md py-sm flex flex-col justify-between gap-xs">
                <p className="text-caption text-text-secondary">Status Vaksin</p>
                <StatusBadge
                  tone={(activeCheckup.vaccineStatus || activeChild?.vaccineStatus) === 'Sudah' ? 'success' : 'warning'}
                  icon={(activeCheckup.vaccineStatus || activeChild?.vaccineStatus) === 'Sudah' ? 'check' : 'warning'}
                  className="self-start"
                >
                  {(activeCheckup.vaccineStatus || activeChild?.vaccineStatus) === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin'}
                </StatusBadge>
              </div>
            </div>
          </div>

          {(activeCheckup.vaccineNotes || activeChild?.vaccineNotes) && (
            <div className="bg-soft-mint border border-border rounded px-md py-sm text-caption text-text-secondary">
              <strong className="text-text-primary">Catatan Vaksinasi:</strong>{' '}
              {activeCheckup.vaccineNotes || activeChild?.vaccineNotes}
            </div>
          )}

          {/* 3 Indeks Antropometri Permenkes RI No. 2 Tahun 2020 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
            {renderIndexCard('BB/U (Berat Badan / Umur)', activeCheckup.zScore.bbU)}
            {renderIndexCard('PB/U atau TB/U (Tinggi / Umur)', activeCheckup.zScore.tbU)}
            {renderIndexCard('BB/PB atau BB/TB', activeCheckup.zScore.bbTb)}
          </div>

          {/* Catatan Petugas untuk Orang Tua */}
          <div className="flex flex-col gap-xs">
            <label htmlFor="validator-note" className="font-label text-label-sm text-text-primary">
              Catatan Bidan / Petugas (ditampilkan di Dashboard Ibu &amp; WhatsApp)
            </label>
            <textarea
              id="validator-note"
              rows={2}
              value={officerNote}
              onChange={(e) => setOfficerNote(e.target.value)}
              placeholder={
                activeCheckup.note ||
                'Contoh: Pertumbuhan baik. Lanjutkan MPASI bergizi seimbang berbasis protein hewani lokal.'
              }
              className="w-full p-md rounded border border-border text-body-md focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
            />
          </div>

          <div className="bg-info-container border border-info rounded p-md flex items-start gap-sm text-on-info-container">
            <Info className="w-4 h-4 shrink-0 mt-xs" aria-hidden="true" />
            <p className="text-caption">
              Perhitungan merujuk tabel standar antropometri Permenkes RI Nomor 2 Tahun 2020 (nilai pada prototipe ini menggunakan simulasi lokal sebelum integrasi tabel LMS resmi di database Supabase). Hasil sistem adalah alat bantu pemantauan, bukan pengganti penilaian klinis tenaga kesehatan.
            </p>
          </div>

          {/* Validation Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-md pt-md border-t border-border">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex items-center gap-sm">
              <button
                type="button"
                onClick={handleRequestRemeasure}
                className="w-full lg:w-auto h-[44px] px-md sm:px-lg rounded border border-border text-text-primary font-label text-label-sm hover:bg-soft-mint"
              >
                Minta Pengukuran Ulang
              </button>
              <button
                type="button"
                onClick={openEditModal}
                className="w-full lg:w-auto h-[44px] px-md sm:px-lg rounded border border-border text-text-primary font-label text-label-sm hover:bg-soft-mint"
              >
                Edit Data dengan Alasan
              </button>
              <button
                type="button"
                onClick={() => setRejectModalOpen(true)}
                className="w-full lg:w-auto h-[44px] px-md sm:px-lg rounded bg-danger-container border border-danger text-on-danger-container font-label text-label-sm hover:opacity-90"
              >
                Tolak Data
              </button>
            </div>

            <button
              type="button"
              onClick={handleValidate}
              className="w-full lg:w-auto inline-flex items-center justify-center gap-sm h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm sm:text-label-lg hover:opacity-90"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Validasi &amp; Kirim Hasil ke Orang Tua</span>
            </button>
          </div>
        </section>
      )}

      {/* Modal Edit Data dengan Alasan */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Data Pengukuran dengan Alasan"
        description="Perubahan angka antropometri wajib mencantumkan alasan audit untuk keamanan rekam pertumbuhan."
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-edit-measure"
              className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm"
            >
              Simpan Koreksi
            </button>
          </>
        }
      >
        <form id="form-edit-measure" onSubmit={handleSaveEdit} className="flex flex-col gap-md">
          <div className="grid grid-cols-2 gap-md">
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-text-primary">Berat Badan (kg)</span>
              <input
                type="number"
                step="0.1"
                value={editWeight}
                onChange={(e) => setEditWeight(e.target.value)}
                className="h-[44px] px-md rounded border border-border text-body-md"
              />
            </label>
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-text-primary">Tinggi Badan (cm)</span>
              <input
                type="number"
                step="0.1"
                value={editHeight}
                onChange={(e) => setEditHeight(e.target.value)}
                className="h-[44px] px-md rounded border border-border text-body-md"
              />
            </label>
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-text-primary">Lingkar Kepala (cm)</span>
              <input
                type="number"
                step="0.1"
                value={editHeadCirc}
                onChange={(e) => setEditHeadCirc(e.target.value)}
                placeholder="45.5"
                className="h-[44px] px-md rounded border border-border text-body-md"
              />
            </label>
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-text-primary">Lingkar Perut (cm)</span>
              <input
                type="number"
                step="0.1"
                value={editWaistCirc}
                onChange={(e) => setEditWaistCirc(e.target.value)}
                placeholder="44.0"
                className="h-[44px] px-md rounded border border-border text-body-md"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-text-primary">Status Vaksinasi</span>
              <select
                value={editVaccineStatus}
                onChange={(e) => setEditVaccineStatus(e.target.value)}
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
                value={editVaccineNotes}
                onChange={(e) => setEditVaccineNotes(e.target.value)}
                placeholder="Jenis/jadwal imunisasi"
                className="h-[44px] px-md rounded border border-border text-body-md"
              />
            </label>
          </div>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Alasan Koreksi (Wajib)</span>
            <textarea
              required
              rows={3}
              value={editReason}
              onChange={(e) => setEditReason(e.target.value)}
              placeholder="Contoh: Koreksi setelah pengukuran ulang tinggi badan anak dalam posisi berdiri tegak."
              className="p-md rounded border border-border text-body-md"
            />
          </label>
        </form>
      </Modal>

      {/* Modal Konfirmasi Tolak Data */}
      <Modal
        open={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Konfirmasi Penolakan Data"
        description="Data yang ditolak tidak akan ditampilkan ke Dashboard Ibu dan dicatat pada log aktivitas."
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRejectModalOpen(false)}
              className="h-[44px] px-lg rounded border border-border text-text-primary font-label text-label-sm"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleReject}
              className="h-[44px] px-xl rounded bg-danger text-surface font-label text-label-sm"
            >
              Ya, Tolak Data
            </button>
          </>
        }
      >
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-sm text-text-primary">Alasan Penolakan</span>
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Contoh: Pembacaan sensor tidak stabil saat balita bergerak."
            className="p-md rounded border border-border text-body-md"
          />
        </label>
      </Modal>
    </PetugasLayout>
  );
}

