import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LestariProvider, useLestari } from './context/LestariContext';
import { PageTutorialWidget } from './components/ui/PageTutorialWidget';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';

// Petugas (Bidan / Kader) Pages
import { DashboardPetugasPage } from './pages/petugas/DashboardPetugasPage';
import { DataBalitaPage } from './pages/petugas/DataBalitaPage';
import { DetailBalitaPage } from './pages/petugas/DetailBalitaPage';
import { PemeriksaanScanPage } from './pages/petugas/PemeriksaanScanPage';
import { StatusGiziValidasiPage } from './pages/petugas/StatusGiziValidasiPage';
import { LaporanNotifikasiPage } from './pages/petugas/LaporanNotifikasiPage';
import { MonitoringIoTWhatsAppPage } from './pages/petugas/MonitoringIoTWhatsAppPage';

// Ibu Balita Pages (Mobile-First)
import { DashboardIbuPage } from './pages/ibu/DashboardIbuPage';
import { PertumbuhanIbuPage } from './pages/ibu/PertumbuhanIbuPage';
import { WebCVPreScreeningPage } from './pages/ibu/WebCVPreScreeningPage';
import { KalkulatorMPASIPage } from './pages/ibu/KalkulatorMPASIPage';
import { BotWhatsAppIbuPage } from './pages/ibu/BotWhatsAppIbuPage';

// Administrator Pages
import { DashboardAdminPage } from './pages/admin/DashboardAdminPage';
import { ManajemenPenggunaKMSPage } from './pages/admin/ManajemenPenggunaKMSPage';
import { DataReferensiMPASIPage } from './pages/admin/DataReferensiMPASIPage';
import { LogPengaturanPage } from './pages/admin/LogPengaturanPage';

/**
 * Guard halaman Administrator:
 * Hanya dapat diakses setelah membuka akses via 5x klik pada logo LESTARI dan login sebagai Administrator.
 */
function AdminRoute({ children }) {
  const { currentUser, adminUnlocked } = useLestari();
  const isAdminAuthenticated = adminUnlocked && currentUser?.roleGroup === 'admin';
  if (!isAdminAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <LestariProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Bidan / Kader Routes */}
          <Route path="/petugas" element={<DashboardPetugasPage />} />
          <Route path="/petugas/balita" element={<DataBalitaPage shell="petugas" />} />
          <Route path="/petugas/balita/:id" element={<DetailBalitaPage />} />
          <Route path="/petugas/pemeriksaan" element={<PemeriksaanScanPage />} />
          <Route path="/petugas/scan-kms" element={<PemeriksaanScanPage defaultOpenScanner />} />
          <Route path="/petugas/validasi" element={<StatusGiziValidasiPage />} />
          <Route path="/petugas/laporan" element={<LaporanNotifikasiPage />} />
          <Route path="/petugas/pengguna" element={<ManajemenPenggunaKMSPage shell="petugas" />} />
          <Route path="/petugas/monitoring" element={<MonitoringIoTWhatsAppPage shell="petugas" />} />

          {/* Ibu Balita Routes */}
          <Route path="/ibu" element={<DashboardIbuPage />} />
          <Route path="/ibu/pertumbuhan" element={<PertumbuhanIbuPage />} />
          <Route path="/ibu/web-cv" element={<WebCVPreScreeningPage />} />
          <Route path="/ibu/mpasi" element={<KalkulatorMPASIPage />} />
          <Route path="/ibu/whatsapp" element={<BotWhatsAppIbuPage />} />

          {/* Administrator Routes (Dilindungi 5x klik + Login Admin) */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <DashboardAdminPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/pengguna-kms"
            element={
              <AdminRoute>
                <ManajemenPenggunaKMSPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/balita"
            element={
              <AdminRoute>
                <DataBalitaPage shell="admin" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/monitoring"
            element={
              <AdminRoute>
                <MonitoringIoTWhatsAppPage shell="admin" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/referensi"
            element={
              <AdminRoute>
                <DataReferensiMPASIPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/log"
            element={
              <AdminRoute>
                <LogPengaturanPage mode="log" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/pengaturan"
            element={
              <AdminRoute>
                <LogPengaturanPage mode="settings" />
              </AdminRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <PageTutorialWidget />
      </BrowserRouter>
    </LestariProvider>
  );
}
