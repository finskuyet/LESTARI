/**
 * ============================================================================
 * LESTARI — Google Apps Script Auto-Sync untuk Google Sheets
 * ============================================================================
 * Cara pasang (1x saja, 100% gratis):
 * 1. Buka Google Sheets baru (https://sheets.new) lalu beri nama "Data LESTARI Posyandu".
 * 2. Klik menu: Ekstensi (Extensions) -> Apps Script.
 * 3. Hapus isi editor, tempel (paste) seluruh script ini, lalu klik Simpan (Ctrl+S).
 * 4. Klik tombol "Terapkan" (Deploy) -> "Deployment baru" (New deployment).
 * 5. Pilih jenis: "Aplikasi web" (Web app).
 *    - Jalankan sebagai (Execute as): Saya (Me)
 *    - Yang memiliki akses (Who has access): Siapa saja (Anyone)
 * 6. Klik "Terapkan" (Deploy), beri izin akses, lalu salin "URL Aplikasi Web" (/exec).
 * 7. Tempel URL tersebut di menu "Google Sheets" pada aplikasi LESTARI.
 * ============================================================================
 */

function doPost(e) {
  try {
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(rawBody);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (Array.isArray(payload.toddlers)) {
      writeFormattedSheet(
        ss,
        'Data Balita',
        [
          'No',
          'ID Balita',
          'NIK Anak',
          'Nama Balita',
          'Tanggal Lahir',
          'Usia (Bln)',
          'Jenis Kelamin',
          'Nama Ibu',
          'Nomor WhatsApp',
          'Alamat',
          'Kartu KMS',
          'Berat Badan (kg)',
          'Tinggi Badan (cm)',
          'Lingkar Kepala (cm)',
          'Lingkar Perut (cm)',
          'Status Vaksinasi',
          'Catatan Vaksinasi',
          'Pemeriksaan Terakhir',
          'Status Pemantauan',
        ],
        payload.toddlers,
        [2, 8], // Indeks 0-based kolom teks (NIK & No. WA)
        15, // Indeks kolom Status Vaksinasi
        18 // Indeks kolom Status Pemantauan
      );
    }

    if (Array.isArray(payload.checkups)) {
      writeFormattedSheet(
        ss,
        'Riwayat Pemeriksaan',
        [
          'No',
          'ID Pemeriksaan',
          'Tanggal',
          'ID Balita',
          'Nama Balita',
          'Nama Ibu',
          'Nomor WhatsApp',
          'Berat Badan (kg)',
          'Tinggi Badan (cm)',
          'Lingkar Kepala (cm)',
          'Lingkar Perut (cm)',
          'Status Vaksinasi',
          'Catatan Vaksinasi',
          'Sumber Data',
          'Pemeriksa',
          'Status Validasi',
          'Catatan Petugas',
        ],
        payload.checkups,
        [6], // Indeks kolom Nomor WhatsApp
        11, // Indeks kolom Status Vaksinasi
        15 // Indeks kolom Status Validasi
      );
    }

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        updatedAt: new Date().toISOString(),
        toddlersCount: (payload.toddlers || []).length,
        checkupsCount: (payload.checkups || []).length,
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: 'LESTARI Google Sheets Auto-Sync Aktif' })
  ).setMimeType(ContentService.MimeType.JSON);
}

function writeFormattedSheet(
  ss,
  sheetName,
  headers,
  rows,
  textColIndices,
  vaccineColIdx,
  statusColIdx
) {
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  sheet.clear();

  // Baris 1: Judul Laporan LESTARI
  var totalCols = headers.length;
  var nowStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd MMM yyyy, HH:mm') + ' WIB';
  sheet.getRange(1, 1, 1, totalCols).merge();
  sheet
    .getRange(1, 1)
    .setValue('LESTARI POSYANDU DESA NGADIJAYAN — ' + sheetName.toUpperCase() + ' (Sinkron: ' + nowStr + ')')
    .setBackground('#17634D')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setFontFamily('Arial')
    .setFontSize(11)
    .setHorizontalAlignment('left')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 34);

  // Baris 2: Header Kolom
  var headerRange = sheet.getRange(2, 1, 1, totalCols);
  headerRange
    .setValues([headers])
    .setBackground('#2E8B68')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setFontFamily('Arial')
    .setFontSize(10)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setWrap(true);
  sheet.setRowHeight(2, 30);

  // Bekukan 2 baris teratas agar judul & header tetap terlihat saat scroll
  sheet.setFrozenRows(2);

  if (!rows || rows.length === 0) {
    return;
  }

  // Pastikan kolom teks (NIK & No. WA) diformat plain text '@' sebelum diisi
  for (var t = 0; t < textColIndices.length; t++) {
    sheet.getRange(3, textColIndices[t] + 1, rows.length, 1).setNumberFormat('@');
  }

  // Tulis seluruh baris data sekaligus (cepat & rapi)
  var dataRange = sheet.getRange(3, 1, rows.length, totalCols);
  dataRange
    .setValues(rows)
    .setFontFamily('Arial')
    .setFontSize(10)
    .setVerticalAlignment('middle')
    .setWrap(true);

  // Zebra striping + warna status otomatis
  for (var r = 0; r < rows.length; r++) {
    var rowNum = r + 3;
    sheet.setRowHeight(rowNum, 26);
    var bgColor = r % 2 === 0 ? '#FFFFFF' : '#F2FAF5';
    sheet.getRange(rowNum, 1, 1, totalCols).setBackground(bgColor);

    // Rata tengah untuk kolom No
    sheet.getRange(rowNum, 1).setHorizontalAlignment('center');

    // Pewarnaan kolom Status Vaksinasi
    if (vaccineColIdx >= 0) {
      var vVal = String(rows[r][vaccineColIdx] || '');
      var vCell = sheet.getRange(rowNum, vaccineColIdx + 1);
      vCell.setHorizontalAlignment('center').setFontWeight('bold');
      if (vVal.indexOf('Sudah') !== -1) {
        vCell.setBackground('#E6F5EC').setFontColor('#14533C');
      } else {
        vCell.setBackground('#FEF3C7').setFontColor('#92400E');
      }
    }

    // Pewarnaan kolom Status Pemantauan / Validasi
    if (statusColIdx >= 0) {
      var sVal = String(rows[r][statusColIdx] || '');
      var sCell = sheet.getRange(rowNum, statusColIdx + 1);
      sCell.setHorizontalAlignment('center').setFontWeight('bold');
      if (sVal.indexOf('Normal') !== -1 || sVal.indexOf('Sudah Divalidasi') !== -1) {
        sCell.setBackground('#E6F5EC').setFontColor('#14533C');
      } else if (sVal.indexOf('Tindak Lanjut') !== -1 || sVal.indexOf('Ditolak') !== -1) {
        sCell.setBackground('#FEE2E2').setFontColor('#991B1B');
      } else {
        sCell.setBackground('#FEF3C7').setFontColor('#92400E');
      }
    }
  }

  // Border tipis rapi pada seluruh tabel
  sheet
    .getRange(2, 1, rows.length + 1, totalCols)
    .setBorder(true, true, true, true, true, true, '#D1DDD6', SpreadsheetApp.BorderStyle.SOLID);

  // Auto-fit lebar kolom + sedikit padding agar tidak terpotong
  sheet.autoResizeColumns(1, totalCols);
  for (var c = 1; c <= totalCols; c++) {
    var currentW = sheet.getColumnWidth(c);
    sheet.setColumnWidth(c, Math.min(Math.max(currentW + 18, 90), 280));
  }
}
