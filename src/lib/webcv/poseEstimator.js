import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';

// MediaPipe Pose Landmarker (berjalan 100% di browser via WebAssembly)
// Menggunakan WASM lokal yang cocok persis dengan @mediapipe/tasks-vision@1.4.0 di public/mediapipe/wasm
const LOCAL_WASM_URL = '/mediapipe/wasm';
const FALLBACK_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm';
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let landmarkerPromise = null;

async function createLandmarkerWithWasm(wasmBaseUrl) {
  const vision = await FilesetResolver.forVisionTasks(wasmBaseUrl);
  try {
    return await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: POSE_MODEL_URL,
        delegate: 'GPU',
      },
      runningMode: 'IMAGE',
      numPoses: 1,
      minPoseDetectionConfidence: 0.45,
      minPosePresenceConfidence: 0.45,
    });
  } catch {
    // Fallback ke CPU jika WebGL/GPU tidak tersedia pada perangkat
    return PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: POSE_MODEL_URL,
        delegate: 'CPU',
      },
      runningMode: 'IMAGE',
      numPoses: 1,
      minPoseDetectionConfidence: 0.45,
      minPosePresenceConfidence: 0.45,
    });
  }
}

export async function loadPoseLandmarker() {
  if (landmarkerPromise) return landmarkerPromise;

  landmarkerPromise = (async () => {
    try {
      return await createLandmarkerWithWasm(LOCAL_WASM_URL);
    } catch {
      return await createLandmarkerWithWasm(FALLBACK_WASM_URL);
    }
  })().catch((err) => {
    landmarkerPromise = null;
    throw new Error(
      `Gagal memuat MediaPipe Pose Landmarker: ${err?.message || 'Periksa koneksi internet untuk mengunduh model pose.'}`
    );
  });

  return landmarkerPromise;
}

const SKELETON_CONNECTIONS = [
  [11, 12], // Bahu kiri - kanan
  [11, 23], // Bahu kiri - pinggul kiri
  [12, 24], // Bahu kanan - pinggul kanan
  [23, 24], // Pinggul kiri - kanan
  [23, 25], // Pinggul kiri - lutut kiri
  [25, 27], // Lutut kiri - pergelangan kiri
  [27, 29], // Pergelangan kiri - tumit kiri
  [24, 26], // Pinggul kanan - lutut kanan
  [26, 28], // Lutut kanan - pergelangan kanan
  [28, 30], // Pergelangan kanan - tumit kanan
];

/**
 * Mendeteksi landmark tubuh anak dengan MediaPipe Pose dan menghitung panjang tubuh dalam piksel
 * Mendukung posisi berdiri (vertikal) maupun berbaring (horizontal) di atas alas ukur.
 */
