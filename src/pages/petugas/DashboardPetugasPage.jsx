import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Baby,
  CheckCircle2,
  ScanLine,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PetugasLayout } from '../../layouts/PetugasLayout';
import { useLestari } from '../../context/LestariContext';
import { MONTHLY_CHECKUPS_CHART, formatIndonesianNumber } from '../../data/mockData';
import { StatusBadge, getMonitoringStatusBadge } from '../../components/ui/Badge';

const PERIODS = [
  { key: 'bulan', label: 'Bulan Ini', checked: 118, coverage: '83,1% cakupan Desember 2026', unchecked: 24 },
  { key: 'hari', label: 'Hari Ini', checked: 14, coverage: 'Sesi Posyandu pagi (08.00–11.30)', unchecked: 24 },
  { key: 'minggu', label: 'Minggu Ini', checked: 42, coverage: '29,5% dari total balita terdaftar', unchecked: 24 },
  { key: 'rentang', label: 'Rentang Tanggal', checked: 142, coverage: 'Akumulasi Juli – Desember 2026', unchecked: 0 },
];

export function DashboardPetugasPage() {
  const [activePeriod, setActivePeriod] = useState('bulan');
  const { toddlers, checkups, pendingValidationsCount } = useLestari();

  const periodData = PERIODS.find((p) => p.key === activePeriod) || PERIODS[0];

  const totalRegistered = 137 + toddlers.length; // 142 default with 5 detailed records
  const followUpCount = useMemo(
    () => 4 + toddlers.filter((t) => t.status === 'Perlu Tindak Lanjut').length,
    [toddlers]
  );

  const webCvPending = checkups.filter(
    (c) => c.isPreScreening && c.status !== 'Sudah Divalidasi' && c.status !== 'Ditolak'
  ).length;
  const iotPending = Math.max(0, pendingValidationsCount - webCvPending);

  return (
    <PetugasLayout title="Dashboard Bidan & Kader">
      {/* Period Filter & Quick Action */}
      <div className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-wrap items-center gap-sm">
          {PERIODS.map((p) => {
            const active = activePeriod === p.key;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => setActivePeriod(p.key)}
                className={`px-md py-xs rounded font-label text-label-sm transition-colors duration-state-change ${
                  active
                    ? 'bg-primary-dark text-on-primary-dark'
                    : 'bg-surface border border-border text-text-secondary hover:text-text-primary'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <Link
          to="/petugas/pemeriksaan"
          className="inline-flex items-center justify-center gap-sm h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-lg hover:opacity-90 transition-opacity"
        >
          <ScanLine className="w-4 h-4" aria-hidden="true" />
          <span>Mulai Pemeriksaan / Scan KMS</span>
        </Link>
      </div>

      {/* Summary Metric Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-xl">
        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-sm">
          <div className="flex items-center justify-between">
            <span className="text-body-md text-text-secondary">Total Balita Terdaftar</span>
            <div className="w-9 h-9 rounded bg-primary-light text-on-primary-light flex items-center justify-center">
              <Baby className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="font-headline text-headline-lg text-text-primary tabular-nums">{totalRegistered}</p>
          <span className="text-caption text-text-secondary">Desa Ngadijayan, Kartasura</span>
        </article>

        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-sm">
          <div className="flex items-center justify-between">
            <span className="text-body-md text-text-secondary">Diperiksa ({periodData.label})</span>
            <div className="w-9 h-9 rounded bg-success-container text-on-success-container flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="font-headline text-headline-lg text-text-primary tabular-nums">
            {periodData.checked}
          </p>
          <span className="text-caption text-on-success-container">{periodData.coverage}</span>
        </article>

        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-sm">
          <div className="flex items-center justify-between">
            <span className="text-body-md text-text-secondary">Menunggu Validasi</span>
            <div className="w-9 h-9 rounded bg-warning-container text-on-warning-container flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="font-headline text-headline-lg text-text-primary tabular-nums">
            {pendingValidationsCount}
          </p>
          <span className="text-caption text-on-warning-container">
            {iotPending} IoT Posyandu · {webCvPending} Web-CV
          </span>
        </article>

        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-sm">
          <div className="flex items-center justify-between">
            <span className="text-body-md text-text-secondary">Perlu Tindak Lanjut</span>
            <div className="w-9 h-9 rounded bg-danger-container text-on-danger-container flex items-center justify-center">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="font-headline text-headline-lg text-text-primary tabular-nums">{followUpCount}</p>
          <span className="text-caption text-on-danger-container">
            {periodData.unchecked} balita belum diperiksa
          </span>
        </article>
      </section>

      {/* Charts & Distribution Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
        {/* Monthly Checkups Bar Chart */}
        <article className="lg:col-span-7 bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-title text-title-lg text-text-primary">Pemeriksaan Bulanan (2026)</h2>
              <p className="text-caption text-text-secondary">
                Jumlah balita yang ditimbang dan diukur per bulan (Data Simulasi)
              </p>
            </div>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_CHECKUPS_CHART} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EBE7" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#67756D' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#67756D' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#F2FAF5' }}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E5EBE7',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value} balita`, 'Diperiksa']}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={42}>
                  {MONTHLY_CHECKUPS_CHART.map((entry) => (
                    <Cell
                      key={entry.month}
                      fill={entry.month === 'Des' ? '#17634D' : '#E8F5EE'}
                      stroke={entry.month === 'Des' ? '#17634D' : '#2E8B68'}
                      strokeOpacity={entry.month === 'Des' ? 1 : 0.25}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Status Gizi Distribution */}
        <article className="lg:col-span-5 bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col justify-between gap-lg">
          <div>
            <h2 className="font-title text-title-lg text-text-primary">Distribusi Status Pemantauan</h2>
            <p className="text-caption text-text-secondary">
              Berdasarkan data tervalidasi bulan Desember 2026
            </p>
          </div>

          <div className="flex flex-col gap-md">
            <div className="flex flex-col gap-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-xs text-body-md font-medium text-text-primary">
                  <CheckCircle2 className="w-4 h-4 text-primary-dark" aria-hidden="true" />
                  Normal
                </span>
                <span className="font-label text-label-lg text-text-primary tabular-nums">
                  121 balita (85%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-background overflow-hidden">
                <div className="h-full bg-primary-dark rounded-full w-[85%]" />
              </div>
            </div>

            <div className="flex flex-col gap-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-xs text-body-md font-medium text-text-primary">
                  <AlertTriangle className="w-4 h-4 text-on-warning-container" aria-hidden="true" />
                  Waspada / Perlu Pemantauan
                </span>
                <span className="font-label text-label-lg text-text-primary tabular-nums">
                  16 balita (11%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-background overflow-hidden">
                <div className="h-full bg-warning rounded-full w-[11%]" />
              </div>
            </div>

            <div className="flex flex-col gap-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-xs text-body-md font-medium text-text-primary">
                  <AlertCircle className="w-4 h-4 text-on-danger-container" aria-hidden="true" />
                  Perlu Tindak Lanjut
                </span>
                <span className="font-label text-label-lg text-text-primary tabular-nums">
                  {followUpCount} balita (4%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-background overflow-hidden">
                <div className="h-full bg-danger rounded-full w-[4%]" />
              </div>
            </div>
          </div>

          <p className="text-caption text-text-secondary">
            * Hasil perhitungan Z-score mengacu pada Permenkes RI No. 2 Tahun 2020 sebagai alat bantu pemantauan.
          </p>
        </article>
      </section>

      {/* Recent Checkups Table */}
      <section className="flex flex-col gap-md">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-lg text-text-primary">
            Pemeriksaan Terbaru &amp; Antrean Validasi
          </h2>
          <Link to="/petugas/validasi" className="font-label text-label-lg text-primary-dark hover:underline">
            Lihat Semua Validasi
          </Link>
        </div>

        <div className="bg-surface border border-border rounded-card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-soft-mint border-b border-border">
                <tr>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    ID Balita
                  </th>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Nama Balita
                  </th>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Orang Tua
                  </th>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Berat / Tinggi
                  </th>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Sumber
                  </th>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-lg py-md font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {checkups.slice(0, 6).map((item) => {
                  const badge = getMonitoringStatusBadge(item.status);
                  const needsAction =
                    item.status === 'Menunggu Validasi' || item.status === 'Perlu Validasi Posyandu';
                  return (
                    <tr key={item.id} className="hover:bg-soft-mint transition-colors">
                      <td className="px-lg py-md text-body-md text-text-secondary tabular-nums">
                        {item.childId}
                      </td>
                      <td className="px-lg py-md text-body-md font-semibold text-text-primary">
                        {item.childName}
                      </td>
                      <td className="px-lg py-md text-body-md text-text-secondary">{item.motherName}</td>
                      <td className="px-lg py-md text-body-md text-text-primary tabular-nums">
                        {item.weightKg ? `${formatIndonesianNumber(item.weightKg)} kg` : '-'} /{' '}
                        {formatIndonesianNumber(item.heightCm)} cm
                        {item.isPreScreening ? ' (Est.)' : ''}
                      </td>
                      <td className="px-lg py-md text-body-md text-text-secondary">{item.source}</td>
                      <td className="px-lg py-md">
                        <StatusBadge tone={badge.tone} icon={badge.icon}>
                          {item.status}
                        </StatusBadge>
                      </td>
                      <td className="px-lg py-md">
                        {needsAction ? (
                          <Link
                            to={`/petugas/validasi?id=${item.id}`}
                            className="font-label text-label-sm text-primary-dark hover:underline"
                          >
                            {item.isPreScreening ? 'Tinjau' : 'Validasi'}
                          </Link>
                        ) : (
                          <Link
                            to={`/petugas/balita/${item.childId}`}
                            className="font-label text-label-sm text-primary-dark hover:underline"
                          >
                            Detail
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </PetugasLayout>
  );
}

