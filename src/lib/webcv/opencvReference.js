// Deteksi Kertas Referensi A4 (21,0 x 29,7 cm) menggunakan OpenCV.js
// Menghasilkan rasio kalibrasi pixel-per-cm (pxPerCm) & 4 sudut kertas untuk visualisasi overlay

export const A4_WIDTH_CM = 21.0;
export const A4_HEIGHT_CM = 29.7;
const A4_ASPECT_RATIO = A4_HEIGHT_CM / A4_WIDTH_CM; // ~1.414

function dist(p1, p2) {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

/**
 * Mengurutkan 4 titik sudut segi empat: [topLeft, topRight, bottomRight, bottomLeft]
 */
function orderQuadPoints(pts) {
  const sortedBySum = [...pts].sort((a, b) => a.x + a.y - (b.x + b.y));
  const topLeft = sortedBySum[0];
  const bottomRight = sortedBySum[3];

  const remaining = [sortedBySum[1], sortedBySum[2]];
  const sortedByDiff = remaining.sort((a, b) => a.y - a.x - (b.y - b.x));
  const topRight = sortedByDiff[0];
  const bottomLeft = sortedByDiff[1];

  return [topLeft, topRight, bottomRight, bottomLeft];
}

/**
 * Menjalankan deteksi kontur segi empat kertas A4 putih/terang pada canvas menggunakan OpenCV.js
 * @param {object} cv - Instance OpenCV.js
 * @param {HTMLCanvasElement} canvas - Canvas berisi snapshot foto/kamera
 * @returns {{ detected: boolean, pxPerCm?: number, corners?: Array<{x:number,y:number}>, confidence?: string, reason?: string }}
 */
export function detectA4Reference(cv, canvas) {
  const src = cv.imread(canvas);
  const gray = new cv.Mat();
  const blurred = new cv.Mat();
  const edges = new cv.Mat();
  const dilated = new cv.Mat();
  const kernel = cv.Mat.ones(3, 3, cv.CV_8U);
  const contours = new cv.MatVector();
  const hierarchy = new cv.Mat();

  try {
    const imgArea = src.rows * src.cols;
    const minArea = imgArea * 0.012; // Minimal 1,2% area gambar
    const maxArea = imgArea * 0.45;  // Maksimal 45% area gambar

    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.GaussianBlur(gray, blurred, new cv.Size(5, 5), 0);

    // Gabungkan deteksi tepi Canny untuk objek terang (kertas A4 di lantai/dinding kontras)
    cv.Canny(blurred, edges, 45, 140);
    cv.dilate(edges, dilated, kernel, new cv.Point(-1, -1), 1);

    cv.findContours(dilated, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

    let bestCandidate = null;

    for (let i = 0; i < contours.size(); i++) {
      const cnt = contours.get(i);
      const area = cv.contourArea(cnt);

      if (area < minArea || area > maxArea) {
        cnt.delete();
        continue;
      }

      const peri = cv.arcLength(cnt, true);
      const approx = new cv.Mat();
      cv.approxPolyDP(cnt, approx, 0.03 * peri, true);

      if (approx.rows === 4 && cv.isContourConvex(approx)) {
        const rawPoints = [];
        for (let j = 0; j < 4; j++) {
          rawPoints.push({
            x: approx.data32S[j * 2],
            y: approx.data32S[j * 2 + 1],
          });
        }
        const ordered = orderQuadPoints(rawPoints);
        const topW = dist(ordered[0], ordered[1]);
        const bottomW = dist(ordered[3], ordered[2]);
        const leftH = dist(ordered[0], ordered[3]);
        const rightH = dist(ordered[1], ordered[2]);

        const avgSide1 = (topW + bottomW) / 2;
        const avgSide2 = (leftH + rightH) / 2;
        const longSide = Math.max(avgSide1, avgSide2);
        const shortSide = Math.min(avgSide1, avgSide2);

        if (shortSide > 20) {
          const ratio = longSide / shortSide;
          const ratioDiff = Math.abs(ratio - A4_ASPECT_RATIO);

          // Toleransi perspektif kamera (ideal 1.414, rentang 1.15 - 1.72)
          if (ratio >= 1.15 && ratio <= 1.72) {
            // Periksa rata-rata kecerahan isi kontur (kertas A4 putih cenderung terang)
            const rect = cv.boundingRect(approx);
            const roi = gray.roi(rect);
            const meanVal = cv.mean(roi)[0];
            roi.delete();

            // Skor kandidat: kombinasi kecocokan rasio A4 + kecerahan kertas + ukuran wajar
            const score = (meanVal / 255) * 0.6 + Math.max(0, 1 - ratioDiff / 0.4) * 0.4;

            if (meanVal >= 110 && (!bestCandidate || score > bestCandidate.score)) {
              const pxPerCmLong = longSide / A4_HEIGHT_CM;
              const pxPerCmShort = shortSide / A4_WIDTH_CM;
              const pxPerCm = (pxPerCmLong + pxPerCmShort) / 2;

              bestCandidate = {
                score,
                pxPerCm,
                corners: ordered,
                ratio,
                meanLuminance: Math.round(meanVal),
              };
            }
          }
        }
      }

      approx.delete();
      cnt.delete();
    }

    if (!bestCandidate) {
      return {
        detected: false,
        reason:
          'Kertas referensi A4 (21 × 29,7 cm) belum terdeteksi. Pastikan seluruh 4 sudut kertas A4 putih terlihat jelas di atas alas/lantai yang kontras dan pencahayaan cukup.',
      };
    }

    return {
      detected: true,
      pxPerCm: bestCandidate.pxPerCm,
      corners: bestCandidate.corners,
      confidence: bestCandidate.score > 0.72 ? 'Tinggi' : 'Sedang',
      ratio: Number(bestCandidate.ratio.toFixed(2)),
    };
  } finally {
    src.delete();
    gray.delete();
    blurred.delete();
    edges.delete();
    dilated.delete();
    kernel.delete();
    contours.delete();
    hierarchy.delete();
  }
}