export function detectBodyLengthPx(poseLandmarker, canvas) {
  const result = poseLandmarker.detect(canvas);

  if (!result.landmarks || result.landmarks.length === 0) {
    return {
      detected: false,
      reason:
        'Tubuh anak belum terdeteksi oleh MediaPipe Pose. Pastikan seluruh badan terlihat jelas di dalam kamera dengan pencahayaan merata.',
    };
  }

  const lm = result.landmarks[0];
  const width = canvas.width;
  const height = canvas.height;
  const toPx = (idx) => ({
    x: lm[idx].x * width,
    y: lm[idx].y * height,
    v: lm[idx].visibility ?? 1,
  });

  const nose = toPx(0);
  const leftEye = toPx(2);
  const rightEye = toPx(5);
  const leftShoulder = toPx(11);
  const rightShoulder = toPx(12);
  const leftHip = toPx(23);
  const rightHip = toPx(24);
  const leftAnkle = toPx(27);
  const rightAnkle = toPx(28);
  const leftHeel = toPx(29);
  const rightHeel = toPx(30);

  // Pastikan bagian atas (wajah/bahu) dan bawah (pergelangan/tumit) sama-sama terlihat
  const hasHead = Math.max(nose.v, leftEye.v, rightEye.v) >= 0.4;
  const hasShoulders = Math.max(leftShoulder.v, rightShoulder.v) >= 0.4;
  const hasFeet = Math.max(leftHeel.v, rightHeel.v, leftAnkle.v, rightAnkle.v) >= 0.35;

  if (!hasHead || !hasShoulders || !hasFeet) {
    return {
      detected: false,
      reason:
        'Seluruh tubuh anak (kepala hingga kaki/tumit) belum terlihat utuh. Mundurkan kamera agar ujung kepala dan kaki masuk dalam frame.',
    };
  }

  const eyeMid = {
    x: (leftEye.x + rightEye.x) / 2,
    y: (leftEye.y + rightEye.y) / 2,
  };
  const shoulderMid = {
    x: (leftShoulder.x + rightShoulder.x) / 2,
    y: (leftShoulder.y + rightShoulder.y) / 2,
  };
  const hipMid = {
    x: (leftHip.x + rightHip.x) / 2,
    y: (leftHip.y + rightHip.y) / 2,
  };

  // Vektor sumbu tubuh dari pinggul menuju bahu (unit vector menuju puncak kepala)
  const axisDx = shoulderMid.x - hipMid.x;
  const axisDy = shoulderMid.y - hipMid.y;
  const axisLen = Math.hypot(axisDx, axisDy) || 1;
  const ux = axisDx / axisLen;
  const uy = axisDy / axisLen;

  // Koreksi ubun-ubun (crown of head): MediaPipe berhenti di mata/telinga,
  // sehingga ditambahkan offset proporsional sepanjang sumbu tubuh (~58% jarak bahu-mata)
  const shoulderToEyeDist = Math.hypot(eyeMid.x - shoulderMid.x, eyeMid.y - shoulderMid.y);
  const crownOffset = shoulderToEyeDist * 0.58;
  const headCrown = {
    x: eyeMid.x + ux * crownOffset,
    y: eyeMid.y + uy * crownOffset,
  };

  // Titik kaki terjauh sepanjang sumbu tubuh (proyeksi negatif dari kepala)
  const footCandidates = [leftHeel, rightHeel, leftAnkle, rightAnkle].filter((p) => p.v >= 0.3);
  let furthestFoot = footCandidates[0];
  let maxProjDist = -Infinity;

  for (const foot of footCandidates) {
    const proj = (headCrown.x - foot.x) * ux + (headCrown.y - foot.y) * uy;
    if (proj > maxProjDist) {
      maxProjDist = proj;
      furthestFoot = foot;
    }
  }

  const bodyLengthPx = Math.max(0, maxProjDist);

  // Hitung estimasi 3D tanpa kertas dari MediaPipe worldLandmarks (satuan meter -> cm)
  let worldEstimatedCm = null;
  if (result.worldLandmarks && result.worldLandmarks.length > 0) {
    const wlm = result.worldLandmarks[0];
    const wEyeMid = {
      x: (wlm[2].x + wlm[5].x) / 2,
      y: (wlm[2].y + wlm[5].y) / 2,
      z: (wlm[2].z + wlm[5].z) / 2,
    };
    const wShoulderMid = {
      x: (wlm[11].x + wlm[12].x) / 2,
      y: (wlm[11].y + wlm[12].y) / 2,
      z: (wlm[11].z + wlm[12].z) / 2,
    };
    const wHipMid = {
      x: (wlm[23].x + wlm[24].x) / 2,
      y: (wlm[23].y + wlm[24].y) / 2,
      z: (wlm[23].z + wlm[24].z) / 2,
    };

    const wAxisDx = wShoulderMid.x - wHipMid.x;
    const wAxisDy = wShoulderMid.y - wHipMid.y;
    const wAxisDz = wShoulderMid.z - wHipMid.z;
    const wAxisLen = Math.hypot(wAxisDx, wAxisDy, wAxisDz) || 1;
    const wux = wAxisDx / wAxisLen;
    const wuy = wAxisDy / wAxisLen;
    const wuz = wAxisDz / wAxisLen;

    const wShoulderToEye = Math.hypot(
      wEyeMid.x - wShoulderMid.x,
      wEyeMid.y - wShoulderMid.y,
      wEyeMid.z - wShoulderMid.z
    );
    const wCrownOffset = wShoulderToEye * 0.58;
    const wHeadCrown = {
      x: wEyeMid.x + wux * wCrownOffset,
      y: wEyeMid.y + wuy * wCrownOffset,
      z: wEyeMid.z + wuz * wCrownOffset,
    };

    const wFootIndices = [29, 30, 27, 28];
    let maxWorldMeters = 0;
    for (const fIdx of wFootIndices) {
      const f = wlm[fIdx];
      const projM =
        (wHeadCrown.x - f.x) * wux +
        (wHeadCrown.y - f.y) * wuy +
        (wHeadCrown.z - f.z) * wuz;
      if (projM > maxWorldMeters) {
        maxWorldMeters = projM;
      }
    }

    if (maxWorldMeters > 0.3 && maxWorldMeters < 2.4) {
      worldEstimatedCm = Number((maxWorldMeters * 100).toFixed(1));
    }
  }

  return {
    detected: true,
    bodyLengthPx,
    worldEstimatedCm,
    landmarksPx: lm.map((p) => ({ x: p.x * width, y: p.y * height, v: p.visibility ?? 1 })),
    headCrown,
    footPoint: furthestFoot,
    orientation: Math.abs(uy) >= Math.abs(ux) ? 'Berdiri (Vertikal)' : 'Berbaring (Horizontal)',
  };
}

