import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  Camera,
  CheckCircle2,
  CircleDot,
  Cpu,
  CreditCard,
  Loader2,
  Play,
  QrCode,
  RotateCcw,
  Ruler,
  Scale,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Syringe,
  UserCheck,
  Wifi,
} from 'lucide-react';
import { PetugasLayout } from '../../layouts/PetugasLayout';
import { useLestari } from '../../context/LestariContext';
import { Modal } from '../../components/ui/Modal';
import { SimulationNotice } from '../../components/ui/SimulationNotice';
import { formatIndonesianNumber, simulateAnthropometryIndices } from '../../data/mockData';
import { getWebNfcCapability, startWebNfcScan, writeWebNfcToken } from '../../lib/kmsHardware';

const QR_READER_ELEMENT_ID = 'lestari-qr-camera-reader';

export function PemeriksaanScanPage({ defaultOpenScanner = false }) {
  const [searchParams] = useSearchParams();
  const initialChildId = searchParams.get('childId') || 'LST-0001';

  const { toddlers, currentUser, submitMeasurement, addToddler, updateKmsCard } = useLestari();
  const [selectedChildId, setSelectedChildId] = useState(initialChildId);

  const selectedChild = useMemo(
    () => toddlers.find((c) => c.id === selectedChildId) || toddlers[0] || null,
    [toddlers, selectedChildId]
  );

  // Scanner NFC / QR states (5 state sesuai DESIGN.md)
  const [scannerOpen, setScannerOpen] = useState(defaultOpenScanner);
  const [scanMode, setScanMode] = useState('nfc'); // 'nfc' | 'qr'
  const [scanState, setScanState] = useState('waiting'); // waiting | reading | found | unregistered | failed
  const [scanDetailMsg, setScanDetailMsg] = useState('');
  const [lastScanMethod, setLastScanMethod] = useState('Token Terverifikasi');
  const [scannedTokenInput, setScannedTokenInput] = useState('');

  // State registrasi / hubungkan kartu NFC baru yang belum terdaftar (tap pertama kali)
  const [unregisteredCard, setUnregisteredCard] = useState(null); // { rawToken, serialNumber }
  const [bindTab, setBindTab] = useState('existing'); // 'existing' | 'new'
  const [bindChildId, setBindChildId] = useState('LST-0001');
  const [bindingCard, setBindingCard] = useState(false);
  const [quickNewChild, setQuickNewChild] = useState({
    name: '',
    birthDate: '2025-07-01',
    gender: 'Perempuan',
    motherName: '',
    motherWa: '',
  });

  // Real Web NFC (HP Android) state
  const nfcCapability = useMemo(() => getWebNfcCapability(), []);
  const [nfcListening, setNfcListening] = useState(false);
  const nfcStopRef = useRef(null);

  // Real Camera QR Scanner (Semua HP Android, iPhone, Laptop) state
  const [qrCameraActive, setQrCameraActive] = useState(false);
  const [qrCameraError, setQrCameraError] = useState('');
  const qrScannerRef = useRef(null);

  // Measurement state
  const [weightKg, setWeightKg] = useState(selectedChild?.lastWeightKg || 0);
  const [heightCm, setHeightCm] = useState(selectedChild?.lastHeightCm || 0);
  const [headCircCm, setHeadCircCm] = useState(selectedChild?.lastHeadCircCm || 0);
  const [waistCircCm, setWaistCircCm] = useState(selectedChild?.lastWaistCircCm || 0);
  const [vaccineStatus, setVaccineStatus] = useState(selectedChild?.vaccineStatus || 'Belum');
  const [vaccineNotes, setVaccineNotes] = useState(selectedChild?.vaccineNotes || '');
  const [iotStatus, setIotStatus] = useState('received'); // idle | measuring | received | validated
  const [iotJustUpdated, setIotJustUpdated] = useState(false);
  const [iotMessage, setIotMessage] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState('');
  const iotTimerRef = useRef(null);
  const measurementSectionRef = useRef(null);

  const handleSelectChild = useCallback((child) => {
    setSelectedChildId(child.id);
    setWeightKg(child.lastWeightKg || 9.5);
    setHeightCm(child.lastHeightCm || 76.0);
    setHeadCircCm(child.lastHeadCircCm || 45.5);
    setWaistCircCm(child.lastWaistCircCm || 44.0);
    setVaccineStatus(child.vaccineStatus || 'Belum');
    setVaccineNotes(child.vaccineNotes || '');
    setIotStatus('received');
    setFeedbackBanner('');
  }, []);

  const stopNfcListening = useCallback(() => {
    if (nfcStopRef.current) {
      nfcStopRef.current();
      nfcStopRef.current = null;
    }
    setNfcListening(false);
  }, []);

  const stopQrCamera = useCallback(async () => {
    if (qrScannerRef.current) {
      try {
        if (qrScannerRef.current.isScanning) {
          await qrScannerRef.current.stop();
        }
        await qrScannerRef.current.clear();
      } catch {
        // abaikan jika kamera sudah berhenti
      }
      qrScannerRef.current = null;
    }
    setQrCameraActive(false);
  }, []);

  // Hentikan NFC, kamera QR, dan timer IoT saat modal ditutup atau halaman unmount
  useEffect(() => {
    if (!scannerOpen) {
      stopNfcListening();
      stopQrCamera();
    }
    return () => {
      stopNfcListening();
      stopQrCamera();
      if (iotTimerRef.current) {
        clearTimeout(iotTimerRef.current);
      }
    };
  }, [scannerOpen, stopNfcListening, stopQrCamera]);

  /**
   * Mencocokkan token/UID hasil baca NFC HP, QR Kamera, input manual, atau simulasi
   */
  const matchScannedToken = useCallback(
    (rawValue, methodLabel, extraUid = '') => {
      const cleaned = (rawValue || '').trim().toLowerCase();
      const cleanedUid = (extraUid || '').trim().toLowerCase();

      const matched = toddlers.find((c) => {
        const tokenMatch = cleaned && c.kmsToken.toLowerCase() === cleaned;
        const idMatch = cleaned && c.id.toLowerCase() === cleaned;
        const uidMatch =
          (cleanedUid && c.nfcUid && c.nfcUid.toLowerCase() === cleanedUid) ||
          (cleaned && c.nfcUid && c.nfcUid.toLowerCase() === cleaned);
        return tokenMatch || idMatch || uidMatch;
      });

      if (!matched) {
        setUnregisteredCard({
          rawToken: rawValue || '',
          serialNumber: extraUid || rawValue || '',
        });
        setBindChildId(toddlers[0]?.id || 'LST-0001');
        setScanState('unregistered');
        setScanDetailMsg(
          `Kode / UID terbaca: "${rawValue || extraUid || '-'}". Kartu ini belum terhubung ke balita mana pun — Anda bisa langsung mendaftarkannya di bawah ini.`
        );
        return false;
      }

      if (matched.kmsActive === false) {
        setUnregisteredCard(null);
        setScanState('failed');
        setScanDetailMsg(
          `Kartu ${matched.kmsToken} milik ${matched.name} sedang dinonaktifkan oleh Administrator.`
        );
        return false;
      }

      setUnregisteredCard(null);
      handleSelectChild(matched);
      setLastScanMethod(methodLabel);
      setScanState('found');
      setScanDetailMsg(`Terbaca via ${methodLabel} · Token: ${matched.kmsToken}`);
      return true;
    },
    [toddlers, handleSelectChild]
  );

  /**
   * Aktifkan pembacaan Web NFC sungguhan pada HP Android (Chrome + HTTPS)
   */
  const handleStartRealNfc = async () => {
    stopNfcListening();
    setScanState('reading');
    setScanDetailMsg('Tempelkan Kartu KMS NFC ke bagian belakang HP Android Anda sekarang...');

    try {
      const stopFn = await startWebNfcScan({
        onReading: ({ serialNumber, tokenText }) => {
          const detected = tokenText || serialNumber;
          const ok = matchScannedToken(detected, 'Web NFC HP Android', serialNumber);
          if (ok) {
            stopNfcListening();
          }
        },
        onError: (msg) => {
          setScanState('failed');
          setScanDetailMsg(msg);
        },
      });
      nfcStopRef.current = stopFn;
      setNfcListening(true);
    } catch (err) {
      setScanState('failed');
      setScanDetailMsg(
        err?.message || 'Tidak dapat mengaktifkan Web NFC. Pastikan fitur NFC di pengaturan HP aktif.'
      );
      setNfcListening(false);
    }
  };

  /**
   * Aktifkan Kamera Scanner QR sungguhan (jalan di semua HP Android, iPhone, dan Laptop)
   */
  const handleStartRealQrCamera = async () => {
    await stopQrCamera();
    setQrCameraError('');
    setScanState('reading');
    setScanDetailMsg('Arahkan kamera HP ke QR Code pada Kartu KMS Pintar...');

    try {
      const scanner = new Html5Qrcode(QR_READER_ELEMENT_ID);
      qrScannerRef.current = scanner;
      setQrCameraActive(true);

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 210, height: 210 } },
        async (decodedText) => {
          const ok = matchScannedToken(decodedText, 'Kamera QR HP');
          if (ok) {
            await stopQrCamera();
          }
        },
        () => {
          // frame tanpa QR — lanjut pindai diam-diam
        }
      );
    } catch (err) {
      setQrCameraActive(false);
      setScanState('waiting');
      setQrCameraError(
        'Kamera tidak dapat dibuka (izin ditolak atau tidak tersedia). Pastikan izin kamera browser diaktifkan.'
      );
    }
  };

  const triggerSimulatedScan = (targetTokenOrError) => {
    setScanState('reading');
    setUnregisteredCard(null);
    setScanDetailMsg('Mensimulasikan pembacaan token Kartu KMS...');
    setTimeout(() => {
      if (targetTokenOrError === '__FAIL__') {
        setScanState('failed');
        setScanDetailMsg('Simulasi gagal baca: posisi kartu kurang stabil.');
        return;
      }
      matchScannedToken(targetTokenOrError, 'Simulasi NFC/QR', targetTokenOrError);
    }, 450);
  };

  /**
   * Tap Pertama Kali -> Hubungkan kartu NFC baru ke balita yang sudah terdaftar
   * Menyimpan UID fisik ke database + mencoba menulis token KMS ke chip NFC HP Android
   */
  const handleBindToExistingChild = async (e) => {
    e.preventDefault();
    if (!unregisteredCard) return;
    const child = toddlers.find((c) => c.id === bindChildId);
    if (!child) return;

    setBindingCard(true);
    const uidToSave = unregisteredCard.serialNumber || unregisteredCard.rawToken;
    updateKmsCard(child.id, {
      kmsToken: child.kmsToken,
      nfcUid: uidToSave,
      kmsActive: true,
    });

    let writeNote = 'UID kartu berhasil disimpan ke database.';
    if (nfcCapability.supported && scanMode === 'nfc') {
      try {
        await writeWebNfcToken(child.kmsToken);
        writeNote = `UID tersimpan & token ${child.kmsToken} berhasil ditulis ke chip NFC!`;
      } catch {
        writeNote = `UID (${uidToSave}) berhasil dihubungkan di database (kartu siap langsung tap di kunjungan berikutnya).`;
      }
    }

    handleSelectChild({ ...child, nfcUid: uidToSave });
    setLastScanMethod('Kartu NFC Baru Terdaftar');
    setUnregisteredCard(null);
    setScanState('found');
    setScanDetailMsg(`${writeNote} Tap kartu ini di kunjungan berikutnya akan otomatis membuka profil ${child.name}.`);
    setBindingCard(false);
  };

  /**
   * Tap Pertama Kali -> Daftar balita baru sekaligus aktifkan kartu NFC ini
   */
  const handleRegisterNewChildToCard = async (e) => {
    e.preventDefault();
    if (!unregisteredCard || !quickNewChild.name.trim() || !quickNewChild.motherName.trim()) return;

    setBindingCard(true);
    const uidToSave = unregisteredCard.serialNumber || unregisteredCard.rawToken;
    const created = addToddler({
      ...quickNewChild,
      nfcUid: uidToSave,
    });

    let writeNote = `Balita baru ${created.name} (${created.id}) terdaftar & terhubung ke UID kartu ini.`;
    if (nfcCapability.supported && scanMode === 'nfc') {
      try {
        await writeWebNfcToken(created.kmsToken);
        writeNote = `Balita ${created.name} terdaftar & token ${created.kmsToken} berhasil ditulis ke chip NFC!`;
      } catch {
        // Fallback: UID tetap terhubung di database
      }
    }

    handleSelectChild(created);
    setLastScanMethod('Kartu NFC Baru Terdaftar');
    setUnregisteredCard(null);
    setQuickNewChild({
      name: '',
      birthDate: '2025-07-01',
      gender: 'Perempuan',
      motherName: '',
      motherWa: '',
    });
    setScanState('found');
    setScanDetailMsg(`${writeNote} Kini Anda dapat langsung menginput berat & tinggi badan pertamanya.`);
    setBindingCard(false);
  };

  const handleStartIoTMeasurement = () => {
    if (!selectedChild) return;
    if (iotTimerRef.current) {
      clearTimeout(iotTimerRef.current);
    }
    setFeedbackBanner('');
    setIotJustUpdated(false);
    setIotStatus('measuring');
    setIotMessage(`Sedang membaca sensor timbangan & tinggi ESP32 (Simulasi) untuk ${selectedChild.name}...`);

    // Gulir halus ke area hasil pengukuran agar perubahan angka langsung terlihat jelas
    if (measurementSectionRef.current) {
      measurementSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    iotTimerRef.current = setTimeout(() => {
      const baseW = Number(selectedChild?.lastWeightKg) || 10.0;
      const baseH = Number(selectedChild?.lastHeightCm) || 77.5;
      // Variasi kecil realistis agar pengukuran ulang terlihat memperbarui nilai sensor simulasi
      const deltaW = Number((0.1 + Math.random() * 0.25).toFixed(1));
      const deltaH = Number((0.2 + Math.random() * 0.4).toFixed(1));
      const simulatedW = Number((baseW + deltaW).toFixed(1));
      const simulatedH = Number((baseH + deltaH).toFixed(1));

      setWeightKg(simulatedW);
      setHeightCm(simulatedH);
      setIotStatus('received');
      setIotJustUpdated(true);
      setIotMessage(
        `Sensor IoT (Simulasi) terbaca: Berat ${formatIndonesianNumber(simulatedW)} kg · Tinggi ${formatIndonesianNumber(simulatedH)} cm. Lengkapi Lingkar Kepala, Lingkar Perut & Status Vaksin lalu klik Validasi.`
      );
      setTimeout(() => setIotJustUpdated(false), 1800);
    }, 750);
  };

  const handleResetMeasurement = () => {
    if (!selectedChild) return;
    if (iotTimerRef.current) {
      clearTimeout(iotTimerRef.current);
    }
    setWeightKg(selectedChild.lastWeightKg || 0);
    setHeightCm(selectedChild.lastHeightCm || 0);
    setHeadCircCm(selectedChild.lastHeadCircCm || 0);
    setWaistCircCm(selectedChild.lastWaistCircCm || 0);
    setVaccineStatus(selectedChild.vaccineStatus || 'Belum');
    setVaccineNotes(selectedChild.vaccineNotes || '');
    setIotStatus('idle');
    setIotJustUpdated(false);
    setIotMessage('Nilai pengukuran direset ke data pemeriksaan terakhir.');
    setFeedbackBanner('');
  };

  const handleSaveTemporary = () => {
    if (!selectedChild) return;
    submitMeasurement({
      childId: selectedChild.id,
      weightKg: Number(weightKg),
      heightCm: Number(heightCm),
      headCircCm: Number(headCircCm) || null,
      waistCircCm: Number(waistCircCm) || null,
      vaccineStatus,
      vaccineNotes: vaccineNotes.trim(),
      source: 'IoT Posyandu (Simulasi)',
      autoValidate: false,
    });
    setFeedbackBanner(
      `Data pengukuran ${selectedChild.name} (BB, TB, LK, LP & status vaksin: ${vaccineStatus}) disimpan ke antrean validasi.`
    );
  };

  const handleValidateAndSend = () => {
    if (!selectedChild) return;
    submitMeasurement({
      childId: selectedChild.id,
      weightKg: Number(weightKg),
      heightCm: Number(heightCm),
      headCircCm: Number(headCircCm) || null,
      waistCircCm: Number(waistCircCm) || null,
      vaccineStatus,
      vaccineNotes: vaccineNotes.trim(),
      source: 'IoT Posyandu (Simulasi)',
      autoValidate: true,
      note: 'Pengukuran tervalidasi langsung di Posyandu Lestari.',
    });
    setIotStatus('validated');
    setFeedbackBanner(
      `Data pemeriksaan ${selectedChild.name} (termasuk LK, LP & Vaksin: ${vaccineStatus}) berhasil divalidasi, disimpan, dan dikirim ke WhatsApp pribadi Ibu ${selectedChild.motherName}.`
    );
  };

  const indices = useMemo(
    () => simulateAnthropometryIndices(Number(weightKg), Number(heightCm), selectedChild?.ageMonths || 12),
    [weightKg, heightCm, selectedChild?.ageMonths]
  );

  const deltaWeight = selectedChild?.prevWeightKg
    ? Number((weightKg - selectedChild.prevWeightKg).toFixed(1))
    : null;
  const deltaHeight = selectedChild?.prevHeightCm
    ? Number((heightCm - selectedChild.prevHeightCm).toFixed(1))
    : null;

  return (
    <PetugasLayout title="Pemeriksaan Antropometri & Scan KMS">
      <SimulationNotice
        title="Scan Kartu KMS di HP & Status Perangkat IoT"
        message="Scanner Kartu KMS kini mendukung Web NFC fisik (Chrome HP Android via HTTPS) dan Kamera QR Code sungguhan (Android & iPhone). Pembacaan timbangan/tinggi ESP32 masih berjalan pada mode simulasi atau input manual hingga perangkat keras dihubungkan."
      />

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div className="bg-success-container border border-primary rounded-card p-lg flex flex-wrap items-center justify-between gap-md">
          <div className="flex items-center gap-md text-on-success-container">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-lg">{feedbackBanner}</span>
          </div>
          <Link
            to="/petugas/validasi"
            className="font-label text-label-sm text-primary-dark underline whitespace-nowrap"
          >
            Buka Validasi Data
          </Link>
        </div>
      )}

      {/* Top Row: Identitas Balita (via NFC/QR) & Status Perangkat IoT */}
      {!selectedChild ? (
        <section className="bg-surface border border-border rounded-card p-2xl shadow-sm text-center flex flex-col items-center gap-md">
          <h2 className="font-headline text-headline-sm text-text-primary">Belum Ada Data Balita Terdaftar</h2>
          <p className="text-body-md text-text-secondary max-w-lg">
            Tambahkan data balita terlebih dahulu di menu <strong>Data Balita</strong>, atau langsung tekan <strong>Scan Kartu KMS Baru</strong> untuk mendaftarkan balita pertama lewat tap kartu NFC/QR.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-md pt-xs">
            <Link
              to="/petugas/balita"
              className="inline-flex items-center gap-sm h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
            >
              <span>Tambah Data Balita</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setScanState('waiting');
                setScanDetailMsg('');
                setScannerOpen(true);
              }}
              className="inline-flex items-center gap-xs h-[44px] px-lg rounded bg-soft-mint border border-border text-primary-dark font-label text-label-sm hover:bg-primary-light"
            >
              <ScanLine className="w-4 h-4" aria-hidden="true" />
              <span>Scan Kartu KMS Baru</span>
            </button>
          </div>
        </section>
      ) : (
      <>
      <section id="scan-kms" className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
        {/* Smart KMS NFC/QR Reader Card */}
        <article className="lg:col-span-7 bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col justify-between gap-lg">
          <div className="flex flex-wrap items-start justify-between gap-md">
            <div className="flex items-center gap-lg">
              {selectedChild.photo ? (
                <img
                  src={selectedChild.photo}
                  alt={`Foto ${selectedChild.name}`}
                  className="w-16 h-16 rounded-full object-cover border border-border"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-primary-light text-on-primary-light flex items-center justify-center font-headline text-headline-sm shrink-0">
                  {selectedChild.initials}
                </div>
              )}

              <div className="flex flex-col gap-xs">
                <div className="flex flex-wrap items-center gap-sm">
                  <h2 className="font-headline text-headline-sm text-text-primary">{selectedChild.name}</h2>
                  <span className="px-md py-xs rounded-full bg-primary-light text-on-primary-light font-label text-label-sm tabular-nums">
                    {selectedChild.id}
                  </span>
                </div>
                <p className="text-body-md text-text-secondary">
                  Usia: {selectedChild.ageMonths} bulan · {selectedChild.gender} · Ibu:{' '}
                  {selectedChild.motherName}
                </p>
                <p className="text-caption text-text-secondary">
                  Kartu KMS NFC/QR: {lastScanMethod} ({selectedChild.kmsToken})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setScanState('waiting');
                setScanDetailMsg('');
                setScannerOpen(true);
              }}
              className="inline-flex items-center gap-xs px-md py-sm rounded bg-soft-mint border border-border text-primary-dark font-label text-label-sm hover:bg-primary-light"
            >
              <ScanLine className="w-4 h-4" aria-hidden="true" />
              <span>Scan Ulang Kartu</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-md pt-md border-t border-border">
            <div className="flex items-center gap-sm">
              <Smartphone className="w-4 h-4 text-primary-dark shrink-0" aria-hidden="true" />
              <span className="text-body-md text-text-primary">
                {nfcCapability.supported ? 'NFC HP: Siap' : 'QR Kamera HP: Siap'}
              </span>
            </div>
            <div className="flex items-center gap-sm">
              <CalendarDays className="w-4 h-4 text-primary-dark shrink-0" aria-hidden="true" />
              <span className="text-body-md text-text-primary tabular-nums">11 Desember 2026</span>
            </div>
            <div className="flex items-center gap-sm">
              <UserCheck className="w-4 h-4 text-primary-dark shrink-0" aria-hidden="true" />
              <span className="text-body-md text-text-primary">
                {currentUser?.name || 'Bidan Rina Kusuma'}
              </span>
            </div>
          </div>
        </article>

        {/* IoT Hardware Connection Panel */}
        <article className="lg:col-span-5 bg-soft-mint border border-border rounded-card p-xl flex flex-col justify-between gap-md">
          <div className="flex items-center justify-between gap-sm">
            <h2 className="font-title text-title-lg text-text-primary">Perangkat IoT Smart Scale</h2>
            <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
              <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
              ESP32 (Simulasi)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-sm">
            <div className="bg-surface border border-border rounded p-sm flex items-center justify-between">
              <span className="text-caption text-text-secondary">Load Cell + HX711</span>
              <span className="text-caption font-semibold text-on-success-container">Siap</span>
            </div>
            <div className="bg-surface border border-border rounded p-sm flex items-center justify-between">
              <span className="text-caption text-text-secondary">Sensor VL53L0X</span>
              <span className="text-caption font-semibold text-on-success-container">Siap</span>
            </div>
            <div className="bg-surface border border-border rounded p-sm flex items-center justify-between">
              <span className="text-caption text-text-secondary">Web NFC &amp; QR HP</span>
              <span className="text-caption font-semibold text-on-success-container">Aktif</span>
            </div>
            <div className="bg-surface border border-border rounded p-sm flex items-center justify-between">
              <span className="text-caption text-text-secondary">Sinkronisasi Cloud</span>
              <span className="text-caption font-semibold text-on-success-container">Siap</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartIoTMeasurement}
            disabled={iotStatus === 'measuring'}
            className="w-full inline-flex items-center justify-center gap-sm h-[42px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            {iotStatus === 'measuring' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {iotStatus === 'measuring' ? 'Membaca Sensor IoT...' : 'Mulai Pengukuran IoT Sekarang'}
            </span>
          </button>
        </article>
      </section>

      {/* Live Measurement Cards */}
      <section ref={measurementSectionRef} className="scroll-mt-24 flex flex-col gap-md">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <h2 className="font-title text-title-lg text-text-primary">Pembacaan Pengukuran Antropometri</h2>
          <span
            className={`inline-flex items-center gap-xs px-md py-xs rounded-full font-label text-label-sm ${
              iotStatus === 'validated'
                ? 'bg-success-container text-on-success-container'
                : iotStatus === 'measuring'
                ? 'bg-info-container text-on-info-container'
                : 'bg-warning-container text-on-warning-container'
            }`}
          >
            {iotStatus === 'measuring' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {iotStatus === 'validated' && <CheckCircle2 className="w-3.5 h-3.5" />}
            {(iotStatus === 'received' || iotStatus === 'idle') && <AlertTriangle className="w-3.5 h-3.5" />}
            <span>
              {iotStatus === 'measuring'
                ? 'Sedang membaca sensor simulasi...'
                : iotStatus === 'validated'
                ? 'Data telah divalidasi & dikirim'
                : iotStatus === 'idle'
                ? 'Menunggu mulai pengukuran'
                : 'Data berhasil diterima · Menunggu Validasi'}
            </span>
          </span>
        </div>

        {iotMessage && (
          <div
            className={`rounded-card border p-md flex items-center gap-sm text-caption sm:text-body-md transition-all ${
              iotStatus === 'measuring'
                ? 'bg-info-container border-info text-on-info-container'
                : 'bg-success-container border-primary text-on-success-container'
            }`}
          >
            {iotStatus === 'measuring' ? (
              <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{iotMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
          {/* Berat Badan */}
          <article
            className={`bg-surface border rounded-card p-2xl shadow-sm flex flex-col gap-md transition-all duration-300 ${
              iotJustUpdated ? 'border-primary ring-2 ring-primary/40' : 'border-border'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-title text-title-lg text-text-secondary">Berat Badan</span>
              <div className="w-10 h-10 rounded bg-primary-light text-on-primary-light flex items-center justify-center">
                <Scale className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-sm">
              <div className="flex items-baseline gap-sm">
                <span className="font-display text-display-lg text-text-primary tabular-nums">
                  {formatIndonesianNumber(weightKg)}
                </span>
                <span className="font-headline text-headline-sm text-text-secondary">kg</span>
              </div>
              <input
                type="number"
                step="0.1"
                min="2"
                max="35"
                aria-label="Ubah nilai berat badan manual"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-24 h-10 px-sm rounded border border-border text-body-md text-right tabular-nums"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-sm pt-md border-t border-border">
              <span className="text-body-md text-text-secondary">
                {selectedChild.prevWeightKg
                  ? `Bulan lalu: ${formatIndonesianNumber(selectedChild.prevWeightKg)} kg (${
                      deltaWeight >= 0 ? '+' : ''
                    }${formatIndonesianNumber(deltaWeight)} kg)`
                  : 'Pengukuran pertama'}
              </span>
              <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                BB/U {indices.bbU.category}
              </span>
            </div>
          </article>

          {/* Panjang / Tinggi Badan */}
          <article
            className={`bg-surface border rounded-card p-2xl shadow-sm flex flex-col gap-md transition-all duration-300 ${
              iotJustUpdated ? 'border-primary ring-2 ring-primary/40' : 'border-border'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-title text-title-lg text-text-secondary">Panjang / Tinggi Badan</span>
              <div className="w-10 h-10 rounded bg-primary-light text-on-primary-light flex items-center justify-center">
                <Ruler className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-sm">
              <div className="flex items-baseline gap-sm">
                <span className="font-display text-display-lg text-text-primary tabular-nums">
                  {formatIndonesianNumber(heightCm)}
                </span>
                <span className="font-headline text-headline-sm text-text-secondary">cm</span>
              </div>
              <input
                type="number"
                step="0.1"
                min="40"
                max="130"
                aria-label="Ubah nilai tinggi badan manual"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-24 h-10 px-sm rounded border border-border text-body-md text-right tabular-nums"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-sm pt-md border-t border-border">
              <span className="text-body-md text-text-secondary">
                {selectedChild.prevHeightCm
                  ? `Bulan lalu: ${formatIndonesianNumber(selectedChild.prevHeightCm)} cm (${
                      deltaHeight >= 0 ? '+' : ''
                    }${formatIndonesianNumber(deltaHeight)} cm)`
                  : 'Pengukuran pertama'}
              </span>
              <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                TB/U {indices.tbU.category}
              </span>
            </div>
          </article>

          {/* Lingkar Kepala */}
          <article className="bg-surface border border-border rounded-card p-2xl shadow-sm flex flex-col gap-md">
            <div className="flex items-center justify-between">
              <span className="font-title text-title-lg text-text-secondary">Lingkar Kepala (LK)</span>
              <div className="w-10 h-10 rounded bg-primary-light text-on-primary-light flex items-center justify-center">
                <CircleDot className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-sm">
              <div className="flex items-baseline gap-sm">
                <span className="font-display text-display-lg text-text-primary tabular-nums">
                  {formatIndonesianNumber(headCircCm)}
                </span>
                <span className="font-headline text-headline-sm text-text-secondary">cm</span>
              </div>
              <input
                type="number"
                step="0.1"
                min="25"
                max="65"
                aria-label="Ubah nilai lingkar kepala manual"
                value={headCircCm}
                onChange={(e) => setHeadCircCm(Number(e.target.value))}
                className="w-24 h-10 px-sm rounded border border-border text-body-md text-right tabular-nums"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-sm pt-md border-t border-border">
              <span className="text-body-md text-text-secondary">
                {selectedChild.lastHeadCircCm
                  ? `Tercatat terakhir: ${formatIndonesianNumber(selectedChild.lastHeadCircCm)} cm`
                  : 'Pengukuran lingkar kepala pertama'}
              </span>
              <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
                Pita Ukur Manual
              </span>
            </div>
          </article>

          {/* Lingkar Perut */}
          <article className="bg-surface border border-border rounded-card p-2xl shadow-sm flex flex-col gap-md">
            <div className="flex items-center justify-between">
              <span className="font-title text-title-lg text-text-secondary">Lingkar Perut (LP)</span>
              <div className="w-10 h-10 rounded bg-primary-light text-on-primary-light flex items-center justify-center">
                <CircleDot className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-sm">
              <div className="flex items-baseline gap-sm">
                <span className="font-display text-display-lg text-text-primary tabular-nums">
                  {formatIndonesianNumber(waistCircCm)}
                </span>
                <span className="font-headline text-headline-sm text-text-secondary">cm</span>
              </div>
              <input
                type="number"
                step="0.1"
                min="25"
                max="80"
                aria-label="Ubah nilai lingkar perut manual"
                value={waistCircCm}
                onChange={(e) => setWaistCircCm(Number(e.target.value))}
                className="w-24 h-10 px-sm rounded border border-border text-body-md text-right tabular-nums"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-sm pt-md border-t border-border">
              <span className="text-body-md text-text-secondary">
                {selectedChild.lastWaistCircCm
                  ? `Tercatat terakhir: ${formatIndonesianNumber(selectedChild.lastWaistCircCm)} cm`
                  : 'Pengukuran lingkar perut pertama'}
              </span>
              <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
                Pita Ukur Manual
              </span>
            </div>
          </article>
        </div>

        {/* Status Vaksinasi / Imunisasi */}
        <article className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-md">
          <div className="flex flex-wrap items-center justify-between gap-sm">
            <div className="flex items-center gap-sm">
              <div className="w-10 h-10 rounded bg-primary-light text-on-primary-light flex items-center justify-center shrink-0">
                <Syringe className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-lg text-text-primary">Status Vaksinasi / Imunisasi</h3>
                <p className="text-caption text-text-secondary">
                  Pilih apakah balita sudah atau belum menerima vaksinasi sesuai jadwal Posyandu.
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-xs px-md py-xs rounded-full font-label text-label-sm ${
                vaccineStatus === 'Sudah'
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {vaccineStatus === 'Sudah' ? (
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{vaccineStatus === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin'}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-md items-center pt-sm border-t border-border">
            <div className="md:col-span-5 grid grid-cols-2 gap-sm">
              <button
                type="button"
                onClick={() => setVaccineStatus('Sudah')}
                className={`h-[44px] px-md rounded border font-label text-label-sm inline-flex items-center justify-center gap-xs transition-colors ${
                  vaccineStatus === 'Sudah'
                    ? 'bg-primary-dark text-on-primary-dark border-primary-dark'
                    : 'bg-surface text-text-primary border-border hover:bg-soft-mint'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Sudah Vaksin</span>
              </button>
              <button
                type="button"
                onClick={() => setVaccineStatus('Belum')}
                className={`h-[44px] px-md rounded border font-label text-label-sm inline-flex items-center justify-center gap-xs transition-colors ${
                  vaccineStatus === 'Belum'
                    ? 'bg-warning-container text-on-warning-container border-warning'
                    : 'bg-surface text-text-primary border-border hover:bg-soft-mint'
                }`}
              >
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Belum Vaksin</span>
              </button>
            </div>

            <div className="md:col-span-7">
              <input
                type="text"
                value={vaccineNotes}
                onChange={(e) => setVaccineNotes(e.target.value)}
                aria-label="Jenis atau catatan vaksinasi"
                placeholder={
                  vaccineStatus === 'Sudah'
                    ? 'Contoh: Imunisasi dasar lengkap + booster DPT-HB-Hib / MR'
                    : 'Contoh: Jadwal imunisasi Campak-Rubella (MR) bulan depan'
                }
                className="w-full h-[44px] px-md rounded border border-border text-body-md focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </article>
      </section>

      {/* Action Controls */}
      <section className="bg-surface border border-border rounded-card p-lg sm:p-xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-md lg:gap-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex items-center gap-sm sm:gap-md">
          <button
            type="button"
            onClick={handleStartIoTMeasurement}
            disabled={iotStatus === 'measuring'}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-sm h-[44px] px-lg sm:px-xl rounded bg-surface text-primary-dark border border-border font-label text-label-sm sm:text-label-lg hover:bg-soft-mint disabled:opacity-60"
          >
            {iotStatus === 'measuring' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{iotStatus === 'measuring' ? 'Membaca Sensor IoT...' : 'Mulai Pengukuran IoT'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetMeasurement}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-sm h-[44px] px-lg sm:px-xl rounded bg-surface text-text-primary border border-border font-label text-label-sm sm:text-label-lg hover:bg-soft-mint"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Ulangi Pengukuran</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex items-center gap-sm sm:gap-md">
          <button
            type="button"
            onClick={handleSaveTemporary}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-sm h-[44px] px-lg sm:px-xl rounded bg-surface text-primary-dark border border-border font-label text-label-sm sm:text-label-lg hover:bg-soft-mint"
          >
            <span>Simpan Sementara</span>
          </button>
          <button
            type="button"
            onClick={handleValidateAndSend}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-sm h-[44px] px-lg sm:px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-sm sm:text-label-lg hover:opacity-90"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Validasi &amp; Kirim ke WhatsApp Ibu</span>
          </button>
        </div>
      </section>
      </>
      )}

      {/* Modal Scan Kartu KMS (NFC Fisik HP Android & Kamera QR Semua HP) */}
      <Modal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        title="Scan Kartu KMS Pintar (NFC HP / Kamera QR)"
        description="Tempelkan kartu NFC ke belakang HP Android (Chrome + HTTPS) atau pindai QR Code lewat kamera HP."
        maxWidth="max-w-xl"
        footer={
          <button
            type="button"
            onClick={() => setScannerOpen(false)}
            className="h-[44px] px-xl rounded bg-primary-dark text-on-primary-dark font-label text-label-lg"
          >
            Lanjutkan ke Pemeriksaan
          </button>
        }
      >
        <div className="flex flex-col gap-lg">
          {/* Switch Scanner NFC HP vs Scanner QR Kamera */}
          <div className="flex p-xs rounded-md bg-background border border-border gap-xs">
            <button
              type="button"
              onClick={() => {
                stopQrCamera();
                setScanMode('nfc');
                setScanState('waiting');
                setScanDetailMsg('');
              }}
              className={`flex-1 py-sm px-md rounded font-label text-label-sm flex items-center justify-center gap-xs ${
                scanMode === 'nfc' ? 'bg-primary-dark text-on-primary-dark' : 'text-text-secondary'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>NFC HP (Android)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopNfcListening();
                setScanMode('qr');
                setScanState('waiting');
                setScanDetailMsg('');
              }}
              className={`flex-1 py-sm px-md rounded font-label text-label-sm flex items-center justify-center gap-xs ${
                scanMode === 'qr' ? 'bg-primary-dark text-on-primary-dark' : 'text-text-secondary'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>Kamera QR (Semua HP)</span>
            </button>
          </div>

          {/* PANEL 1: REAL WEB NFC HP ANDROID */}
          {scanMode === 'nfc' && (
            <div className="flex flex-col gap-md">
              {!nfcCapability.supported ? (
                <div className="bg-warning-container border border-warning rounded-card p-md flex items-start gap-sm text-on-warning-container text-caption">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{nfcCapability.reason}</span>
                </div>
              ) : (
                <div className="flex flex-col gap-sm">
                  <button
                    type="button"
                    onClick={nfcListening ? stopNfcListening : handleStartRealNfc}
                    className={`w-full h-[44px] rounded font-label text-label-sm flex items-center justify-center gap-sm ${
                      nfcListening
                        ? 'bg-danger-container text-on-danger-container border border-danger'
                        : 'bg-primary-dark text-on-primary-dark hover:opacity-90'
                    }`}
                  >
                    <Wifi className={`w-4 h-4 rotate-90 ${nfcListening ? 'animate-pulse' : ''}`} />
                    <span>
                      {nfcListening
                        ? 'Hentikan Scan NFC (Menunggu Tap Kartu di Belakang HP...)'
                        : 'Aktifkan Pembaca NFC HP Android'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* PANEL 2: REAL KAMERA QR CODE (ANDROID, IPHONE, LAPTOP) */}
          {scanMode === 'qr' && (
            <div className="flex flex-col gap-sm">
              <div
                id={QR_READER_ELEMENT_ID}
                className={`w-full rounded-card overflow-hidden bg-[#16221D] border border-border ${
                  qrCameraActive ? 'min-h-[240px]' : 'hidden'
                }`}
              />
              {qrCameraError && (
                <div className="bg-danger-container border border-danger rounded p-md text-caption text-on-danger-container">
                  {qrCameraError}
                </div>
              )}
              <button
                type="button"
                onClick={qrCameraActive ? stopQrCamera : handleStartRealQrCamera}
                className={`w-full h-[44px] rounded font-label text-label-sm flex items-center justify-center gap-sm ${
                  qrCameraActive
                    ? 'bg-danger-container text-on-danger-container border border-danger'
                    : 'bg-primary-dark text-on-primary-dark hover:opacity-90'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>
                  {qrCameraActive ? 'Matikan Kamera QR' : 'Buka Kamera Pindai QR Kartu KMS'}
                </span>
              </button>
            </div>
          )}

          {/* Visual Status Box (5 States DESIGN.md) */}
          <div className="bg-soft-mint border border-border rounded-card p-lg flex flex-col items-center text-center gap-xs">
            {scanState === 'waiting' && (
              <>
                <ScanLine className="w-9 h-9 text-primary-dark" />
                <p className="font-label text-label-lg text-text-primary">
                  Menunggu Kartu KMS ({scanMode === 'nfc' ? 'Tap NFC di Belakang HP' : 'Pindai QR Kamera'})
                </p>
                <p className="text-caption text-text-secondary">
                  {scanDetailMsg ||
                    'Aktifkan pembaca di atas, ketik token manual, atau uji dengan kartu simulasi di bawah.'}
                </p>
              </>
            )}
            {scanState === 'reading' && (
              <>
                <Loader2 className="w-9 h-9 text-primary-dark animate-spin" />
                <p className="font-label text-label-lg text-text-primary">Membaca Kartu KMS...</p>
                {scanDetailMsg && <p className="text-caption text-text-secondary">{scanDetailMsg}</p>}
              </>
            )}
            {scanState === 'found' && selectedChild && (
              <>
                <CheckCircle2 className="w-9 h-9 text-primary-dark" />
                <p className="font-label text-label-lg text-on-success-container">
                  Kartu Ditemukan: {selectedChild?.name} ({selectedChild?.id})
                </p>
                <p className="text-caption text-text-secondary">
                  {scanDetailMsg || `Token: ${selectedChild?.kmsToken} · Ibu: ${selectedChild?.motherName}`}
                </p>
              </>
            )}
            {scanState === 'unregistered' && (
              <>
                <AlertTriangle className="w-9 h-9 text-on-warning-container" />
                <p className="font-label text-label-lg text-on-warning-container">
                  Kartu Baru / Belum Terdaftar
                </p>
                <p className="text-caption text-text-secondary">{scanDetailMsg}</p>
              </>
            )}
            {scanState === 'failed' && (
              <>
                <AlertCircle className="w-9 h-9 text-on-danger-container" />
                <p className="font-label text-label-lg text-on-danger-container">Gagal Membaca Kartu</p>
                <p className="text-caption text-text-secondary">{scanDetailMsg}</p>
              </>
            )}
          </div>

          {/* Panel Instan Tap Pertama Kali: Hubungkan Kartu NFC Baru ke Balita Terdaftar atau Daftar Balita Baru */}
          {scanState === 'unregistered' && unregisteredCard && (
            <div className="bg-surface border-2 border-primary rounded-card p-lg flex flex-col gap-md">
              <div className="flex flex-col gap-xs">
                <p className="font-label text-label-lg text-text-primary">
                  Aktifkan Kartu NFC Ini Sekarang
                </p>
                <p className="text-caption text-text-secondary">
                  Setelah dihubungkan, setiap kali kartu ini ditempel di kunjungan Posyandu berikutnya, profil balita akan otomatis terbuka agar Bidan bisa langsung mencatat pertumbuhan terbaru.
                </p>
              </div>

              <div className="flex p-xs rounded bg-background border border-border gap-xs">
                <button
                  type="button"
                  onClick={() => setBindTab('existing')}
                  className={`flex-1 py-xs px-sm rounded text-caption font-semibold transition-colors ${
                    bindTab === 'existing'
                      ? 'bg-primary-dark text-on-primary-dark'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Hubungkan Balita Terdaftar
                </button>
                <button
                  type="button"
                  onClick={() => setBindTab('new')}
                  className={`flex-1 py-xs px-sm rounded text-caption font-semibold transition-colors ${
                    bindTab === 'new'
                      ? 'bg-primary-dark text-on-primary-dark'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Daftar Balita Baru
                </button>
              </div>

              {bindTab === 'existing' ? (
                <form onSubmit={handleBindToExistingChild} className="flex flex-col gap-sm">
                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-caption text-text-primary">
                      Pilih Balita yang Sudah Terdaftar
                    </span>
                    <select
                      value={bindChildId}
                      onChange={(e) => setBindChildId(e.target.value)}
                      className="h-[44px] pl-md pr-3xl rounded border border-border text-body-md"
                    >
                      {toddlers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.id} — {c.name} (Ibu: {c.motherName})
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="submit"
                    disabled={bindingCard}
                    className="w-full h-[44px] rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90 disabled:opacity-60"
                  >
                    {bindingCard
                      ? 'Menghubungkan & Menulis Kartu NFC...'
                      : 'Hubungkan Kartu Ini ke Balita Terpilih'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterNewChildToCard} className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
                  <label className="flex flex-col gap-xs sm:col-span-2">
                    <span className="font-label text-caption text-text-primary">Nama Lengkap Balita</span>
                    <input
                      type="text"
                      required
                      value={quickNewChild.name}
                      onChange={(e) => setQuickNewChild({ ...quickNewChild, name: e.target.value })}
                      placeholder="Contoh: Arka Pratama"
                      className="h-[42px] px-md rounded border border-border text-body-md"
                    />
                  </label>
                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-caption text-text-primary">Tanggal Lahir</span>
                    <input
                      type="date"
                      value={quickNewChild.birthDate}
                      onChange={(e) => setQuickNewChild({ ...quickNewChild, birthDate: e.target.value })}
                      className="h-[42px] px-md rounded border border-border text-body-md"
                    />
                  </label>
                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-caption text-text-primary">Jenis Kelamin</span>
                    <select
                      value={quickNewChild.gender}
                      onChange={(e) => setQuickNewChild({ ...quickNewChild, gender: e.target.value })}
                      className="h-[42px] pl-md pr-3xl rounded border border-border text-body-md"
                    >
                      <option value="Perempuan">Perempuan</option>
                      <option value="Laki-laki">Laki-laki</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-caption text-text-primary">Nama Ibu</span>
                    <input
                      type="text"
                      required
                      value={quickNewChild.motherName}
                      onChange={(e) => setQuickNewChild({ ...quickNewChild, motherName: e.target.value })}
                      placeholder="Nama ibu balita"
                      className="h-[42px] px-md rounded border border-border text-body-md"
                    />
                  </label>
                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-caption text-text-primary">WhatsApp Ibu</span>
                    <input
                      type="tel"
                      value={quickNewChild.motherWa}
                      onChange={(e) => setQuickNewChild({ ...quickNewChild, motherWa: e.target.value })}
                      placeholder="+62 812-xxxx-xxxx"
                      className="h-[42px] px-md rounded border border-border text-body-md"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={bindingCard}
                    className="sm:col-span-2 w-full h-[44px] rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90 disabled:opacity-60"
                  >
                    {bindingCard
                      ? 'Mendaftarkan & Mengaktifkan Kartu NFC...'
                      : 'Simpan Balita Baru & Aktifkan Kartu NFC'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Input manual token / USB NFC keyboard reader */}
          <div className="flex gap-sm">
            <input
              type="text"
              value={scannedTokenInput}
              onChange={(e) => setScannedTokenInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && scannedTokenInput.trim()) {
                  e.preventDefault();
                  matchScannedToken(scannedTokenInput, 'Input Token / Reader');
                }
              }}
              placeholder="Ketik token KMS (misal: KMS-NGD-001)"
              className="flex-1 h-[44px] px-md rounded border border-border text-body-md"
            />
            <button
              type="button"
              onClick={() => matchScannedToken(scannedTokenInput || 'KMS-UNKNOWN', 'Input Manual')}
              className="h-[44px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm shrink-0"
            >
              Cek Token
            </button>
          </div>

          {/* Quick Simulation Cards (Cadangan saat pengujian tanpa kartu fisik) */}
          <div className="flex flex-col gap-xs pt-xs border-t border-border">
            <span className="font-label text-caption text-text-secondary">
              Uji Cepat Simulasi (jika sedang tanpa kartu fisik):
            </span>
            <div className="flex flex-wrap gap-xs">
              {toddlers.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => triggerSimulatedScan(c.kmsToken)}
                  className="px-sm py-xs rounded-full bg-surface border border-border hover:bg-primary-light text-caption text-text-primary"
                >
                  {c.kmsToken} · {c.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => triggerSimulatedScan('KMS-TIDAK-ADA')}
                className="px-sm py-xs rounded-full bg-warning-container text-on-warning-container text-caption"
              >
                Uji Tidak Terdaftar
              </button>
              <button
                type="button"
                onClick={() => triggerSimulatedScan('__FAIL__')}
                className="px-sm py-xs rounded-full bg-danger-container text-on-danger-container text-caption"
              >
                Uji Gagal Baca
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </PetugasLayout>
  );
}
