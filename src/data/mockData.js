// Referensi utilitas & struktur awal kosong LESTARI — Posyandu Lestari, Desa Ngadijayan, Kec. Kartasura
// Seluruh data operasional (pengguna, balita, pemeriksaan, pesan WA, notifikasi, log) dimulai kosong (0)
// hingga diinput langsung oleh Bidan, Kader, Ibu, atau Administrator.

export const ASSETS = {
  heroIllustration:
    'https://lh3.googleusercontent.com/aida/ALJJyrCwdDePLE1SJr5lXflmYI389_dIF6OLAeMZO8DTEiJxZLYoXgij1os-Ge50bKU9Uy-IPhsrvaAhiO0zfNnQFBqXByZFaDP0iMmeSqmmELWkboy8t-hPqA70TmzGerWxhrlL0L20vEQhClf-Q2uceT9wjL92sppCcaVhll6eJ7dikvVbVn-5kfqFuQpG7w8V16IKmJhcrGUnXyhox-jj03COk6WMPOZpfmWj0G09m0gs1Ibg3O094sUisxig-YoJGA',
  loginIllustration:
    'https://lh3.googleusercontent.com/aida/ALJJyrD0s7I1OiCRmXeIONxFDu1s5hDq8X7ldX6sBBGG2KKWFliZprbBtWFjwGWj170tRjGZ2_kI2Z25nan6dAz5uhYMVFiq4oTLmIEEBR9WT16f5IBGnG8fxknMmSf-6cBzRQQL8bwd0ibeJR1TPdSkaHfeUzR4TyeQPi_iuZrme8YMW9FnjxJSvKCJ4Xc5dTSHSI_16nFFKExuxda5_vSLnMQLQN5VJ-f0nxnZw6jVX-G0M08lyN5sR80scVU8Cg',
  bidanAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrA0yd5nBAQXbwSUClRGOZRT2rh-NnXTbC1VDuea4z4h2v-zDtdFAqTLYFLHUu1ZgUt9pDyljx13Bd6_s17voR4vKu7nx-8Phb0oNR4BRdqRQuthuP8bluuvCJNVHMKi8Km0nAm6C2t75teA9fT7RRqYDlgADifd2q2PonrmEXNKAWdp7cFPhuW1mUPMk2DiG0iyS1JXzJtw3fM2GxQjKHGgtStd6kUexcVwWlo76DVRP2LWTkiTjFXx3TA',
  alyaAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrDJb26xFFoAjErG0fsP9YJ1VUF-s3-tj6THK_iUrR5Bf8l3S_RjFLy18jrteFsvhArne-60oLPwHgZm1MUtS8CQ4N8727-Ah3UVqNv9Du6NYQ69_wuwnSLgzbAedhuoaRqQk96h9x-YriHvmaSfei00WC7vSR6YTtwqtFxflUH4rx-XkdrulvjSJuDhc-fEoD7JCjHgPMILYBvnMH81epd6Z4TbEU6wG5ttCtgUGdN-HXYe53Nge0Hjpfsm',
};

// Seluruh data operasional dimulai kosong sebelum diinput
export const INITIAL_USERS = [];
export const INITIAL_CHILDREN = [];
export const INITIAL_CHECKUPS = [];
export const INITIAL_WA_MESSAGES = [];
export const INITIAL_ACTIVITY_LOGS = [];
export const INITIAL_NOTIFICATIONS = [];

/**
 * Generator kata sandi awal yang aman namun mudah diketik di HP oleh Bidan/Ibu
 */
