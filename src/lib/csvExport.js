/**
 * Utilitas ekspor CSV yang rapi saat dibuka langsung di Microsoft Excel (Windows Indonesia & Internasional)
 * maupun Google Sheets.
 *
 * Fitur:
 * - Menambahkan directive `sep=;` pada baris pertama (tanpa BOM agar disembunyikan otomatis oleh Excel)
 *   sehingga setiap kolom langsung terpisah rapi dan tidak menumpuk di Kolom A.
 * - Menggunakan pemisah titik koma (`;`) dan CRLF (`\r\n`) sesuai standar Excel Windows.
 * - Mengamankan nomor telepon (+62...) dan NIK panjang (16 digit) agar tidak berubah menjadi rumus (#NAME?)
 *   atau notasi ilmiah (3.31E+15) di Excel.
 * - Menormalkan karakter non-ASCII umum (dash panjang/kutip melengkung) agar tidak muncul karakter aneh.
 */

function sanitizeAsciiText(val) {
  return String(val ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, ' ')
    .replace(/\r?\n/g, ' ')
    .trim();
}

/**
 * Mengubah satu sel menjadi string CSV aman untuk pemisah titik koma (`;`)
 * @param {string|number|null|undefined} rawValue
 * @param {{ asExcelText?: boolean }} [options]
 */
function formatCsvCell(rawValue, options = {}) {
  const cleaned = sanitizeAsciiText(rawValue);
  if (!cleaned) return '-';

  // Untuk nomor WA (+62...) atau NIK panjang, bungkus sebagai teks Excel (="...") agar tidak rusak
  if (options.asExcelText) {
    const escapedForFormula = cleaned.replace(/"/g, '""');
    return `"=""${escapedForFormula}"""`;
  }

  // Cegah formula injection jika teks bebas diawali =, +, -, atau @
  const safeVal =
    cleaned.length > 1 && /^[=+\-@]/.test(cleaned) ? `'${cleaned}` : cleaned;

  if (safeVal.includes(';') || safeVal.includes('"') || safeVal.includes('\n')) {
    return `"${safeVal.replace(/"/g, '""')}"`;
  }
  return safeVal;
}

/**
 * Format angka desimal ke format Indonesia (koma) agar bisa langsung diolah/dihitung di Excel Indonesia
 * tanpa bertabrakan dengan pemisah kolom `;`.
 */
export function formatCsvNumber(num, decimals = 1) {
  if (num === null || num === undefined || num === '' || Number.isNaN(Number(num))) {
    return '-';
  }
  return Number(num).toFixed(decimals).replace('.', ',');
}

/**
 * Bangun isi file CSV dengan directive `sep=;` dan unduh langsung ke perangkat pengguna.
 *
 * @param {{
 *   filename: string,
 *   headers: string[],
 *   rows: Array<Array<string | number | { value: any, asExcelText?: boolean }>>
 * }} params
 */
export function downloadCleanCsv({ filename, headers, rows }) {
  const headerLine = headers.map((h) => formatCsvCell(h)).join(';');
  const dataLines = rows.map((row) =>
    row
      .map((cell) => {
        if (cell && typeof cell === 'object' && 'value' in cell) {
          return formatCsvCell(cell.value, { asExcelText: Boolean(cell.asExcelText) });
        }
        return formatCsvCell(cell);
      })
      .join(';')
  );

  // Baris `sep=;` (tanpa BOM) dibaca & disembunyikan otomatis oleh Excel agar kolom langsung terpisah rapi
  const csvContent = ['sep=;', headerLine, ...dataLines].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
