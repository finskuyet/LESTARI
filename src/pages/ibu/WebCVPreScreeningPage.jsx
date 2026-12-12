import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Move,
  RefreshCw,
  RotateCcw,
  Ruler,
  ScanLine,
  Sparkles,
  Upload,
  VideoOff,
} from 'lucide-react';
import { IbuLayout } from '../../layouts/IbuLayout';
import { useLestari } from '../../context/LestariContext';
import { formatIndonesianNumber } from '../../data/mockData';
import { loadOpenCV } from '../../lib/webcv/opencvLoader';
import { A4_HEIGHT_CM, detectA4Reference } from '../../lib/webcv/opencvReference';
import {
  detectBodyLengthPx,
  drawWebCVOverlay,
  loadPoseLandmarker,
} from '../../lib/webcv/poseEstimator';
import { drawTapeMeasureOverlay } from '../../lib/webcv/tapeMeasureRenderer';

const MAX_CANVAS_WIDTH = 900;

const REFERENCE_PRESETS = [
  { id: 'a4', label: 'Kertas A4', cm: A4_HEIGHT_CM },
  { id: 'tile30', label: 'Keramik 30 cm', cm: 30.0 },
  { id: 'tile40', label: 'Keramik 40 cm', cm: 40.0 },
  { id: 'tile60', label: 'Keramik 60 cm', cm: 60.0 },
  { id: 'ruler30', label: 'Penggaris 30 cm', cm: 30.0 },
  { id: 'book21', label: 'Buku Tulis 21 cm', cm: 21.0 },
  { id: 'custom', label: 'Custom (cm)', cm: 25.0 },
];

