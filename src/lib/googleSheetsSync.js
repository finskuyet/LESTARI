/**
 * Layanan Integrasi & Auto-Sync Google Sheets untuk LESTARI
 *
 * Mendukung 2 jalur nyata (100% gratis, rapi per kolom):
 * 1. Auto-Sync Otomatis ke Google Sheets via Google Apps Script Web App URL (/exec).
 *    Setiap tambah/edit balita, input pemeriksaan, atau validasi Bidan otomatis
 *    memperbarui sheet "Data Balita" & "Riwayat Pemeriksaan" lengkap dengan warna,
 *    header beku, border, dan lebar kolom otomatis.
 * 2. Salin Tabel Rapi (TSV) & Buka Google Sheets Baru (https://sheets.new) untuk
 *    langsung ditempel (Ctrl+V) rapi per kolom tanpa konfigurasi apa pun.
 */

export const DEFAULT_LESTARI_SPREADSHEET_URL =
  import.meta.env.VITE_GOOGLE_SHEETS_URL ||
  'https://docs.google.com/spreadsheets/d/1ZfJHsrPKEAqSxWdpPbTJOM4pOHNhheTwUPOA99-ney4/edit';

export const ENV_GOOGLE_SHEETS_WEBHOOK_URL =
  import.meta.env.VITE_GOOGLE_SHEETS_WEBHOOK_URL || '';

export const INITIAL_GOOGLE_SHEETS_CONFIG = {
  webhookUrl: ENV_GOOGLE_SHEETS_WEBHOOK_URL,
  spreadsheetUrl: DEFAULT_LESTARI_SPREADSHEET_URL,
  autoSyncEnabled: true,
  lastSyncAt: '',
  lastSyncStatus: 'idle', // 'idle' | 'syncing' | 'synced' | 'error'
  lastSyncMessage: '',
};

export const TODDLER_SHEET_HEADERS = [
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
];

export const CHECKUP_SHEET_HEADERS = [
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
];

function formatNumDisplay(val) {
  if (val === null || val === undefined || val === '' || Number.isNaN(Number(val))) {
    return '-';
  }
  return Number(val).toFixed(1).replace('.', ',');
}

function cleanText(val) {
  return String(val ?? '-')
    .replace(/[\t\r\n]+/g, ' ')
    .trim() || '-';
}

export function buildToddlersSheetRows(toddlers = []) {
  return toddlers.map((t, idx) => [
    idx + 1,
    cleanText(t.id),
    cleanText(t.nik || '-'),
    cleanText(t.name),
    cleanText(t.birthDateLabel || t.birthDate || '-'),
    t.ageMonths ?? '-',
    cleanText(t.gender || '-'),
    cleanText(t.motherName || '-'),
    cleanText(t.motherWa || '-'),
    cleanText(t.address || '-'),
    cleanText(t.kmsToken || '-'),
    formatNumDisplay(t.lastWeightKg),
    formatNumDisplay(t.lastHeightCm),
    formatNumDisplay(t.lastHeadCircCm),
    formatNumDisplay(t.lastWaistCircCm),
    t.vaccineStatus === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin',
    cleanText(t.vaccineNotes || '-'),
    cleanText(t.lastMeasuredDate || '-'),
    cleanText(t.status || '-'),
  ]);
}

export function buildCheckupsSheetRows(checkups = []) {
  return checkups.map((c, idx) => [
    idx + 1,
    cleanText(c.id),
    cleanText(c.date),
    cleanText(c.childId),
    cleanText(c.childName),
    cleanText(c.motherName || '-'),
    cleanText(c.motherWa || '-'),
    formatNumDisplay(c.weightKg),
    formatNumDisplay(c.heightCm),
    formatNumDisplay(c.headCircCm),
    formatNumDisplay(c.waistCircCm),
    c.vaccineStatus === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin',
    cleanText(c.vaccineNotes || '-'),
    cleanText(c.source || '-'),
    cleanText(c.examiner || '-'),
    cleanText(c.status || '-'),
    cleanText(c.note || '-'),
  ]);
}

