import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ClipboardPlus, Send } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PetugasLayout } from '../../layouts/PetugasLayout';
import { useLestari } from '../../context/LestariContext';
import { StatusBadge, getMonitoringStatusBadge } from '../../components/ui/Badge';
import { formatIndonesianNumber } from '../../data/mockData';

export function DetailBalitaPage() {
  const { id } = useParams();
  const { toddlers, addOfficerNote } = useLestari();
  const [activeTab, setActiveTab] = useState('grafik');
  const [newNote, setNewNote] = useState('');

  const child = toddlers.find((c) => c.id === id) || toddlers[0] || null;

  if (!child) {
    return (
      <PetugasLayout title="Profil & Pertumbuhan Balita">
        <section className="bg-surface border border-border rounded-card p-2xl shadow-sm text-center flex flex-col items-center gap-md">
          <h2 className="font-headline text-headline-sm text-text-primary">Belum Ada Data Balita</h2>
          <p className="text-body-md text-text-secondary max-w-md">
            Silakan tambahkan data balita terlebih dahulu pada menu Data Balita untuk melihat grafik dan riwayat pertumbuhannya.
          </p>
          <Link
            to="/petugas/balita"
            className="inline-flex items-center gap-sm h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
          >
            Buka Data Balita
          </Link>
        </section>
      </PetugasLayout>
    );
  }

  const badge = getMonitoringStatusBadge(child.status);

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    addOfficerNote(child.id, newNote);
    setNewNote('');
  };

  return (
    <PetugasLayout
      title="Profil & Pertumbuhan Balita"
      headerLeft={
        <Link
          to="/petugas/balita"
          className="inline-flex items-center gap-xs text-label-lg text-primary-dark hover:underline shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Kembali</span>
        </Link>
      }
      headerRight={
        <Link
          to={`/petugas/pemeriksaan?childId=${child.id}`}
          className="inline-flex items-center gap-sm h-[40px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
        >
          <ClipboardPlus className="w-4 h-4" aria-hidden="true" />
          <span>Ukur Sekarang</span>
        </Link>
      }
    >
      {/* Child Header Card */}
      <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-xl">
        <div className="flex items-center gap-lg">
          {child.photo ? (
            <img
              src={child.photo}
              alt={`Foto ${child.name}`}
              className="w-20 h-20 rounded-full object-cover border border-border"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-primary-light text-on-primary-light flex items-center justify-center font-headline text-headline-md shrink-0">
              {child.initials}
            </div>
          )}

          <div className="flex flex-col gap-xs">
            <div className="flex flex-wrap items-center gap-sm">
              <h2 className="font-headline text-headline-md text-text-primary">{child.name}</h2>
              <span className="px-md py-xs rounded-full bg-primary-light text-on-primary-light font-label text-label-sm tabular-nums">
                {child.id}
              </span>
              <StatusBadge tone={badge.tone} icon={badge.icon}>
                {child.status}
              </StatusBadge>
              <StatusBadge
                tone={child.vaccineStatus === 'Sudah' ? 'success' : 'warning'}
                icon={child.vaccineStatus === 'Sudah' ? 'check' : 'warning'}
              >
                {child.vaccineStatus === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin'}
              </StatusBadge>
            </div>
            <p className="text-body-md text-text-secondary">
              Lahir {child.birthDateLabel} ({child.ageMonths} bulan) · {child.gender} · Kartu KMS:{' '}
              {child.kmsToken}
            </p>
            <p className="text-body-md text-text-secondary">
              Ibu: {child.motherName} ({child.motherWa}) · {child.address}
            </p>
            <p className="text-caption text-text-secondary tabular-nums">
              LK terakhir: {child.lastHeadCircCm ? `${formatIndonesianNumber(child.lastHeadCircCm)} cm` : '—'} · LP terakhir:{' '}
              {child.lastWaistCircCm ? `${formatIndonesianNumber(child.lastWaistCircCm)} cm` : '—'}
              {child.vaccineNotes ? ` · Vaksin: ${child.vaccineNotes}` : ''}
            </p>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-sm overflow-x-auto pb-xs">
        {[
          { key: 'grafik', label: 'Grafik Pertumbuhan' },
          { key: 'riwayat', label: 'Riwayat Pengukuran' },
          { key: 'informasi', label: 'Informasi Anak' },
          { key: 'catatan', label: 'Catatan Petugas' },
        ].map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-lg py-sm rounded font-label text-label-sm whitespace-nowrap transition-colors ${
                active
                  ? 'bg-primary-dark text-on-primary-dark'
                  : 'bg-surface border border-border text-text-secondary hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panel: Grafik Pertumbuhan */}
      {activeTab === 'grafik' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-xl">
          <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
            <div>
              <h3 className="font-title text-title-lg text-text-primary">Grafik Berat Badan (kg)</h3>
              <p className="text-caption text-text-secondary">
                Riwayat 2026 · Terakhir: {formatIndonesianNumber(child.lastWeightKg)} kg
              </p>
            </div>
            {child.history.length === 0 ? (
              <p className="text-body-md text-text-secondary py-2xl text-center">
                Belum ada data pemeriksaan untuk ditampilkan pada grafik.
              </p>
            ) : (
              <div className="h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={child.history} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="4 4" stroke="#E5EBE7" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#67756D' }} axisLine={false} tickLine={false} />
                    <YAxis
                      domain={['dataMin - 0.5', 'dataMax + 0.5']}
                      tick={{ fontSize: 12, fill: '#67756D' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: '10px', border: '1px solid #E5EBE7', fontSize: '12px' }}
                      formatter={(val) => [`${formatIndonesianNumber(val)} kg`, 'Berat Badan']}
                    />
                    <Line
                      type="monotone"
                      dataKey="weight"
                      stroke="#2E8B68"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#17634D' }}
                      activeDot={{ r: 6, fill: '#2E8B68', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </article>

          <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
            <div>
              <h3 className="font-title text-title-lg text-text-primary">Grafik Tinggi Badan (cm)</h3>
              <p className="text-caption text-text-secondary">
                Riwayat 2026 · Terakhir: {formatIndonesianNumber(child.lastHeightCm)} cm
              </p>
            </div>
            {child.history.length === 0 ? (
              <p className="text-body-md text-text-secondary py-2xl text-center">
                Belum ada data pemeriksaan untuk ditampilkan pada grafik.
              </p>
            ) : (
              <div className="h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={child.history} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="4 4" stroke="#E5EBE7" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#67756D' }} axisLine={false} tickLine={false} />
                    <YAxis
                      domain={['dataMin - 1', 'dataMax + 1']}
                      tick={{ fontSize: 12, fill: '#67756D' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: '10px', border: '1px solid #E5EBE7', fontSize: '12px' }}
                      formatter={(val) => [`${formatIndonesianNumber(val)} cm`, 'Tinggi Badan']}
                    />
                    <Line
                      type="monotone"
                      dataKey="height"
                      stroke="#5B9BD5"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#164A7A' }}
                      activeDot={{ r: 6, fill: '#5B9BD5', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </article>
        </section>
      )}

      {/* Tab Panel: Riwayat Pengukuran */}
      {activeTab === 'riwayat' && (
        <section className="bg-surface border border-border rounded-card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-soft-mint border-b border-border">
                <tr>
                  <th className="px-lg py-md font-label text-label-sm text-text-secondary">Tanggal</th>
                  <th className="px-lg py-md font-label text-label-sm text-text-secondary">Berat Badan</th>
                  <th className="px-lg py-md font-label text-label-sm text-text-secondary">Tinggi Badan</th>
                  <th className="px-lg py-md font-label text-label-sm text-text-secondary">Lingkar Kepala</th>
                  <th className="px-lg py-md font-label text-label-sm text-text-secondary">Lingkar Perut</th>
                  <th className="px-lg py-md font-label text-label-sm text-text-secondary">Vaksin</th>
                  <th className="px-lg py-md font-label text-label-sm text-text-secondary">Pemeriksa</th>
                  <th className="px-lg py-md font-label text-label-sm text-text-secondary">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {child.history.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-lg py-2xl text-center text-body-md text-text-secondary">
                      Belum ada riwayat pemeriksaan.
                    </td>
                  </tr>
                ) : (
                  [...child.history].reverse().map((row, idx) => {
                    const rowBadge = getMonitoringStatusBadge(row.status);
                    const rowVaccine = row.vaccineStatus || child.vaccineStatus || 'Belum';
                    return (
                      <tr key={`${row.date}-${idx}`} className="hover:bg-soft-mint">
                        <td className="px-lg py-md text-body-md">{row.date}</td>
                        <td className="px-lg py-md text-body-md tabular-nums">
                          {formatIndonesianNumber(row.weight)} kg
                        </td>
                        <td className="px-lg py-md text-body-md tabular-nums">
                          {formatIndonesianNumber(row.height)} cm
                        </td>
                        <td className="px-lg py-md text-body-md tabular-nums">
                          {row.headCirc ? `${formatIndonesianNumber(row.headCirc)} cm` : '—'}
                        </td>
                        <td className="px-lg py-md text-body-md tabular-nums">
                          {row.waistCirc ? `${formatIndonesianNumber(row.waistCirc)} cm` : '—'}
                        </td>
                        <td className="px-lg py-md">
                          <StatusBadge
                            tone={rowVaccine === 'Sudah' ? 'success' : 'warning'}
                            icon={rowVaccine === 'Sudah' ? 'check' : 'warning'}
                          >
                            {rowVaccine}
                          </StatusBadge>
                        </td>
                        <td className="px-lg py-md text-body-md">{row.examiner}</td>
                        <td className="px-lg py-md">
                          <StatusBadge tone={rowBadge.tone} icon={rowBadge.icon}>
                            {row.status}
                          </StatusBadge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab Panel: Informasi Anak */}
      {activeTab === 'informasi' && (
        <section className="bg-surface border border-border rounded-card p-xl shadow-sm grid grid-cols-1 md:grid-cols-2 gap-lg">
          <div>
            <p className="text-caption text-text-secondary">Berat Lahir</p>
            <p className="text-body-md font-semibold">{formatIndonesianNumber(child.birthWeightKg)} kg</p>
          </div>
          <div>
            <p className="text-caption text-text-secondary">Panjang Lahir</p>
            <p className="text-body-md font-semibold">{formatIndonesianNumber(child.birthLengthCm)} cm</p>
          </div>
          <div>
            <p className="text-caption text-text-secondary">Lingkar Kepala Terakhir</p>
            <p className="text-body-md font-semibold tabular-nums">
              {child.lastHeadCircCm ? `${formatIndonesianNumber(child.lastHeadCircCm)} cm` : 'Belum diukur'}
            </p>
          </div>
          <div>
            <p className="text-caption text-text-secondary">Lingkar Perut Terakhir</p>
            <p className="text-body-md font-semibold tabular-nums">
              {child.lastWaistCircCm ? `${formatIndonesianNumber(child.lastWaistCircCm)} cm` : 'Belum diukur'}
            </p>
          </div>
          <div>
            <p className="text-caption text-text-secondary">Status Vaksinasi / Imunisasi</p>
            <div className="mt-xs flex flex-wrap items-center gap-sm">
              <StatusBadge
                tone={child.vaccineStatus === 'Sudah' ? 'success' : 'warning'}
                icon={child.vaccineStatus === 'Sudah' ? 'check' : 'warning'}
              >
                {child.vaccineStatus === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin'}
              </StatusBadge>
              {child.vaccineNotes && (
                <span className="text-caption text-text-secondary">{child.vaccineNotes}</span>
              )}
            </div>
          </div>
          <div>
            <p className="text-caption text-text-secondary">Nama Ibu / Wali</p>
            <p className="text-body-md font-semibold">{child.motherName}</p>
          </div>
          <div>
            <p className="text-caption text-text-secondary">Nomor Kartu KMS</p>
            <p className="text-body-md font-semibold">
              {child.kmsToken} ({child.kmsActive ? 'Aktif' : 'Nonaktif'})
            </p>
          </div>
          <div>
            <p className="text-caption text-text-secondary">NIK Anak</p>
            <p className="text-body-md font-semibold tabular-nums">{child.nik || '-'}</p>
          </div>
          <div>
            <p className="text-caption text-text-secondary">Alamat</p>
            <p className="text-body-md font-semibold">{child.address}</p>
          </div>
        </section>
      )}

      {/* Tab Panel: Catatan Petugas */}
      {activeTab === 'catatan' && (
        <section className="flex flex-col gap-lg">
          <form
            onSubmit={handleAddNote}
            className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-md"
          >
            <label className="font-label text-label-lg text-text-primary">
              Tambahkan Catatan Pemantauan Petugas
            </label>
            <textarea
              rows={3}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Tulis saran gizi, tindak lanjut, atau observasi pertumbuhan balita..."
              className="w-full p-md rounded border border-border text-body-md focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-sm h-[40px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
              >
                <Send className="w-4 h-4" />
                <span>Simpan Catatan</span>
              </button>
            </div>
          </form>

          {child.notes.length === 0 ? (
            <div className="bg-surface border border-border rounded-card p-xl text-body-md text-text-secondary">
              Belum ada catatan petugas untuk balita ini.
            </div>
          ) : (
            child.notes.map((n) => (
              <article
                key={n.id}
                className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-sm"
              >
                <p className="text-body-md text-text-primary">{n.text}</p>
                <span className="text-caption text-text-secondary">
                  Dicatat oleh {n.author} · {n.date}
                </span>
              </article>
            ))
          )}
        </section>
      )}
    </PetugasLayout>
  );
}