export function generateReadablePassword() {
  const words = ['Lestari', 'Posyandu', 'Sehat', 'Tumbuh', 'Ceria', 'Balita'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${word}-${num}`;
}

export const MONTHLY_CHECKUPS_CHART = [
  { month: 'Jul', count: 0 },
  { month: 'Agu', count: 0 },
  { month: 'Sep', count: 0 },
  { month: 'Okt', count: 0 },
  { month: 'Nov', count: 0 },
  { month: 'Des', count: 0 },
];

export const INITIAL_SCHEDULE = {
  dateLabel: 'Belum dijadwalkan',
  timeRange: '-',
  location: 'Balai Desa Ngadijayan, Kec. Kartasura',
  shortTime: '-',
  shortLocation: 'Balai Desa Ngadijayan',
  reminderLabel: 'Belum diatur',
};

// Katalog referensi bahan pangan lokal untuk Kalkulator MPASI Hemat (dapat diedit Admin)
export const INITIAL_MPASI_INGREDIENTS = [
  { id: 'ing-telur', name: 'Telur', price: 2500, unit: '1 butir', category: 'Protein Hewani', defaultSelected: true },
  { id: 'ing-lele', name: 'Ikan Lele', price: 4500, unit: '1 ekor sedang', category: 'Protein Hewani', defaultSelected: true },
  { id: 'ing-tempe', name: 'Tempe', price: 2000, unit: '2 potong', category: 'Protein Nabati', defaultSelected: true },
  { id: 'ing-hati', name: 'Hati Ayam', price: 3000, unit: '1 pasang', category: 'Protein Hewani', defaultSelected: false },
  { id: 'ing-kembung', name: 'Ikan Kembung', price: 5500, unit: '1 ekor', category: 'Protein Hewani', defaultSelected: false },
  { id: 'ing-sayur', name: 'Sayuran Hijau', price: 1500, unit: '1 ikat kecil', category: 'Sayur & Serat', defaultSelected: true },
];

export const INITIAL_WA_CONFIG = {
  groupName: 'Grup Publik Posyandu Lestari Ngadijayan',
  groupInviteUrl: '',
  botPhone: '',
  autoRoutePublicToGroup: true,
};

/**
 * Simulasi estimasi indikator Z-score (mengacu struktur 3 indeks Permenkes RI No. 2/2020).
 */
export function simulateAnthropometryIndices(weightKg, heightCm, ageMonths) {
  const safeAge = Number(ageMonths) || 12;
  const expectedWeight = 3.2 + safeAge * 0.39;
  const expectedHeight = 50 + safeAge * 1.58;

  const zBbUVal = weightKg ? Number(((weightKg - expectedWeight) / 1.15).toFixed(2)) : null;
  const zTbUVal = heightCm ? Number(((heightCm - expectedHeight) / 3.0).toFixed(2)) : null;
  const zBbTbVal =
    weightKg && heightCm
      ? Number(((weightKg - (heightCm - 50) * 0.35) / 1.1).toFixed(2))
      : null;

  const fmt = (v) => (v === null ? 'Belum diukur' : `${v >= 0 ? '+' : ''}${String(v).replace('.', ',')} SD`);

  const classifyBbU = (z) => {
    if (z === null) return { category: 'Menunggu Timbang Posyandu', tone: 'neutral' };
    if (z < -2) return { category: 'Berat Badan Kurang', tone: 'danger' };
    if (z < -1.5) return { category: 'Risiko Berat Kurang', tone: 'warning' };
    return { category: 'Berat Badan Normal', tone: 'success' };
  };

  const classifyTbU = (z) => {
    if (z === null) return { category: 'Menunggu Ukur Tinggi', tone: 'neutral' };
    if (z < -2) return { category: 'Pendek (Perlu Tindak Lanjut)', tone: 'danger' };
    if (z < -1.5) return { category: 'Perlu Pemantauan', tone: 'warning' };
    return { category: 'Normal', tone: 'success' };
  };

  const classifyBbTb = (z) => {
    if (z === null) return { category: 'Menunggu Data Lengkap', tone: 'neutral' };
    if (z < -2) return { category: 'Gizi Kurang', tone: 'danger' };
    if (z > 2) return { category: 'Risiko Gizi Lebih', tone: 'warning' };
    return { category: 'Gizi Baik (Normal)', tone: 'success' };
  };

  const bbU = classifyBbU(zBbUVal);
  const tbU = classifyTbU(zTbUVal);
  const bbTb = classifyBbTb(zBbTbVal);

  return {
    bbU: { value: fmt(zBbUVal), ...bbU },
    tbU: { value: fmt(zTbUVal), ...tbU },
    bbTb: { value: fmt(zBbTbVal), ...bbTb },
  };
}

export function formatIndonesianNumber(value, decimals = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '-';
  return Number(value).toFixed(decimals).replace('.', ',');
}

export function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

const ID_MONTHS_MAP = {
  januari: 0,
  februari: 1,
  maret: 2,
  april: 3,
  mei: 4,
  juni: 5,
  juli: 6,
  agustus: 7,
  september: 8,
  oktober: 9,
  november: 10,
  desember: 11,
};

function parseIndonesianDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.trim().toLowerCase().split(/\s+/);
  if (parts.length < 3) return null;
  const day = parseInt(parts[0], 10);
  const month = ID_MONTHS_MAP[parts[1]];
  const year = parseInt(parts[2], 10);
  if (Number.isNaN(day) || month === undefined || Number.isNaN(year)) return null;
  return new Date(year, month, day);
}

/**
 * Mendeteksi apakah anggota balita berstatus tidak aktif / sudah tidak aktif lama (>= 90 hari atau >= 60 bulan)
 * sehingga memenuhi syarat untuk dihapus oleh Bidan atau Administrator.
 */
export function getToddlerInactivityInfo(child) {
  if (!child) {
    return { isLongInactive: false, canDelete: false, daysInactive: 0, badgeLabel: 'Aktif', reason: '' };
  }

  if (child.isActive === false || child.kmsActive === false) {
    return {
      isLongInactive: true,
      canDelete: true,
      daysInactive: 180,
      badgeLabel: 'Tidak Aktif',
      reason: 'Ditandai tidak aktif / kartu KMS nonaktif',
    };
  }

  if (Number(child.ageMonths) >= 60) {
    return {
      isLongInactive: true,
      canDelete: true,
      daysInactive: 180,
      badgeLabel: 'Lulus Balita (≥ 5 Thn)',
      reason: `Usia sudah ${child.ageMonths} bulan (melewati batas balita 59 bulan)`,
    };
  }

  const parsed = parseIndonesianDate(child.lastMeasuredDate);
  if (parsed) {
    const refDate = new Date();
    const diffDays = Math.floor((refDate.getTime() - parsed.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays >= 90) {
      const monthsAgo = Math.max(3, Math.floor(diffDays / 30));
      return {
        isLongInactive: true,
        canDelete: true,
        daysInactive: diffDays,
        badgeLabel: `Tidak Aktif (${monthsAgo} bln)`,
        reason: `Tidak ada pemeriksaan selama ${monthsAgo} bulan (terakhir ${child.lastMeasuredDate})`,
      };
    }
  }

  return {
    isLongInactive: false,
    canDelete: false,
    daysInactive: 0,
    badgeLabel: 'Aktif',
    reason: '',
  };
}