export function WebCVPreScreeningPage() {
  const { currentUser, toddlers, submitMeasurement } = useLestari();
  const child =
    toddlers.find((t) => t.id === (currentUser?.childId || '')) || toddlers[0] || null;

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const rawImageRef = useRef(null);

  // Status engine OpenCV.js & MediaPipe Pose
  const [cvReady, setCvReady] = useState(false);
  const [poseReady, setPoseReady] = useState(false);
  const [engineError, setEngineError] = useState('');
  const cvInstanceRef = useRef(null);
  const poseInstanceRef = useRef(null);

  // Mode kalibrasi: 'tape_measure' | 'auto_a4' | 'manual_object' | 'no_paper_3d'
  const [measureMode, setMeasureMode] = useState('tape_measure');
  const [selectedPreset, setSelectedPreset] = useState('a4');
  const [customRefCm, setCustomRefCm] = useState(25);

  // Mode input & kamera
  const [inputMode, setInputMode] = useState('camera'); // 'camera' | 'upload'
  const [facingMode, setFacingMode] = useState('environment');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [hasSnapshot, setHasSnapshot] = useState(false);

  // Hasil deteksi nyata
  const [processing, setProcessing] = useState(false);
  const [a4Result, setA4Result] = useState(null);
  const [poseResult, setPoseResult] = useState(null);
  const [analysisError, setAnalysisError] = useState('');
  const [estimatedCm, setEstimatedCm] = useState(null);
  const [calibrationMethod, setCalibrationMethod] = useState('');
  const [is3DEstimate, setIs3DEstimate] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // State Kalibrasi 2 titik referensi & Pita Meteran Interaktif (A <-> B)
  const [manualCalMode, setManualCalMode] = useState(false);
  const [manualPoints, setManualPoints] = useState([]);
  const [calibratedPxPerCm, setCalibratedPxPerCm] = useState(null);
  const [tapeActive, setTapeActive] = useState(false);
  const [tapePoints, setTapePoints] = useState(null); // { A: {x, y}, B: {x, y} }
  const [draggingHandle, setDraggingHandle] = useState(null); // 'A' | 'B' | null

  const activeReferenceCm =
    selectedPreset === 'custom'
      ? Math.max(5, Number(customRefCm) || 25)
      : REFERENCE_PRESETS.find((p) => p.id === selectedPreset)?.cm || A4_HEIGHT_CM;

  const activeReferenceLabel =
    selectedPreset === 'custom'
      ? `Benda ${formatIndonesianNumber(activeReferenceCm)} cm`
      : REFERENCE_PRESETS.find((p) => p.id === selectedPreset)?.label || 'Referensi';

  // Muat OpenCV.js dan MediaPipe Pose secara independen
  const initEngines = async () => {
    setEngineError('');
    const errors = [];

    const [cvRes, poseRes] = await Promise.allSettled([
      loadOpenCV().then((inst) => {
        cvInstanceRef.current = inst;
        setCvReady(true);
        return inst;
      }),
      loadPoseLandmarker().then((inst) => {
        poseInstanceRef.current = inst;
        setPoseReady(true);
        return inst;
      }),
    ]);

    if (cvRes.status === 'rejected') {
      errors.push(cvRes.reason?.message || 'Gagal memuat OpenCV.js.');
    }
    if (poseRes.status === 'rejected') {
      errors.push(poseRes.reason?.message || 'Gagal memuat MediaPipe Pose.');
    }

    if (errors.length > 0) {
      setEngineError(errors.join(' '));
      return null;
    }

    return { cv: cvRes.value, landmarker: poseRes.value };
  };

  useEffect(() => {
    initEngines();
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  // Menggambar ulang kanvas meteran setiap kali titik A/B, skala pxPerCm, atau handle aktif berubah
  const redrawTapeCanvas = useCallback(
    (pts, pxPerCm, a4Obj, refPts, activeH) => {
      const canvas = canvasRef.current;
      if (!canvas || !rawImageRef.current || !pts) return null;
      const ctx = canvas.getContext('2d');
      ctx.putImageData(rawImageRef.current, 0, 0);
      return drawTapeMeasureOverlay(canvas, {
        pointA: pts.A,
        pointB: pts.B,
        pxPerCm,
        a4Result: a4Obj,
        refPoints: refPts,
        refLabel: refPts ? `${activeReferenceLabel}` : '',
        activeHandle: activeH,
      });
    },
    [activeReferenceLabel]
  );

  // Inisialisasi pita meteran A <-> B pada posisi ideal (mengikuti kepala-kaki pose jika ada, atau tengah vertikal)
  const activateInteractiveTape = useCallback(
    (pxPerCm, a4Obj, poseObj, refPts, methodLabel) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const defaultPts =
        poseObj?.detected && poseObj.headCrown && poseObj.footPoint
          ? { A: { ...poseObj.headCrown }, B: { ...poseObj.footPoint } }
          : {
              A: { x: canvas.width * 0.5, y: canvas.height * 0.16 },
              B: { x: canvas.width * 0.5, y: canvas.height * 0.84 },
            };

      setCalibratedPxPerCm(pxPerCm);
      setTapePoints(defaultPts);
      setTapeActive(true);
      setManualCalMode(false);
      setAnalysisError('');
      setIs3DEstimate(false);
      setCalibrationMethod(methodLabel);

      const cm = redrawTapeCanvas(defaultPts, pxPerCm, a4Obj, refPts, null);
      if (cm !== null) setEstimatedCm(cm);
    },
    [redrawTapeCanvas]
  );

  const startCamera = async (mode = facingMode) => {
    stopCamera();
    setCameraError('');
    setHasSnapshot(false);
    setAnalysisError('');
    setEstimatedCm(null);
    setIs3DEstimate(false);
    setSubmitted(false);
    setManualCalMode(false);
    setManualPoints([]);
    setTapeActive(false);
    setTapePoints(null);
    setCalibratedPxPerCm(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Browser tidak mendukung akses kamera langsung. Gunakan tab "Unggah Foto" untuk memilih foto dari galeri.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError(
        'Izin kamera ditolak atau perangkat tidak memiliki kamera. Anda dapat memakai menu "Unggah Foto".'
      );
    }
  };

  const handleToggleCameraFacing = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (cameraActive) {
      startCamera(next);
    }
  };

  const applyNoPaper3DMode = (poseObj) => {
    const canvas = canvasRef.current;
    if (!poseObj?.detected || !poseObj.worldEstimatedCm || !canvas || !rawImageRef.current) {
      setAnalysisError(
        'Estimasi 3D Pose belum tersedia untuk foto ini. Pastikan seluruh tubuh terlihat utuh dari kepala hingga kaki.'
      );
      return;
    }

    const ctx = canvas.getContext('2d');
    ctx.putImageData(rawImageRef.current, 0, 0);
    setManualCalMode(false);
    setManualPoints([]);
    setTapeActive(false);
    setAnalysisError('');
    setEstimatedCm(poseObj.worldEstimatedCm);
    setIs3DEstimate(true);
    setCalibrationMethod('Tanpa Kertas — Estimasi 3D MediaPipe Pose');
    drawWebCVOverlay(canvas, { a4Result: null, poseResult: poseObj, estimatedCm: poseObj.worldEstimatedCm });
  };

  /**
   * Analisis nyata OpenCV.js + MediaPipe Pose + Meteran Kamera pada canvas snapshot
   */
  const runRealAnalysisOnCanvas = async (canvas) => {
    setProcessing(true);
    setAnalysisError('');
    setEstimatedCm(null);
    setIs3DEstimate(false);
    setSubmitted(false);
    setManualCalMode(false);
    setManualPoints([]);
    setTapeActive(false);
    setTapePoints(null);
    setCalibratedPxPerCm(null);

    try {
      let cv = cvInstanceRef.current;
      let landmarker = poseInstanceRef.current;
      if (!landmarker || ((measureMode === 'auto_a4' || measureMode === 'tape_measure') && !cv)) {
        const loaded = await initEngines();
        if (!loaded) {
          setProcessing(false);
          return;
        }
        cv = loaded.cv;
        landmarker = loaded.landmarker;
      }

      const ctx = canvas.getContext('2d');
      rawImageRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // MODE METERAN KAMERA (bisa bekerja bahkan jika pose bayi/objek tidak terbaca penuh!)
      if (measureMode === 'tape_measure') {
        const a4 = cv ? detectA4Reference(cv, canvas) : { detected: false };
        const pose = landmarker ? detectBodyLengthPx(landmarker, canvas) : { detected: false };
        setA4Result(a4);
        setPoseResult(pose);

        if (a4.detected) {
          activateInteractiveTape(
            a4.pxPerCm,
            a4,
            pose,
            null,
            `Meteran Kamera — Kalibrasi A4 Otomatis (${a4.pxPerCm.toFixed(1)} px/cm)`
          );
        } else {
          // Minta pengguna menandai 2 titik referensi benda (A4 / Keramik / Penggaris), lalu meteran langsung aktif!
          setManualCalMode(true);
          setManualPoints([]);
        }
        setProcessing(false);
        return;
      }

      // Mode Pose otomatis (auto_a4 / manual_object / no_paper_3d)
      const pose = detectBodyLengthPx(landmarker, canvas);
      setPoseResult(pose);

      if (!pose.detected) {
        setA4Result(null);
        setAnalysisError(pose.reason);
        setProcessing(false);
        return;
      }

      if (measureMode === 'no_paper_3d') {
        setA4Result(null);
        applyNoPaper3DMode(pose);
        setProcessing(false);
        return;
      }

      if (measureMode === 'manual_object') {
        setA4Result(null);
        drawWebCVOverlay(canvas, { a4Result: null, poseResult: pose, estimatedCm: null });
        setManualCalMode(true);
        setManualPoints([]);
        setProcessing(false);
        return;
      }

      // Default: auto_a4 (OpenCV A4 + MediaPipe Pose)
      const a4 = detectA4Reference(cv, canvas);
      setA4Result(a4);

      if (a4.detected) {
        const rawCm = pose.bodyLengthPx / a4.pxPerCm;
        const clampedCm = Number(rawCm.toFixed(1));
        setCalibratedPxPerCm(a4.pxPerCm);
        setEstimatedCm(clampedCm);
        setIs3DEstimate(false);
        setCalibrationMethod(`Otomatis OpenCV A4 (${a4.pxPerCm.toFixed(1)} px/cm)`);
        drawWebCVOverlay(canvas, { a4Result: a4, poseResult: pose, estimatedCm: clampedCm });
      } else {
        drawWebCVOverlay(canvas, { a4Result: a4, poseResult: pose, estimatedCm: null });
        setAnalysisError(a4.reason);
      }
    } catch (err) {
      setAnalysisError(
        `Terjadi kesalahan saat memproses citra OpenCV/MediaPipe: ${err?.message || 'Coba ambil foto ulang.'}`
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleCaptureFromCamera = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !cameraActive || video.videoWidth === 0) {
      setAnalysisError('Nyalakan kamera terlebih dahulu sebelum memulai estimasi.');
      return;
    }

    const scale = Math.min(1, MAX_CANVAS_WIDTH / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    setHasSnapshot(true);
    await runRealAnalysisOnCanvas(canvas);
  };

  const handleUploadPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = async () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const scale = Math.min(1, MAX_CANVAS_WIDTH / img.naturalWidth);
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setHasSnapshot(true);
        await runRealAnalysisOnCanvas(canvas);
      }
      URL.revokeObjectURL(objectUrl);
    };
    img.onerror = () => {
      setAnalysisError('File gambar tidak dapat dibaca. Pilih foto berformat JPG atau PNG.');
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  };

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(canvas.width, ((e.clientX - rect.left) / rect.width) * canvas.width)),
      y: Math.max(0, Math.min(canvas.height, ((e.clientY - rect.top) / rect.height) * canvas.height)),
    };
  };

  /**
   * Interaksi Pointer pada Canvas:
   * - Jika manualCalMode aktif: ketuk 2 ujung benda referensi untuk kalibrasi px/cm
   * - Jika tapeActive aktif: tarik / geser titik A atau B pita meteran secara real-time!
   */
  const handleCanvasPointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || !rawImageRef.current) return;

    const pt = getCanvasCoords(e);

    // 1. Mode Kalibrasi 2 Titik Benda Referensi
    if (manualCalMode) {
      const nextPts = manualPoints.length >= 2 ? [pt] : [...manualPoints, pt];
      setManualPoints(nextPts);

      const ctx = canvas.getContext('2d');
      ctx.putImageData(rawImageRef.current, 0, 0);

      ctx.save();
      nextPts.forEach((p, idx) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#2E8B68';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(idx + 1), p.x, p.y + 3);
      });

      if (nextPts.length === 2) {
        const refPx = Math.hypot(nextPts[1].x - nextPts[0].x, nextPts[1].y - nextPts[0].y);
        if (refPx >= 15) {
          const pxPerCm = refPx / activeReferenceCm;
          if (measureMode === 'tape_measure') {
            ctx.restore();
            activateInteractiveTape(
              pxPerCm,
              null,
              poseResult,
              nextPts,
              `Meteran Kamera — Skala ${activeReferenceLabel} (${pxPerCm.toFixed(1)} px/cm)`
            );
            return;
          } else if (poseResult?.detected) {
            ctx.beginPath();
            ctx.moveTo(nextPts[0].x, nextPts[0].y);
            ctx.lineTo(nextPts[1].x, nextPts[1].y);
            ctx.strokeStyle = '#2E8B68';
            ctx.lineWidth = 3;
            ctx.stroke();

            const est = Number((poseResult.bodyLengthPx / pxPerCm).toFixed(1));
            setCalibratedPxPerCm(pxPerCm);
            setEstimatedCm(est);
            setIs3DEstimate(false);
            setCalibrationMethod(
              `Kalibrasi 2 Titik — ${activeReferenceLabel} (${pxPerCm.toFixed(1)} px/cm)`
            );
            setAnalysisError('');
            setManualCalMode(false);
            drawWebCVOverlay(canvas, { a4Result: null, poseResult, estimatedCm: est });
          }
        }
      } else if (poseResult?.detected && measureMode !== 'tape_measure') {
        drawWebCVOverlay(canvas, { a4Result: null, poseResult, estimatedCm: null });
      }
      ctx.restore();
      return;
    }

    // 2. Mode Tarik / Geser Handle Pita Meteran (A atau B)
    if (tapeActive && tapePoints && calibratedPxPerCm) {
      const distA = Math.hypot(pt.x - tapePoints.A.x, pt.y - tapePoints.A.y);
      const distB = Math.hypot(pt.x - tapePoints.B.x, pt.y - tapePoints.B.y);
      const hitRadius = Math.max(28, canvas.width * 0.055);

      let target = null;
      if (distA <= hitRadius && distA <= distB) target = 'A';
      else if (distB <= hitRadius) target = 'B';
      else {
        // Jika pengguna mengetuk agak jauh, gerakkan titik terdekat langsung ke posisi sentuh
        target = distA <= distB ? 'A' : 'B';
      }

      setDraggingHandle(target);
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // abaikan jika tidak didukung
      }

      const updated = { ...tapePoints, [target]: pt };
      setTapePoints(updated);
      const cm = redrawTapeCanvas(
        updated,
        calibratedPxPerCm,
        a4Result,
        manualPoints.length === 2 ? manualPoints : null,
        target
      );
      if (cm !== null) setEstimatedCm(cm);
    }
  };

  const handleCanvasPointerMove = (e) => {
    if (!draggingHandle || !tapeActive || !tapePoints || !calibratedPxPerCm) return;
    const pt = getCanvasCoords(e);
    const updated = { ...tapePoints, [draggingHandle]: pt };
    setTapePoints(updated);
    const cm = redrawTapeCanvas(
      updated,
      calibratedPxPerCm,
      a4Result,
      manualPoints.length === 2 ? manualPoints : null,
      draggingHandle
    );
    if (cm !== null) setEstimatedCm(cm);
  };

  const handleCanvasPointerUp = (e) => {
    if (!draggingHandle) return;
    setDraggingHandle(null);
    if (tapePoints && calibratedPxPerCm) {
      redrawTapeCanvas(
        tapePoints,
        calibratedPxPerCm,
        a4Result,
        manualPoints.length === 2 ? manualPoints : null,
        null
      );
    }
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // abaikan
    }
  };

  const handleResetSnapshot = () => {
    setHasSnapshot(false);
    setA4Result(null);
    setPoseResult(null);
    setEstimatedCm(null);
    setIs3DEstimate(false);
    setAnalysisError('');
    setSubmitted(false);
    setManualCalMode(false);
    setManualPoints([]);
    setTapeActive(false);
    setTapePoints(null);
    setCalibratedPxPerCm(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSendToPosyandu = () => {
    if (!estimatedCm) return;
    if (!child) {
      setAnalysisError(
        'Belum ada data balita yang terdaftar di sistem. Silakan minta Bidan/Kader mendaftarkan balita Anda terlebih dahulu sebelum mengirim hasil ke Posyandu.'
      );
      return;
    }
    submitMeasurement({
      childId: child.id,
      weightKg: null,
      heightCm: estimatedCm,
      source: tapeActive
        ? 'Web-CV Rumah (Meteran Kamera)'
        : is3DEstimate
        ? 'Web-CV Rumah (MediaPipe 3D Tanpa Kertas)'
        : 'Web-CV Rumah (OpenCV + MediaPipe)',
      isPreScreening: true,
      autoValidate: false,
      note: `Hasil Pre-Screening Mandiri (${calibrationMethod}) — Perlu Validasi Posyandu.`,
    });
    setSubmitted(true);
  };

  const requiredEnginesReady =
    measureMode === 'auto_a4' ? cvReady && poseReady : measureMode === 'tape_measure' ? cvReady : poseReady;

  return (
    <IbuLayout title="Web-CV Pre-Screening" showBack>
      {/* Mandatory Warning Banner */}
      <section className="bg-warning-container border border-warning rounded-card p-lg flex items-start gap-sm text-on-warning-container">
        <AlertTriangle className="w-5 h-5 shrink-0 mt-xs" aria-hidden="true" />
        <div className="flex flex-col gap-xs">
          <p className="font-label text-label-sm font-semibold">
            Hasil Pre-Screening Mandiri — Perlu Validasi Posyandu
          </p>
          <p className="text-caption">
            Hasil ini merupakan estimasi awal melalui kamera &amp; OpenCV.js / MediaPipe Pose di browser (foto diproses lokal di perangkat Anda, tidak dikirim ke server) dan bukan pengukuran resmi. Silakan validasi langsung di Posyandu Lestari.
          </p>
        </div>
      </section>

      {/* Engine Readiness Indicator */}
      <section className="bg-surface border border-border rounded-card p-md shadow-sm flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-wrap items-center gap-xs">
          <span
            className={`inline-flex items-center gap-xs px-sm py-xs rounded-full text-caption font-medium ${
              cvReady
                ? 'bg-success-container text-on-success-container'
                : 'bg-background text-text-secondary'
            }`}
          >
            {cvReady ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            OpenCV.js {cvReady ? 'Siap' : 'Memuat...'}
          </span>
          <span
            className={`inline-flex items-center gap-xs px-sm py-xs rounded-full text-caption font-medium ${
              poseReady
                ? 'bg-success-container text-on-success-container'
                : 'bg-background text-text-secondary'
            }`}
          >
            {poseReady ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            MediaPipe Pose {poseReady ? 'Siap' : 'Memuat...'}
          </span>
        </div>

        {engineError && (
          <button
            type="button"
            onClick={initEngines}
            className="text-caption font-semibold text-primary-dark underline"
          >
            Muat Ulang Engine
          </button>
        )}
      </section>

      {engineError && (
        <div className="bg-danger-container border border-danger rounded-card p-md flex items-start gap-sm text-on-danger-container text-caption">
          <AlertCircle className="w-4 h-4 shrink-0 mt-xs" />
          <span>{engineError}</span>
        </div>
      )}

      {/* Pilih Metode Pengukuran (4 Mode: Meteran Kamera, Kertas A4 Otomatis, Benda Lain, Tanpa Kertas 3D) */}
      <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-md">
        <div className="flex flex-col gap-xs">
          <h2 className="font-title text-title-lg text-text-primary">Pilih Mode Pengukuran</h2>
          <p className="text-caption text-text-secondary">
            Gunakan <strong>Meteran Kamera</strong> untuk menarik pita ukur langsung di layar, atau deteksi pose otomatis.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-xs">
          <button
            type="button"
            onClick={() => {
              setMeasureMode('tape_measure');
              if (hasSnapshot && calibratedPxPerCm) {
                activateInteractiveTape(
                  calibratedPxPerCm,
                  a4Result,
                  poseResult,
                  manualPoints.length === 2 ? manualPoints : null,
                  `Meteran Kamera (${calibratedPxPerCm.toFixed(1)} px/cm)`
                );
              }
            }}
            className={`p-sm rounded border text-left flex flex-col gap-xs transition-colors ${
              measureMode === 'tape_measure'
                ? 'bg-primary-light border-primary text-on-primary-light'
                : 'bg-background border-border text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="font-label text-label-sm font-semibold inline-flex items-center gap-xs">
              <Ruler className="w-3.5 h-3.5" />
              Meteran Kamera
            </span>
            <span className="text-[11px] leading-tight">Tarik pita ukur A ↔ B langsung</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMeasureMode('auto_a4');
              setManualCalMode(false);
              setTapeActive(false);
            }}
            className={`p-sm rounded border text-left flex flex-col gap-xs transition-colors ${
              measureMode === 'auto_a4'
                ? 'bg-primary-light border-primary text-on-primary-light'
                : 'bg-background border-border text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="font-label text-label-sm font-semibold">Otomatis A4</span>
            <span className="text-[11px] leading-tight">OpenCV A4 + Pose otomatis</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMeasureMode('manual_object');
              setTapeActive(false);
              if (hasSnapshot && poseResult?.detected) {
                setManualCalMode(true);
                setManualPoints([]);
              }
            }}
            className={`p-sm rounded border text-left flex flex-col gap-xs transition-colors ${
              measureMode === 'manual_object'
                ? 'bg-primary-light border-primary text-on-primary-light'
                : 'bg-background border-border text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="font-label text-label-sm font-semibold">Benda Lain</span>
            <span className="text-[11px] leading-tight">Keramik / Penggaris + Pose</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMeasureMode('no_paper_3d');
              setManualCalMode(false);
              setTapeActive(false);
              if (hasSnapshot && poseResult?.detected) {
                applyNoPaper3DMode(poseResult);
              }
            }}
            className={`p-sm rounded border text-left flex flex-col gap-xs transition-colors ${
              measureMode === 'no_paper_3d'
                ? 'bg-primary-light border-primary text-on-primary-light'
                : 'bg-background border-border text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="font-label text-label-sm font-semibold">Tanpa Kertas</span>
            <span className="text-[11px] leading-tight">3D Pose cepat tanpa skala</span>
          </button>
        </div>

        {/* Pilihan Benda Pembanding untuk Meteran Kamera & Benda Lain */}
        {(measureMode === 'tape_measure' || measureMode === 'manual_object') && (
          <div className="bg-soft-mint border border-border rounded p-md flex flex-col gap-sm">
            <span className="font-label text-label-sm text-text-primary">
              Benda Pembanding Skala (jika A4 tidak otomatis terbaca):
            </span>
            <div className="flex flex-wrap gap-xs">
              {REFERENCE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedPreset(preset.id)}
                  className={`px-sm py-xs rounded-full text-caption font-medium transition-colors ${
                    selectedPreset === preset.id
                      ? 'bg-primary-dark text-on-primary-dark'
                      : 'bg-surface border border-border text-text-primary hover:bg-primary-light'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {selectedPreset === 'custom' && (
              <label className="flex items-center gap-sm pt-xs">
                <span className="text-caption text-text-primary font-medium">Panjang Benda (cm):</span>
                <input
                  type="number"
                  step="0.5"
                  min="5"
                  max="200"
                  value={customRefCm}
                  onChange={(e) => setCustomRefCm(Number(e.target.value))}
                  className="w-24 h-9 px-sm rounded border border-border text-body-md tabular-nums"
                />
              </label>
            )}
          </div>
        )}

        {measureMode === 'tape_measure' && (
          <p className="text-caption text-text-secondary">
            Arahkan kamera dengan penggaris virtual, lalu bekukan gambar. Setelah skala terkalibrasi (A4 otomatis atau 2 ketukan benda pembanding), <strong>tarik titik A &amp; B pita meteran</strong> dari ujung kepala ke tumit anak.
          </p>
        )}

        {measureMode === 'auto_a4' && (
          <p className="text-caption text-text-secondary">
            Letakkan kertas HVS A4 putih (21 × 29,7 cm) sejajar di samping anak di atas lantai kontras (bukan putih), lalu potret seluruh tubuh dari kepala hingga kaki.
          </p>
        )}

        {measureMode === 'no_paper_3d' && (
          <p className="text-caption text-on-warning-container bg-warning-container/60 rounded p-sm">
            Mode tanpa kertas memakai estimasi 3D MediaPipe Pose (langsung jalan tanpa benda pembanding). Catatan: akurasi lebih rendah pada balita dibanding mode Meteran Kamera / Kertas A4.
          </p>
        )}
      </section>

      {/* Switch Kamera Langsung vs Unggah Foto */}
      <div className="flex p-xs rounded-md bg-surface border border-border gap-xs">
        <button
          type="button"
          onClick={() => {
            setInputMode('camera');
            handleResetSnapshot();
          }}
          className={`flex-1 py-sm px-md rounded font-label text-label-sm flex items-center justify-center gap-xs transition-colors ${
            inputMode === 'camera'
              ? 'bg-primary-dark text-on-primary-dark'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Kamera Langsung</span>
        </button>
        <button
          type="button"
          onClick={() => {
            stopCamera();
            setInputMode('upload');
            handleResetSnapshot();
          }}
          className={`flex-1 py-sm px-md rounded font-label text-label-sm flex items-center justify-center gap-xs transition-colors ${
            inputMode === 'upload'
              ? 'bg-primary-dark text-on-primary-dark'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Unggah Foto</span>
        </button>
      </div>

      {/* Camera Ruler Viewfinder & Interactive Tape Canvas */}
      <section className="bg-[#16221D] text-white rounded-card p-lg flex flex-col items-center justify-center gap-md relative border border-border overflow-hidden">
        <div className="w-full flex items-center justify-between gap-sm">
          <span className="px-sm py-xs rounded bg-primary-dark text-on-primary-dark text-caption">
            {tapeActive
              ? 'Meteran Interaktif Aktif (Geser A ↔ B)'
              : hasSnapshot
              ? 'Hasil Deteksi Web-CV'
              : inputMode === 'camera'
              ? cameraActive
                ? 'Kamera Meteran Aktif'
                : 'Kamera Belum Aktif'
              : 'Mode Unggah Foto'}
          </span>

          {inputMode === 'camera' && !hasSnapshot && (
            <div className="flex items-center gap-sm">
              {cameraActive && (
                <button
                  type="button"
                  onClick={handleToggleCameraFacing}
                  className="inline-flex items-center gap-xs text-caption underline opacity-90 hover:opacity-100"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Ganti Kamera</span>
                </button>
              )}
              <button
                type="button"
                onClick={cameraActive ? stopCamera : () => startCamera()}
                className="text-caption underline opacity-90 hover:opacity-100"
              >
                {cameraActive ? 'Matikan' : 'Aktifkan Kamera'}
              </button>
            </div>
          )}

          {hasSnapshot && (
            <button
              type="button"
              onClick={handleResetSnapshot}
              className="inline-flex items-center gap-xs text-caption underline opacity-90 hover:opacity-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ambil Ulang</span>
            </button>
          )}
        </div>

        {/* Canvas interaktif (Kalibrasi 2 titik & Tarik Pita Meteran A <-> B) */}
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          className={`${hasSnapshot ? 'block' : 'hidden'} w-full h-auto rounded border border-surface/20 touch-none ${
            manualCalMode
              ? 'cursor-crosshair ring-2 ring-warning'
              : tapeActive
              ? 'cursor-grab active:cursor-grabbing ring-2 ring-primary'
              : ''
          }`}
        />

        {manualCalMode && (
          <div className="w-full bg-warning-container text-on-warning-container rounded p-sm text-caption text-center font-medium">
            Langkah Kalibrasi: Ketuk <strong>2 ujung {activeReferenceLabel}</strong> ({formatIndonesianNumber(activeReferenceCm)} cm) pada foto di atas ({manualPoints.length}/2 titik).
          </div>
        )}

        {tapeActive && (
          <div className="w-full bg-primary-light text-on-primary-light rounded p-sm text-caption flex items-center justify-center gap-xs font-medium">
            <Move className="w-3.5 h-3.5 shrink-0" />
            <span>Tarik titik <strong>A</strong> (kepala) dan <strong>B</strong> (tumit) pada pita meteran untuk menyesuaikan ukuran.</span>
          </div>
        )}

        {/* Live Video Preview dengan HUD Pita Penggaris / Meteran Kamera */}
        {!hasSnapshot && inputMode === 'camera' && (
          cameraActive ? (
            <div className="relative w-full overflow-hidden rounded border border-surface/20">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full max-h-[380px] object-cover block"
              />

              {/* HUD Meteran / Penggaris Virtual di atas Kamera Live */}
              <div className="pointer-events-none absolute inset-0">
                {/* Pita Penggaris Vertikal di sisi kanan */}
                <div className="absolute right-0 top-0 bottom-0 w-9 bg-warning/85 border-l-2 border-text-primary/80 flex flex-col justify-between py-sm">
                  {Array.from({ length: 21 }, (_, idx) => {
                    const isMajor = idx % 5 === 0;
                    const labelCm = 100 - idx * 5;
                    return (
                      <div key={idx} className="flex items-center justify-between w-full">
                        <span
                          className={`block bg-text-primary ${
                            isMajor ? 'w-3.5 h-[2px]' : 'w-2 h-[1px] opacity-70'
                          }`}
                        />
                        {isMajor && (
                          <span className="text-[9px] font-bold text-text-primary pr-1 tabular-nums leading-none">
                            {labelCm}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Garis batas atas (Kepala) */}
                <div className="absolute left-3 right-11 top-[14%] border-t-2 border-dashed border-warning flex justify-start">
                  <span className="bg-text-primary/80 text-warning text-[10px] font-semibold px-xs py-0.5 rounded-b">
                    Batas Ubun-Ubun (A)
                  </span>
                </div>

                {/* Crosshair bidik tengah */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                  <div className="w-7 h-7 rounded-full border-2 border-warning/90 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-warning" />
                  </div>
                </div>

                {/* Garis batas bawah (Tumit) */}
                <div className="absolute left-3 right-11 bottom-[14%] border-b-2 border-dashed border-warning flex justify-between items-end">
                  <span className="bg-text-primary/80 text-warning text-[10px] font-semibold px-xs py-0.5 rounded-t">
                    Batas Tumit / Kaki (B)
                  </span>
                  {measureMode !== 'no_paper_3d' && (
                    <span className="bg-primary-dark/90 text-surface text-[10px] font-medium px-xs py-0.5 rounded-t">
                      Skala: {measureMode === 'auto_a4' ? 'Kertas A4' : activeReferenceLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-sm py-xl">
              {cameraError ? (
                <VideoOff className="w-10 h-10 opacity-80" aria-hidden="true" />
              ) : (
                <Ruler className="w-12 h-12 text-warning opacity-90" aria-hidden="true" />
              )}
              <p className="text-body-md text-center opacity-90">
                {cameraError ? 'Kamera Tidak Tersedia' : 'Pratinjau Meteran Kamera Web-CV'}
              </p>
              <p className="text-caption opacity-75 text-center max-w-xs">
                {cameraError ||
                  'Aktifkan kamera untuk menampilkan pita penggaris langsung dan mengukur tinggi anak.'}
              </p>
            </div>
          )
        )}

        {/* Upload Dropzone */}
        {!hasSnapshot && inputMode === 'upload' && (
          <div className="w-full py-xl flex flex-col items-center justify-center gap-sm border border-dashed border-surface/30 rounded">
            <Upload className="w-10 h-10 opacity-80" aria-hidden="true" />
            <p className="text-body-md text-center opacity-90">
              Pilih Foto Seluruh Badan (JPG / PNG)
            </p>
            <p className="text-caption opacity-70 text-center px-md">
              Foto diproses langsung oleh OpenCV.js &amp; Meteran Interaktif di perangkat Anda tanpa diunggah ke server.
            </p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadPhoto}
          className="hidden"
        />

        {/* Primary Capture / Upload Action */}
        {inputMode === 'camera' ? (
          !cameraActive ? (
            <button
              type="button"
              onClick={() => startCamera()}
              className="w-full h-[44px] rounded bg-primary-dark text-on-primary-dark font-label text-label-lg flex items-center justify-center gap-sm hover:opacity-90"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Aktifkan Kamera Meteran</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCaptureFromCamera}
              disabled={processing || !requiredEnginesReady}
              className="w-full h-[44px] rounded bg-primary-dark text-on-primary-dark font-label text-label-lg flex items-center justify-center gap-sm hover:opacity-90 disabled:opacity-60"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses Skala &amp; Meteran...</span>
                </>
              ) : !requiredEnginesReady ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyiapkan Engine Web-CV...</span>
                </>
              ) : (
                <>
                  {measureMode === 'tape_measure' ? (
                    <Ruler className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <ScanLine className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {measureMode === 'tape_measure'
                      ? 'Bekukan Kamera & Ukur dengan Meteran'
                      : 'Ambil Foto & Estimasi Tinggi Badan'}
                  </span>
                </>
              )}
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={processing || !requiredEnginesReady}
            className="w-full h-[44px] rounded bg-primary-dark text-on-primary-dark font-label text-label-lg flex items-center justify-center gap-sm hover:opacity-90 disabled:opacity-60"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses Citra &amp; Meteran...</span>
              </>
            ) : !requiredEnginesReady ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyiapkan Engine Web-CV...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>{hasSnapshot ? 'Pilih Foto Lain' : 'Pilih Foto dari Perangkat'}</span>
              </>
            )}
          </button>
        )}
      </section>

      {/* Diagnostic Feedback + Opsi Fallback Instan */}
      {analysisError && (
        <section className="bg-danger-container border border-danger rounded-card p-lg flex flex-col gap-md text-on-danger-container">
          <div className="flex items-start gap-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-xs" />
            <div className="flex flex-col gap-xs">
              <p className="font-label text-label-sm font-semibold">Deteksi Otomatis Belum Lengkap</p>
              <p className="text-caption">{analysisError}</p>
            </div>
          </div>

          <div className="flex flex-col gap-sm">
            <button
              type="button"
              onClick={() => {
                setMeasureMode('tape_measure');
                setAnalysisError('');
                if (a4Result?.detected) {
                  activateInteractiveTape(
                    a4Result.pxPerCm,
                    a4Result,
                    poseResult,
                    null,
                    `Meteran Kamera — Skala A4 (${a4Result.pxPerCm.toFixed(1)} px/cm)`
                  );
                } else {
                  setManualCalMode(true);
                  setManualPoints([]);
                }
              }}
              className="w-full h-[40px] rounded bg-surface border border-border text-primary-dark font-label text-label-sm flex items-center justify-center gap-xs hover:bg-soft-mint"
            >
              <Ruler className="w-4 h-4" />
              <span>Buka Meteran Kamera (Tarik Pita A ↔ B)</span>
            </button>

            {poseResult?.detected && poseResult.worldEstimatedCm && (
              <button
                type="button"
                onClick={() => {
                  setMeasureMode('no_paper_3d');
                  applyNoPaper3DMode(poseResult);
                }}
                className="w-full h-[40px] rounded bg-primary-dark text-on-primary-dark font-label text-label-sm flex items-center justify-center gap-xs hover:opacity-90"
              >
                <Sparkles className="w-4 h-4" />
                <span>Hitung Cepat Tanpa Kertas (MediaPipe 3D Pose)</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Result Card */}
      {estimatedCm !== null && (
        <section className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-md">
          <div className="flex flex-wrap items-center justify-between gap-xs">
            <span className="px-md py-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
              Hasil Pre-Screening Mandiri — Perlu Validasi Posyandu
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-sm">
            <div className="flex items-baseline gap-sm">
              <span className="font-display text-display-lg-mobile text-text-primary tabular-nums">
                {formatIndonesianNumber(estimatedCm)}
              </span>
              <span className="font-headline text-headline-sm text-text-secondary">cm (Estimasi Awal)</span>
            </div>

            {!tapeActive && calibratedPxPerCm && (
              <button
                type="button"
                onClick={() =>
                  activateInteractiveTape(
                    calibratedPxPerCm,
                    a4Result,
                    poseResult,
                    manualPoints.length === 2 ? manualPoints : null,
                    `Meteran Kamera — Penyesuaian Manual (${calibratedPxPerCm.toFixed(1)} px/cm)`
                  )
                }
                className="inline-flex items-center gap-xs px-sm py-xs rounded bg-soft-mint border border-border text-primary-dark text-caption font-semibold hover:bg-primary-light"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Sesuaikan Pita</span>
              </button>
            )}
          </div>

          {is3DEstimate && (
            <div className="bg-warning-container border border-warning rounded p-md flex items-start gap-xs text-on-warning-container text-caption">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Hasil ini dihitung tanpa objek pembanding (3D Pose MediaPipe). Untuk akurasi lebih baik pada balita, gunakan mode Meteran Kamera dengan Kertas A4 atau Keramik Lantai.
              </span>
            </div>
          )}

          <div className="bg-soft-mint border border-border rounded p-md flex flex-col gap-xs text-caption text-text-secondary">
            <span>
              Anak:{' '}
              <strong className="text-text-primary">
                {child ? `${child.name} (${child.id})` : 'Belum terdaftar di Posyandu'}
              </strong>
            </span>
            <span>Metode Kalibrasi: <strong className="text-text-primary">{calibrationMethod}</strong></span>
            {poseResult?.orientation && (
              <span>Orientasi Tubuh: <strong className="text-text-primary">{poseResult.orientation}</strong></span>
            )}
          </div>

          {submitted ? (
            <div className="bg-success-container border border-primary rounded p-md flex items-center gap-sm text-on-success-container text-caption font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Estimasi Web-CV berhasil dikirim ke antrean Validasi Bidan/Kader di Posyandu Lestari.
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSendToPosyandu}
              className="w-full h-[44px] rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
            >
              Kirim ke Dashboard Petugas untuk Validasi
            </button>
          )}
        </section>
      )}
    </IbuLayout>
  );
}
