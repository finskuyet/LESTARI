import QRCode from 'qrcode';

/**
 * Mengecek dukungan Web NFC API di browser (Chrome Android dengan koneksi HTTPS / localhost)
 */
export function getWebNfcCapability() {
  if (typeof window === 'undefined') {
    return { supported: false, reason: 'Lingkungan bukan browser.' };
  }
  if (!window.isSecureContext) {
    return {
      supported: false,
      reason:
        'Web NFC hanya aktif pada koneksi aman HTTPS (atau localhost). Deploy ke Vercel/Netlify agar HTTPS aktif di HP Android, atau gunakan tab Scanner QR.',
    };
  }
  if (!('NDEFReader' in window)) {
    return {
      supported: false,
      reason:
        'Browser/perangkat ini belum mendukung Web NFC (khusus Google Chrome di HP Android dengan fitur NFC aktif). Gunakan tab Scanner QR yang berjalan di semua HP (Android & iPhone).',
    };
  }
  return { supported: true, reason: '' };
}

/**
 * Memulai pembacaan kartu NFC fisik lewat Web NFC API (HP Android)
 * Mengembalikan fungsi stop() untuk menghentikan scan secara bersih.
 */
export async function startWebNfcScan({ onReading, onError }) {
  const cap = getWebNfcCapability();
  if (!cap.supported) {
    throw new Error(cap.reason);
  }

  const controller = new AbortController();
  const reader = new window.NDEFReader();

  reader.addEventListener(
    'reading',
    (event) => {
      const serialNumber = event.serialNumber || '';
      const texts = [];

      if (event.message?.records) {
        for (const record of event.message.records) {
          try {
            if (record.recordType === 'text' || record.recordType === 'url') {
              const decoder = new TextDecoder(record.encoding || 'utf-8');
              const decoded = decoder.decode(record.data).trim();
              if (decoded) texts.push(decoded);
            }
          } catch {
            // abaikan record yang tidak bisa didekode teks
          }
        }
      }

      onReading?.({
        serialNumber,
        tokenText: texts[0] || '',
        allTexts: texts,
      });
    },
    { signal: controller.signal }
  );

  reader.addEventListener(
    'readingerror',
    () => {
      onError?.('Gagal membaca chip NFC. Dekatkan kembali kartu KMS ke bagian belakang HP dengan stabil.');
    },
    { signal: controller.signal }
  );

  await reader.scan({ signal: controller.signal });

  return () => {
    try {
      controller.abort();
    } catch {
      // abaikan
    }
  };
}

/**
 * Menulis token KMS (misal: KMS-NGD-001) ke kartu NFC fisik kosong (NTAG213/215/216) dari HP Android
 */
export async function writeWebNfcToken(token) {
  const cap = getWebNfcCapability();
  if (!cap.supported) {
    throw new Error(cap.reason);
  }
  const reader = new window.NDEFReader();
  await reader.write({
    records: [{ recordType: 'text', data: token }],
  });
}

/**
 * Menghasilkan gambar QR Code asli (Data URL PNG) yang dapat langsung dipindai kamera HP
 */
export async function generateKmsQrDataUrl(token) {
  return QRCode.toDataURL(token, {
    width: 220,
    margin: 1,
    color: {
      dark: '#17634D',
      light: '#FFFFFF',
    },
  });
}
