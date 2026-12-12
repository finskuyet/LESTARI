import React from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Syringe,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { IbuLayout } from '../../layouts/IbuLayout';
import { useLestari } from '../../context/LestariContext';
import { ASSETS, formatIndonesianNumber } from '../../data/mockData';

export function DashboardIbuPage() {
  const { currentUser, toddlers, schedule } = useLestari();

  // RBAC: Ibu hanya melihat anak yang terhubung dengan akunnya
  const child =
    toddlers.find((t) => t.id === (currentUser?.childId || '')) || toddlers[0] || null;

  const motherFirstName = (currentUser?.name || 'Orang Tua').replace(/^Ibu\s+/i, '').split(' ')[0];

  return (
    <IbuLayout title="LESTARI" subtitle="Posyandu Lestari">
      {/* Greeting */}
      <section className="flex flex-col gap-xs">
        <h1 className="font-headline text-display-lg-mobile text-text-primary">
          Halo, Ibu {motherFirstName}!
        </h1>
        <p className="text-body-lg text-text-secondary">
          Selamat datang di LESTARI. Pantau pertumbuhan si kecil dengan mudah dan nyaman.
        </p>
      </section>

      {/* Child Profile Card */}
      {!child ? (
        <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col items-center text-center gap-sm">
          <h2 className="font-headline text-headline-sm text-text-primary">
            Belum Ada Data Balita Terdaftar
          </h2>
          <p className="text-body-md text-text-secondary">
            Data balita Anda belum diinput oleh Bidan/Kader Posyandu Lestari. Setelah didaftarkan dan diperiksa, hasil pengukuran serta grafik pertumbuhan akan otomatis tampil di sini.
          </p>
        </section>
      ) : (
      <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-lg">
        <div className="flex items-center gap-lg">
          <img
            src={child.photo || ASSETS.alyaAvatar}
            alt={`Foto ${child.name}`}
            className="w-16 h-16 rounded-full object-cover border border-border"
          />
          <div className="flex flex-col gap-xs">
            <h2 className="font-headline text-headline-sm text-text-primary">{child.name}</h2>
            <p className="text-body-md text-text-secondary">
              {child.ageMonths} bulan · {child.gender}
            </p>
            <span className="inline-flex items-center gap-xs self-start px-md py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {child.status === 'Normal' ? 'Tumbuh Kembang Normal' : child.status}
            </span>
          </div>
        </div>

        {/* Last Measurements (BB, TB, Lingkar Kepala, Lingkar Perut) */}
        <div className="grid grid-cols-2 gap-sm sm:gap-md">
          <div className="bg-soft-mint border border-border rounded p-md sm:p-lg flex flex-col gap-xs">
            <span className="text-caption text-text-secondary">Berat Badan</span>
            <span className="font-headline text-headline-sm sm:text-headline-md text-text-primary tabular-nums">
              {formatIndonesianNumber(child.lastWeightKg)} kg
            </span>
          </div>
          <div className="bg-soft-mint border border-border rounded p-md sm:p-lg flex flex-col gap-xs">
            <span className="text-caption text-text-secondary">Tinggi Badan</span>
            <span className="font-headline text-headline-sm sm:text-headline-md text-text-primary tabular-nums">
              {formatIndonesianNumber(child.lastHeightCm, 0)} cm
            </span>
          </div>
          <div className="bg-soft-mint border border-border rounded p-md sm:p-lg flex flex-col gap-xs">
            <span className="text-caption text-text-secondary">Lingkar Kepala</span>
            <span className="font-headline text-headline-sm sm:text-headline-md text-text-primary tabular-nums">
              {child.lastHeadCircCm ? `${formatIndonesianNumber(child.lastHeadCircCm)} cm` : '—'}
            </span>
          </div>
          <div className="bg-soft-mint border border-border rounded p-md sm:p-lg flex flex-col gap-xs">
            <span className="text-caption text-text-secondary">Lingkar Perut</span>
            <span className="font-headline text-headline-sm sm:text-headline-md text-text-primary tabular-nums">
              {child.lastWaistCircCm ? `${formatIndonesianNumber(child.lastWaistCircCm)} cm` : '—'}
            </span>
          </div>
        </div>

        {/* Status Vaksinasi Anak */}
        <div className="bg-background border border-border rounded p-md flex flex-wrap items-center justify-between gap-sm">
          <div className="flex items-center gap-sm">
            <div className="w-9 h-9 rounded bg-primary-light text-on-primary-light flex items-center justify-center shrink-0">
              <Syringe className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="font-label text-label-sm text-text-primary">Status Vaksinasi / Imunisasi</p>
              {child.vaccineNotes && (
                <p className="text-caption text-text-secondary">{child.vaccineNotes}</p>
              )}
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-xs px-md py-xs rounded-full font-label text-label-sm ${
              child.vaccineStatus === 'Sudah'
                ? 'bg-success-container text-on-success-container'
                : 'bg-warning-container text-on-warning-container'
            }`}
          >
            {child.vaccineStatus === 'Sudah' ? (
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{child.vaccineStatus === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin'}</span>
          </span>
        </div>

        <div className="flex items-center gap-sm pt-sm border-t border-border text-on-success-container">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="text-caption font-medium">
            Data telah divalidasi oleh petugas Posyandu ({child.lastMeasuredDate}).
          </span>
        </div>
      </section>
      )}

      {/* Next Posyandu Schedule Card */}
      <section className="bg-primary-light border border-border rounded-card p-xl flex items-start gap-md">
        <div className="w-10 h-10 rounded bg-primary-dark text-on-primary-dark flex items-center justify-center shrink-0">
          <CalendarDays className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-xs">
          <h2 className="font-title text-title-lg text-on-primary-light">Jadwal Posyandu Berikutnya</h2>
          <p className="text-body-md text-on-primary-light font-semibold">
            {schedule.dateLabel} · {schedule.shortTime}
          </p>
          <p className="text-body-md text-on-primary-light">{schedule.shortLocation}</p>
        </div>
      </section>

      {/* Quick Action Buttons (Large Touch Targets — 1 kolom di HP, 2 kolom di Tablet) */}
      <section className="flex flex-col gap-md">
        <h2 className="font-title text-title-lg text-text-primary">Menu Cepat Ibu</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
          <Link
            to="/ibu/pertumbuhan"
            className="bg-surface border border-border rounded-card p-lg flex items-center justify-between hover:bg-soft-mint transition-colors"
          >
            <div className="flex items-center gap-md">
              <div className="w-11 h-11 rounded bg-primary-light text-on-primary-light flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-label text-label-lg text-text-primary">Lihat Grafik Pertumbuhan</p>
                <p className="text-caption text-text-secondary">
                  Berat &amp; tinggi badan {child ? child.name.split(' ')[0] : 'si kecil'} dari bulan ke bulan
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-text-secondary shrink-0" aria-hidden="true" />
          </Link>

          <Link
            to="/ibu/web-cv"
            className="bg-surface border border-border rounded-card p-lg flex items-center justify-between hover:bg-soft-mint transition-colors"
          >
            <div className="flex items-center gap-md">
              <div className="w-11 h-11 rounded bg-info-container text-on-info-container flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-label text-label-lg text-text-primary">Web-CV Pre-Screening</p>
                <p className="text-caption text-text-secondary">Estimasi awal tinggi anak dari rumah</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-text-secondary shrink-0" aria-hidden="true" />
          </Link>

          <Link
            to="/ibu/mpasi"
            className="bg-surface border border-border rounded-card p-lg flex items-center justify-between hover:bg-soft-mint transition-colors"
          >
            <div className="flex items-center gap-md">
              <div className="w-11 h-11 rounded bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
                <Utensils className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-label text-label-lg text-text-primary">Kalkulator MPASI Hemat</p>
                <p className="text-caption text-text-secondary">Ide menu bergizi sesuai anggaran keluarga</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-text-secondary shrink-0" aria-hidden="true" />
          </Link>

          <Link
            to="/ibu/whatsapp"
            className="md:col-span-2 bg-primary-dark text-on-primary-dark rounded-card p-lg flex items-center justify-center gap-sm h-[48px] font-label text-label-lg hover:opacity-90 transition-opacity"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            <span>Hubungi WhatsApp LESTARI</span>
          </Link>
        </div>
      </section>
    </IbuLayout>
  );
}