/**
 * Menggambar hasil deteksi OpenCV (kotak A4) & MediaPipe Pose (kerangka + garis ukur) ke canvas
 */
export function drawWebCVOverlay(canvas, { a4Result, poseResult, estimatedCm }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (a4Result?.detected && a4Result.corners) {
    const pts = a4Result.corners;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(46, 139, 104, 0.18)';
    ctx.fill();
    ctx.lineWidth = Math.max(2, canvas.width * 0.004);
    ctx.strokeStyle = '#2E8B68';
    ctx.stroke();

    ctx.fillStyle = '#17634D';
    ctx.fillRect(pts[0].x, Math.max(0, pts[0].y - 24), 115, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText('A4 Terdeteksi', pts[0].x + 8, Math.max(15, pts[0].y - 9));
    ctx.restore();
  }

  if (poseResult?.detected && poseResult.landmarksPx) {
    const pts = poseResult.landmarksPx;
    ctx.save();

    ctx.strokeStyle = '#5B9BD5';
    ctx.lineWidth = Math.max(2, canvas.width * 0.004);
    for (const [a, b] of SKELETON_CONNECTIONS) {
      if (pts[a].v > 0.35 && pts[b].v > 0.35) {
        ctx.beginPath();
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.lineTo(pts[b].x, pts[b].y);
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#164A7A';
    ctx.lineWidth = 2;
    [0, 11, 12, 23, 24, 25, 26, 27, 28, 29, 30].forEach((idx) => {
      if (pts[idx].v > 0.35) {
        ctx.beginPath();
        ctx.arc(pts[idx].x, pts[idx].y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });

    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#F4C95D';
    ctx.lineWidth = Math.max(3, canvas.width * 0.005);
    ctx.beginPath();
    ctx.moveTo(poseResult.headCrown.x, poseResult.headCrown.y);
    ctx.lineTo(poseResult.footPoint.x, poseResult.footPoint.y);
    ctx.stroke();
    ctx.setLineDash([]);

    [poseResult.headCrown, poseResult.footPoint].forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#F4C95D';
      ctx.fill();
      ctx.strokeStyle = '#24352E';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    if (estimatedCm) {
      const midX = (poseResult.headCrown.x + poseResult.footPoint.x) / 2;
      const midY = (poseResult.headCrown.y + poseResult.footPoint.y) / 2;
      const label = `~${String(estimatedCm.toFixed(1)).replace('.', ',')} cm`;
      ctx.fillStyle = '#17634D';
      ctx.fillRect(midX - 42, midY - 14, 84, 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, midX, midY + 3);
    }

    ctx.restore();
  }
}
