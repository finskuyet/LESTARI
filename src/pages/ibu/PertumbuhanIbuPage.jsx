import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { IbuLayout } from '../../layouts/IbuLayout';
import { useLestari } from '../../context/LestariContext';
import { formatIndonesianNumber } from '../../data/mockData';

export function PertumbuhanIbuPage() {
  const { currentUser, toddlers } = useLestari();
  const [chartType, setChartType] = useState('weight'); // 'weight' | 'height'
  const [downloadedMsg, setDownloadedMsg] = useState('');

  const child =
    toddlers.find((t) => t.id === (currentUser?.childId || '')) || toddlers[0] || null;

  if (!child) {
    return (
      <IbuLayout title="Pertumbuhan Anak" showBack>
        <section className="bg-surface border border-border rounded-card p-xl shadow-sm text-center flex flex-col items-center gap-sm">
          <h2 className="font-headline text-headline-sm text-text-primary">
            Belum Ada Riwayat Pertumbuhan
          </h2>
          <p className="text-body-md text-text-secondary">
            Data pertumbuhan akan tampil otomatis setelah Bidan/Kader mendaftarkan balita Anda dan memvalidasi hasil pemeriksaan di Posyandu.
          </p>
          <Link
            to="/ibu"
            className="mt-xs inline-flex items-center justify-center h-[42px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm"
          >
            Kembali ke Beranda Ibu
          </Link>
        </section>
      </IbuLayout>
    );
  }

  const weightDiff =
    child.lastWeightKg && child.prevWeightKg
      ? Number((child.lastWeightKg - child.prevWeightKg).toFixed(1))
      : null;

  const latestNote =
    child.notes?.[0]?.text ||
    'Pertumbuhan baik. Lanjutkan makanan bergizi seimbang dan jadwal Posyandu bulan depan.';

  const handleDownloadSummary = () => {
    const summaryText = [
      'RINGKASAN PERTUMBUHAN BALITA — LESTARI POSYANDU NGADIJAYAN',
      `Nama Anak: ${child.name} (${child.id})`,
      `Usia: ${child.ageMonths} bulan (${child.gender})`,
      `Tanggal Pemeriksaan Terakhir: ${child.lastMeasuredDate}`,
      `Berat Badan: ${formatIndonesianNumber(child.lastWeightKg)} kg`,
      `Tinggi Badan: ${formatIndonesianNumber(child.lastHeightCm)} cm`,
      `Lingkar Kepala: ${child.lastHeadCircCm ? `${formatIndonesianNumber(child.lastHeadCircCm)} cm` : '-'}`,
      `Lingkar Perut: ${child.lastWaistCircCm ? `${formatIndonesianNumber(child.lastWaistCircCm)} cm` : '-'}`,
      `Status Vaksinasi: ${child.vaccineStatus === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin'}${child.vaccineNotes ? ` (${child.vaccineNotes})` : ''}`,
      `Status Pemantauan: ${child.status}`,
      `Catatan Petugas: ${latestNote}`,
    ].join('\n');

    const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ringkasan-pertumbuhan-${child.id.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloadedMsg('Ringkasan laporan pertumbuhan berhasil diunduh.');
    setTimeout(() => setDownloadedMsg(''), 3500);
  };

  return (
    <IbuLayout
      title="Pertumbuhan Anak"
      showBack
      rightBadge={
        <span className="px-md py-xs rounded-full bg-primary-light text-on-primary-light font-label text-label-sm">
          {child.name}
        </span>
      }
    >
      {downloadedMsg && (
        <div className="bg-success-container border border-primary rounded-card p-md text-caption font-medium text-on-success-container">
          {downloadedMsg}
        </div>
      )}

      {/* Penjelasan Sederhana */}
      <section className="bg-soft-mint border border-border rounded-card p-xl flex flex-col gap-sm">
        <p className="text-body-lg text-text-primary font-semibold">
          Berat badan anak pada pemeriksaan terakhir tercatat {formatIndonesianNumber(child.lastWeightKg)} kg.
        </p>
        <p className="text-body-md text-text-secondary">
          {weightDiff !== null
            ? `${weightDiff >= 0 ? 'Naik' : 'Turun'} ${formatIndonesianNumber(Math.abs(weightDiff))} kg dibanding bulan lalu (${formatIndonesianNumber(child.prevWeightKg)} kg). `
            : ''}
          Tinggi badan {child.name.split(' ')[0]} tercatat {formatIndonesianNumber(child.lastHeightCm, 0)} cm pada {child.lastMeasuredDate}.
        </p>
      </section>

      {/* Grafik Sederhana */}
      <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-md">
        <div className="flex items-center justify-between gap-sm">
          <h2 className="font-title text-title-lg text-text-primary">
            {chartType === 'weight' ? 'Grafik Berat Badan (kg)' : 'Grafik Tinggi Badan (cm)'}
          </h2>
          <div className="flex p-xs rounded bg-background border border-border gap-xs">
            <button
              type="button"
              onClick={() => setChartType('weight')}
              className={`px-sm py-xs rounded text-caption font-medium ${
                chartType === 'weight'
                  ? 'bg-primary-dark text-on-primary-dark'
                  : 'text-text-secondary'
              }`}
            >
              Berat
            </button>
            <button
              type="button"
              onClick={() => setChartType('height')}
              className={`px-sm py-xs rounded text-caption font-medium ${
                chartType === 'height'
                  ? 'bg-primary-dark text-on-primary-dark'
                  : 'text-text-secondary'
              }`}
            >
              Tinggi
            </button>
          </div>
        </div>

        <div className="h-[175px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={child.history} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE7" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#67756D' }} axisLine={false} tickLine={false} />
              <YAxis
                domain={['dataMin - 0.5', 'dataMax + 0.5']}
                tick={{ fontSize: 11, fill: '#67756D' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: '1px solid #E5EBE7', fontSize: '12px' }}
                formatter={(val) => [
                  `${formatIndonesianNumber(val)} ${chartType === 'weight' ? 'kg' : 'cm'}`,
                  chartType === 'weight' ? 'Berat Badan' : 'Tinggi Badan',
                ]}
              />
              <Line
                type="monotone"
                dataKey={chartType}
                stroke={chartType === 'weight' ? '#2E8B68' : '#5B9BD5'}
                strokeWidth={3}
                dot={{ r: 4, fill: chartType === 'weight' ? '#17634D' : '#164A7A' }}
                activeDot={{ r: 6, stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Hasil Pemeriksaan Terbaru */}
      <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-md">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-lg text-text-primary">Hasil Pemeriksaan Terbaru</h2>
          <span className="text-caption text-text-secondary">{child.lastMeasuredDate}</span>
        </div>

        <div className="flex flex-col gap-sm">
          <div className="flex items-center justify-between py-xs border-b border-border">
            <span className="text-body-md text-text-secondary">Berat Badan menurut Umur (BB/U)</span>
            <span className="px-md py-xs rounded-full bg-success-container text-on-success-container text-label-sm">
              Normal
            </span>
          </div>
          <div className="flex items-center justify-between py-xs border-b border-border">
            <span className="text-body-md text-text-secondary">Tinggi Badan menurut Umur (TB/U)</span>
            <span className="px-md py-xs rounded-full bg-success-container text-on-success-container text-label-sm">
              Normal
            </span>
          </div>
          <div className="flex items-center justify-between py-xs border-b border-border">
            <span className="text-body-md text-text-secondary">Berat menurut Tinggi (BB/TB)</span>
            <span className="px-md py-xs rounded-full bg-success-container text-on-success-container text-label-sm">
              Gizi Baik
            </span>
          </div>
          <div className="flex items-center justify-between py-xs border-b border-border">
            <span className="text-body-md text-text-secondary">Lingkar Kepala (LK)</span>
            <span className="font-label text-label-lg text-text-primary tabular-nums">
              {child.lastHeadCircCm ? `${formatIndonesianNumber(child.lastHeadCircCm)} cm` : 'Belum diukur'}
            </span>
          </div>
          <div className="flex items-center justify-between py-xs border-b border-border">
            <span className="text-body-md text-text-secondary">Lingkar Perut (LP)</span>
            <span className="font-label text-label-lg text-text-primary tabular-nums">
              {child.lastWaistCircCm ? `${formatIndonesianNumber(child.lastWaistCircCm)} cm` : 'Belum diukur'}
            </span>
          </div>
          <div className="flex items-center justify-between py-xs">
            <span className="text-body-md text-text-secondary">Status Vaksinasi</span>
            <span
              className={`px-md py-xs rounded-full text-label-sm ${
                child.vaccineStatus === 'Sudah'
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {child.vaccineStatus === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin'}
            </span>
          </div>
          {child.vaccineNotes && (
            <p className="text-caption text-text-secondary pt-xs">
              Catatan Vaksin: {child.vaccineNotes}
            </p>
          )}
        </div>

        <div className="bg-soft-mint rounded p-md flex flex-col gap-xs">
          <span className="font-label text-label-sm text-text-primary">Catatan Petugas Posyandu:</span>
          <p className="text-body-md text-text-secondary">{latestNote}</p>
        </div>

        <div className="flex items-center gap-xs text-on-success-container">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="text-caption font-medium">
            Data telah divalidasi oleh petugas Posyandu ({child.lastValidatedBy}).
          </span>
        </div>

        <div className="grid grid-cols-2 gap-sm pt-sm">
          <button
            type="button"
            onClick={handleDownloadSummary}
            className="h-[44px] rounded border border-border text-primary-dark font-label text-label-sm hover:bg-soft-mint"
          >
            Unduh Laporan
          </button>
          <Link
            to="/ibu/whatsapp"
            className="h-[44px] rounded bg-primary-dark text-on-primary-dark font-label text-label-sm flex items-center justify-center hover:opacity-90"
          >
            Hubungi Petugas
          </Link>
        </div>
      </section>
    </IbuLayout>
  );
}