/**
 * Validasi apakah URL adalah endpoint Google Apps Script Web App (/exec) yang valid
 */
export function isValidAppsScriptUrl(url) {
  const trimmed = String(url || '').trim();
  return /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(\?.*)?$/i.test(trimmed);
}

/**
 * Kirim seluruh data Balita & Riwayat Pemeriksaan secara otomatis ke Google Sheets
 * melalui Google Apps Script Web App URL.
 */
export async function pushDataToGoogleSheets({ webhookUrl, toddlers = [], checkups = [] }) {
  const cleanUrl = String(webhookUrl || '').trim();
  if (!isValidAppsScriptUrl(cleanUrl)) {
    return {
      ok: false,
      error:
        'URL Web App Google Apps Script tidak valid. Pastikan diawali https://script.google.com/macros/s/... dan diakhiri /exec.',
    };
  }

  const payload = {
    source: 'LESTARI Posyandu Desa Ngadijayan',
    syncedAt: new Date().toISOString(),
    toddlers: buildToddlersSheetRows(toddlers),
    checkups: buildCheckupsSheetRows(checkups),
  };

  try {
    // Google Apps Script Web App sering melakukan redirect 302 yang memicu CORS preflight bila memakai application/json;
    // text/plain + no-cors menjamin payload JSON terkirim mulus langsung dari browser ke Apps Script doPost(e).
    await fetch(cleanUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    return {
      ok: true,
      toddlersCount: payload.toddlers.length,
      checkupsCount: payload.checkups.length,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err?.message ||
        'Gagal mengirim data ke Google Sheets. Periksa koneksi internet dan pastikan deployment Apps Script disetel "Anyone".',
    };
  }
}

/**
 * Salin data balita dalam format TSV (Tab-Separated Values) yang langsung rapi
 * saat ditempel (Ctrl+V) di Google Sheets (https://sheets.new).
 * Menambahkan apostrof tipis pada nomor +62 dan NIK 16 digit agar Google Sheets
 * tidak mengubahnya menjadi rumus atau notasi ilmiah.
 */
export async function copyToddlersForGoogleSheets(toddlers = []) {
  const rows = buildToddlersSheetRows(toddlers);
  const safeCell = (val, colIdx) => {
    const str = cleanText(val);
    // Kolom NIK (2) & Nomor WhatsApp (8): tambahkan ' di awal jika valid agar tetap teks di Google Sheets
    if ((colIdx === 2 || colIdx === 8) && str !== '-') {
      return `'${str}`;
    }
    return str;
  };

  const tsvLines = [
    TODDLER_SHEET_HEADERS.join('\t'),
    ...rows.map((r) => r.map((v, idx) => safeCell(v, idx)).join('\t')),
  ];
  const tsv = tsvLines.join('\n');

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(tsv);
    return { ok: true, count: rows.length };
  }

  // Fallback jika Clipboard API tidak tersedia
  const ta = document.createElement('textarea');
  ta.value = tsv;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  return { ok: true, count: rows.length };
}

/**
 * Salinan Google Apps Script siap tempel di menu Ekstensi -> Apps Script Google Sheets
 */
