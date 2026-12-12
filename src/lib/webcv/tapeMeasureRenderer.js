// Renderer pita meteran interaktif (seperti aplikasi penggaris / meteran kamera)
// Menggambar garis pita pengukur, takik skala per 1 cm / 5 cm / 10 cm, titik geser A & B, dan label cm real-time

export function drawTapeMeasureOverlay(
  canvas,
  { pointA, pointB, pxPerCm, a4Result = null, refPoints = null, refLabel = '', activeHandle = null }
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // 1. Gambar kotak A4 otomatis bila terdeteksi OpenCV
  if (a4Result?.detected && a4Result.corners) {
    const pts = a4Result.corners;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(46, 139, 104, 0.14)';
    ctx.fill();
    ctx.lineWidth = Math.max(2, canvas.width * 0.003);
    ctx.strokeStyle = '#2E8B68';
    ctx.stroke();

    ctx.fillStyle = '#17634D';
    ctx.fillRect(pts[0].x, Math.max(0, pts[0].y - 22), 110, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillText('Skala A4 Aktif', pts[0].x + 6, Math.max(14, pts[0].y - 8));
    ctx.restore();
  }

  // 2. Gambar garis referensi manual 2 titik (hijau tipis) bila dikalibrasi manual
  if (refPoints && refPoints.length === 2) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(refPoints[0].x, refPoints[0].y);
    ctx.lineTo(refPoints[1].x, refPoints[1].y);
    ctx.strokeStyle = '#2E8B68';
    ctx.lineWidth = Math.max(2, canvas.width * 0.003);
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    refPoints.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#2E8B68';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    if (refLabel) {
      const mx = (refPoints[0].x + refPoints[1].x) / 2;
      const my = (refPoints[0].y + refPoints[1].y) / 2;
      ctx.fillStyle = 'rgba(23, 99, 77, 0.9)';
      ctx.fillRect(mx - 48, my - 11, 96, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(refLabel, mx, my + 3);
    }
    ctx.restore();
  }

  if (!pointA || !pointB) return null;

  const dx = pointB.x - pointA.x;
  const dy = pointB.y - pointA.y;
  const distPx = Math.hypot(dx, dy);
  const measuredCm = pxPerCm && pxPerCm > 0 ? Number((distPx / pxPerCm).toFixed(1)) : null;

  const ux = distPx > 0 ? dx / distPx : 0;
  const uy = distPx > 0 ? dy / distPx : 1;
  // Vektor tegak lurus untuk takik penggaris (ruler ticks)
  const nx = -uy;
  const ny = ux;

  ctx.save();

  // 3. Pita meteran utama (kuning hangat seperti meteran fisik dengan tepi gelap agar terbaca di segala latar)
  const tapeWidth = Math.max(10, Math.min(18, canvas.width * 0.022));
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(pointA.x, pointA.y);
  ctx.lineTo(pointB.x, pointB.y);
  ctx.strokeStyle = 'rgba(36, 53, 46, 0.72)';
  ctx.lineWidth = tapeWidth + 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(pointA.x, pointA.y);
  ctx.lineTo(pointB.x, pointB.y);
  ctx.strokeStyle = 'rgba(244, 201, 93, 0.92)'; // warna Warning/Meteran LESTARI
  ctx.lineWidth = tapeWidth;
  ctx.stroke();

  // 4. Takik skala (tick marks) per 1 cm, 5 cm, dan 10 cm pada pita meteran
  if (pxPerCm && pxPerCm > 2 && measuredCm !== null) {
    const totalWholeCm = Math.floor(measuredCm);
    const stepCm = pxPerCm < 4 ? 5 : 1; // Hindari terlalu rapat pada gambar jauh

    ctx.strokeStyle = '#24352E';
    for (let cm = 0; cm <= totalWholeCm; cm += stepCm) {
      const offsetPx = cm * pxPerCm;
      if (offsetPx > distPx) break;

      const tx = pointA.x + ux * offsetPx;
      const ty = pointA.y + uy * offsetPx;

      const isMajor10 = cm % 10 === 0;
      const isMid5 = cm % 5 === 0;
      const tickHalf = isMajor10 ? tapeWidth * 0.48 : isMid5 ? tapeWidth * 0.34 : tapeWidth * 0.2;

      ctx.beginPath();
      ctx.moveTo(tx - nx * (tapeWidth * 0.48), ty - ny * (tapeWidth * 0.48));
      ctx.lineTo(tx - nx * (tapeWidth * 0.48 - tickHalf * 1.6), ty - ny * (tapeWidth * 0.48 - tickHalf * 1.6));
      ctx.lineWidth = isMajor10 ? 2 : 1;
      ctx.stroke();

      // Tulis angka tiap kelipatan 10 cm (kecuali 0) di samping pita meteran
      if (isMajor10 && cm > 0 && cm < totalWholeCm - 2) {
        const labelX = tx + nx * (tapeWidth * 0.9 + 12);
        const labelY = ty + ny * (tapeWidth * 0.9 + 12);
        ctx.fillStyle = 'rgba(36, 53, 46, 0.85)';
        ctx.fillRect(labelX - 13, labelY - 8, 26, 15);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(cm), labelX, labelY + 3);
      }
    }
  }

  // 5. Garis siku pembatas di ujung A dan B (seperti ujung meteran/kaliper)
  const capLen = tapeWidth * 1.4;
  [pointA, pointB].forEach((pt) => {
    ctx.beginPath();
    ctx.moveTo(pt.x - nx * capLen, pt.y - ny * capLen);
    ctx.lineTo(pt.x + nx * capLen, pt.y + ny * capLen);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pt.x - nx * capLen, pt.y - ny * capLen);
    ctx.lineTo(pt.x + nx * capLen, pt.y + ny * capLen);
    ctx.strokeStyle = '#17634D';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // 6. Titik handle geser (A & B)
  const handleRadius = Math.max(11, Math.min(16, canvas.width * 0.02));
  [
    { key: 'A', pt: pointA },
    { key: 'B', pt: pointB },
  ].forEach(({ key, pt }) => {
    const isActive = activeHandle === key;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, isActive ? handleRadius + 3 : handleRadius, 0, Math.PI * 2);
    ctx.fillStyle = isActive ? '#2E8B68' : '#17634D';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(key, pt.x, pt.y + 0.5);
  });

  // 7. Pill angka hasil pengukuran di tengah pita meteran
  if (measuredCm !== null) {
    const midX = (pointA.x + pointB.x) / 2;
    const midY = (pointA.y + pointB.y) / 2;
    const label = `${String(measuredCm.toFixed(1)).replace('.', ',')} cm`;
    const pillW = 94;
    const pillH = 28;

    ctx.fillStyle = '#17634D';
    ctx.beginPath();
    ctx.roundRect(midX - pillW / 2, midY - pillH / 2, pillW, pillH, 14);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, midX, midY + 0.5);
  }

  ctx.restore();
  return measuredCm;
}