export const APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  try {
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(rawBody);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (Array.isArray(payload.toddlers)) {
      writeFormattedSheet(ss, 'Data Balita', [
        'No','ID Balita','NIK Anak','Nama Balita','Tanggal Lahir','Usia (Bln)',
        'Jenis Kelamin','Nama Ibu','Nomor WhatsApp','Alamat','Kartu KMS',
        'Berat Badan (kg)','Tinggi Badan (cm)','Lingkar Kepala (cm)','Lingkar Perut (cm)',
        'Status Vaksinasi','Catatan Vaksinasi','Pemeriksaan Terakhir','Status Pemantauan'
      ], payload.toddlers, [2, 8], 15, 18);
    }

    if (Array.isArray(payload.checkups)) {
      writeFormattedSheet(ss, 'Riwayat Pemeriksaan', [
        'No','ID Pemeriksaan','Tanggal','ID Balita','Nama Balita','Nama Ibu',
        'Nomor WhatsApp','Berat Badan (kg)','Tinggi Badan (cm)','Lingkar Kepala (cm)',
        'Lingkar Perut (cm)','Status Vaksinasi','Catatan Vaksinasi','Sumber Data',
        'Pemeriksa','Status Validasi','Catatan Petugas'
      ], payload.checkups, [6], 11, 15);
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function writeFormattedSheet(ss, sheetName, headers, rows, textColIndices, vaccineColIdx, statusColIdx) {
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  sheet.clear();
  var totalCols = headers.length;
  var nowStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd MMM yyyy, HH:mm') + ' WIB';

  sheet.getRange(1, 1, 1, totalCols).merge();
  sheet.getRange(1, 1)
    .setValue('LESTARI POSYANDU DESA NGADIJAYAN — ' + sheetName.toUpperCase() + ' (Sinkron: ' + nowStr + ')')
    .setBackground('#17634D').setFontColor('#FFFFFF').setFontWeight('bold')
    .setFontFamily('Arial').setFontSize(11).setVerticalAlignment('middle');
  sheet.setRowHeight(1, 34);

  sheet.getRange(2, 1, 1, totalCols).setValues([headers])
    .setBackground('#2E8B68').setFontColor('#FFFFFF').setFontWeight('bold')
    .setFontFamily('Arial').setFontSize(10).setHorizontalAlignment('center')
    .setVerticalAlignment('middle').setWrap(true);
  sheet.setRowHeight(2, 30);
  sheet.setFrozenRows(2);

  if (!rows || rows.length === 0) return;

  for (var t = 0; t < textColIndices.length; t++) {
    sheet.getRange(3, textColIndices[t] + 1, rows.length, 1).setNumberFormat('@');
  }

  sheet.getRange(3, 1, rows.length, totalCols).setValues(rows)
    .setFontFamily('Arial').setFontSize(10).setVerticalAlignment('middle').setWrap(true);

  for (var r = 0; r < rows.length; r++) {
    var rowNum = r + 3;
    sheet.setRowHeight(rowNum, 26);
    sheet.getRange(rowNum, 1, 1, totalCols).setBackground(r % 2 === 0 ? '#FFFFFF' : '#F2FAF5');
    sheet.getRange(rowNum, 1).setHorizontalAlignment('center');

    if (vaccineColIdx >= 0) {
      var vVal = String(rows[r][vaccineColIdx] || '');
      var vCell = sheet.getRange(rowNum, vaccineColIdx + 1).setHorizontalAlignment('center').setFontWeight('bold');
      if (vVal.indexOf('Sudah') !== -1) vCell.setBackground('#E6F5EC').setFontColor('#14533C');
      else vCell.setBackground('#FEF3C7').setFontColor('#92400E');
    }
    if (statusColIdx >= 0) {
      var sVal = String(rows[r][statusColIdx] || '');
      var sCell = sheet.getRange(rowNum, statusColIdx + 1).setHorizontalAlignment('center').setFontWeight('bold');
      if (sVal.indexOf('Normal') !== -1 || sVal.indexOf('Sudah Divalidasi') !== -1) sCell.setBackground('#E6F5EC').setFontColor('#14533C');
      else if (sVal.indexOf('Tindak Lanjut') !== -1 || sVal.indexOf('Ditolak') !== -1) sCell.setBackground('#FEE2E2').setFontColor('#991B1B');
      else sCell.setBackground('#FEF3C7').setFontColor('#92400E');
    }
  }

  sheet.getRange(2, 1, rows.length + 1, totalCols)
    .setBorder(true, true, true, true, true, true, '#D1DDD6', SpreadsheetApp.BorderStyle.SOLID);
  sheet.autoResizeColumns(1, totalCols);
  for (var c = 1; c <= totalCols; c++) {
    sheet.setColumnWidth(c, Math.min(Math.max(sheet.getColumnWidth(c) + 18, 90), 280));
  }
}`;
