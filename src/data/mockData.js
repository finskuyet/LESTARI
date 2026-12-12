// Data simulasi LESTARI — Posyandu Lestari, Desa Ngadijayan, Kecamatan Kartasura
// Seluruh data adalah data fiktif untuk prototipe dan simulasi alur end-to-end.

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

export const INITIAL_USERS = [
  {
    id: 'usr-bidan-1',
    name: 'Bidan Rina Kusuma',
    email: 'bidan.rina@lestari.id',
    password: 'lestari2026',
    role: 'bidan',
    roleGroup: 'petugas',
    roleLabel: 'Bidan',
    status: 'Aktif',
    posyandu: 'Posyandu Lestari',
    avatar: ASSETS.bidanAvatar,
  },
  {
    id: 'usr-kader-1',
    name: 'Kader Sri Wahyuni',
    email: 'kader.sri@lestari.id',
    password: 'lestari2026',
    role: 'kader',
    roleGroup: 'petugas',
    roleLabel: 'Kader',
    status: 'Aktif',
    posyandu: 'Posyandu Lestari',
    avatar: null,
  },
  {
    id: 'usr-ibu-1',
    name: 'Ibu Siti Rahma',
    email: 'siti.rahma@lestari.id',
    password: 'lestari2026',
    role: 'ibu',
    roleGroup: 'ibu',
    roleLabel: 'Ibu Balita',
    status: 'Aktif',
    childId: 'LST-0001',
    phoneWa: '+62 813-2901-4410',
    posyandu: 'Posyandu Lestari',
    avatar: null,
  },
  {
    id: 'usr-ibu-2',
    name: 'Ibu Sari Wulandari',
    email: 'sari.wulandari@lestari.id',
    password: 'lestari2026',
    role: 'ibu',
    roleGroup: 'ibu',
    roleLabel: 'Ibu Balita',
    status: 'Nonaktif',
    childId: 'LST-0004',
    phoneWa: '+62 819-4421-0098',
    lastActiveLabel: '10 Mei 2026 (7 bulan lalu)',
    posyandu: 'Posyandu Lestari',
    avatar: null,
  },
  {
    id: 'usr-admin-1',
    name: 'Admin Sistem',
    email: 'admin@lestari.id',
    password: 'lestari2026',
    role: 'admin',
    roleGroup: 'admin',
    roleLabel: 'Administrator',
    status: 'Aktif',
    posyandu: 'Desa Ngadijayan, Kartasura',
    avatar: null,
  },
];

/**
 * Generator kata sandi awal yang aman namun mudah diketik di HP oleh Bidan/Ibu
 */
export function generateReadablePassword() {
  const words = ['Lestari', 'Posyandu', 'Sehat', 'Tumbuh', 'Ceria', 'Balita'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${word}-${num}`;
}

export const INITIAL_CHILDREN = [
  {
    id: 'LST-0001',
    name: 'Alya Putri',
    initials: 'AP',
    nik: '3311085206250001',
    birthDate: '2025-06-12',
    birthDateLabel: '12 Jun 2025',
    ageMonths: 18,
    gender: 'Perempuan',
    motherName: 'Siti Rahma',
    motherWa: '+62 813-2901-4410',
    address: 'Desa Ngadijayan RT 02/RW 01, Kartasura',
    kmsToken: 'KMS-NGD-001',
    kmsActive: true,
    photo: ASSETS.alyaAvatar,
    status: 'Normal',
    birthWeightKg: 3.1,
    birthLengthCm: 49.0,
    lastWeightKg: 10.2,
    lastHeightCm: 78.0,
    lastHeadCircCm: 46.2,
    lastWaistCircCm: 45.0,
    vaccineStatus: 'Sudah',
    vaccineNotes: 'Imunisasi DPT-HB-Hib lanjutan & MR (Des 2026)',
    prevWeightKg: 9.9,
    prevHeightCm: 77.1,
    lastMeasuredDate: '11 Desember 2026',
    lastValidatedBy: 'Bidan Rina Kusuma',
    history: [
      { month: 'Jul', date: '10 Juli 2026', weight: 8.9, height: 73.2, headCirc: 45.1, waistCirc: 43.4, vaccineStatus: 'Sudah', examiner: 'Kader Sri Wahyuni', status: 'Normal' },
      { month: 'Agu', date: '12 Agustus 2026', weight: 9.2, height: 74.3, headCirc: 45.3, waistCirc: 43.8, vaccineStatus: 'Sudah', examiner: 'Bidan Rina Kusuma', status: 'Normal' },
      { month: 'Sep', date: '11 September 2026', weight: 9.4, height: 75.4, headCirc: 45.5, waistCirc: 44.1, vaccineStatus: 'Sudah', examiner: 'Bidan Rina Kusuma', status: 'Normal' },
      { month: 'Okt', date: '13 Oktober 2026', weight: 9.6, height: 76.2, headCirc: 45.8, waistCirc: 44.4, vaccineStatus: 'Sudah', examiner: 'Kader Sri Wahyuni', status: 'Normal' },
      { month: 'Nov', date: '12 November 2026', weight: 9.9, height: 77.1, headCirc: 46.0, waistCirc: 44.7, vaccineStatus: 'Sudah', examiner: 'Kader Sri Wahyuni', status: 'Normal' },
      { month: 'Des', date: '11 Desember 2026', weight: 10.2, height: 78.0, headCirc: 46.2, waistCirc: 45.0, vaccineStatus: 'Sudah', examiner: 'Bidan Rina Kusuma', status: 'Normal' },
    ],
    notes: [
      {
        id: 'note-1',
        text: 'Pertumbuhan berat dan tinggi badan Alya Putri sesuai kurva pertumbuhan normal. Teruskan pemberian MPASI bergizi seimbang berbasis protein hewani lokal.',
        author: 'Bidan Rina Kusuma',
        date: '11 Desember 2026',
      },
    ],
  },
  {
    id: 'LST-0008',
    name: 'Dimas Pratama',
    initials: 'DP',
    nik: '3311080412240008',
    birthDate: '2024-12-04',
    birthDateLabel: '04 Des 2024',
    ageMonths: 24,
    gender: 'Laki-laki',
    motherName: 'Dewi Lestari',
    motherWa: '+62 857-1188-2034',
    address: 'Desa Ngadijayan RT 04/RW 01, Kartasura',
    kmsToken: 'KMS-NGD-008',
    kmsActive: true,
    photo: null,
    status: 'Normal',
    birthWeightKg: 3.3,
    birthLengthCm: 50.0,
    lastWeightKg: 11.8,
    lastHeightCm: 84.0,
    lastHeadCircCm: 48.0,
    lastWaistCircCm: 47.2,
    vaccineStatus: 'Sudah',
    vaccineNotes: 'Imunisasi dasar & lanjutan lengkap',
    prevWeightKg: 11.5,
    prevHeightCm: 83.2,
    lastMeasuredDate: '11 Desember 2026',
    lastValidatedBy: 'Bidan Rina Kusuma',
    history: [
      { month: 'Jul', date: '10 Juli 2026', weight: 10.6, height: 80.1, examiner: 'Kader Sri Wahyuni', status: 'Normal' },
      { month: 'Agu', date: '12 Agustus 2026', weight: 10.8, height: 81.0, examiner: 'Bidan Rina Kusuma', status: 'Normal' },
      { month: 'Sep', date: '11 September 2026', weight: 11.1, height: 81.8, examiner: 'Bidan Rina Kusuma', status: 'Normal' },
      { month: 'Okt', date: '13 Oktober 2026', weight: 11.3, height: 82.5, examiner: 'Kader Sri Wahyuni', status: 'Normal' },
      { month: 'Nov', date: '12 November 2026', weight: 11.5, height: 83.2, examiner: 'Bidan Rina Kusuma', status: 'Normal' },
      { month: 'Des', date: '11 Desember 2026', weight: 11.8, height: 84.0, examiner: 'Bidan Rina Kusuma', status: 'Normal' },
    ],
    notes: [
      {
        id: 'note-2',
        text: 'Kenaikan berat badan konsisten sesuai usia 24 bulan. Tetap jadwalkan kunjungan rutin bulan depan.',
        author: 'Bidan Rina Kusuma',
        date: '11 Desember 2026',
      },
    ],
  },
  {
    id: 'LST-0014',
    name: 'Nadia Azzahra',
    initials: 'NA',
    nik: '3311085908250014',
    birthDate: '2025-08-19',
    birthDateLabel: '19 Agu 2025',
    ageMonths: 15,
    gender: 'Perempuan',
    motherName: 'Rina Wati',
    motherWa: '+62 812-3345-8891',
    address: 'Desa Ngadijayan RT 01/RW 02, Kartasura',
    kmsToken: 'KMS-NGD-014',
    kmsActive: true,
    photo: null,
    status: 'Perlu Pemantauan',
    birthWeightKg: 2.9,
    birthLengthCm: 48.0,
    lastWeightKg: 8.1,
    lastHeightCm: 74.5,
    lastHeadCircCm: 44.8,
    lastWaistCircCm: 42.5,
    vaccineStatus: 'Belum',
    vaccineNotes: 'Jadwal vaksin lanjutan bulan depan',
    prevWeightKg: 8.0,
    prevHeightCm: 73.9,
    lastMeasuredDate: '10 Desember 2026',
    lastValidatedBy: 'Bidan Rina Kusuma',
    history: [
      { month: 'Jul', date: '10 Juli 2026', weight: 7.4, height: 70.8, examiner: 'Kader Sri Wahyuni', status: 'Normal' },
      { month: 'Agu', date: '12 Agustus 2026', weight: 7.6, height: 71.5, examiner: 'Bidan Rina Kusuma', status: 'Normal' },
      { month: 'Sep', date: '11 September 2026', weight: 7.8, height: 72.3, examiner: 'Bidan Rina Kusuma', status: 'Perlu Pemantauan' },
      { month: 'Okt', date: '13 Oktober 2026', weight: 7.9, height: 73.1, examiner: 'Kader Sri Wahyuni', status: 'Perlu Pemantauan' },
      { month: 'Nov', date: '12 November 2026', weight: 8.0, height: 73.9, examiner: 'Bidan Rina Kusuma', status: 'Perlu Pemantauan' },
      { month: 'Des', date: '10 Desember 2026', weight: 8.1, height: 74.5, examiner: 'Web-CV Rumah', status: 'Perlu Pemantauan' },
    ],
    notes: [
      {
        id: 'note-3',
        text: 'Pertambahan berat badan melambat 2 bulan terakhir. Disarankan peningkatan asupan protein hewani (telur/ikan) dan pemeriksaan ulang di Posyandu.',
        author: 'Bidan Rina Kusuma',
        date: '12 November 2026',
      },
    ],
  },
  {
    id: 'LST-0021',
    name: 'Rafi Alfarizi',
    initials: 'RA',
    nik: '3311080202250021',
    birthDate: '2025-02-02',
    birthDateLabel: '02 Feb 2025',
    ageMonths: 22,
    gender: 'Laki-laki',
    motherName: 'Yuni Kartika',
    motherWa: '+62 821-4490-1203',
    address: 'Desa Ngadijayan RT 05/RW 02, Kartasura',
    kmsToken: 'KMS-NGD-021',
    kmsActive: true,
    photo: null,
    status: 'Perlu Tindak Lanjut',
    birthWeightKg: 2.7,
    birthLengthCm: 47.5,
    lastWeightKg: 8.9,
    lastHeightCm: 77.2,
    lastHeadCircCm: 45.6,
    lastWaistCircCm: 43.1,
    vaccineStatus: 'Belum',
    vaccineNotes: 'Belum imunisasi booster usia 18 bulan',
    prevWeightKg: 8.9,
    prevHeightCm: 76.9,
    lastMeasuredDate: '12 November 2026',
    lastValidatedBy: 'Bidan Rina Kusuma',
    history: [
      { month: 'Jul', date: '10 Juli 2026', weight: 8.5, height: 75.2, examiner: 'Bidan Rina Kusuma', status: 'Perlu Pemantauan' },
      { month: 'Agu', date: '12 Agustus 2026', weight: 8.6, height: 75.8, examiner: 'Bidan Rina Kusuma', status: 'Perlu Pemantauan' },
      { month: 'Sep', date: '11 September 2026', weight: 8.7, height: 76.2, examiner: 'Bidan Rina Kusuma', status: 'Perlu Tindak Lanjut' },
      { month: 'Okt', date: '13 Oktober 2026', weight: 8.8, height: 76.6, examiner: 'Bidan Rina Kusuma', status: 'Perlu Tindak Lanjut' },
      { month: 'Nov', date: '12 November 2026', weight: 8.9, height: 76.9, examiner: 'Bidan Rina Kusuma', status: 'Perlu Tindak Lanjut' },
    ],
    notes: [
      {
        id: 'note-4',
        text: 'Memerlukan tindak lanjut konseling gizi bersama Bidan Desa dan pemantauan PMT lokal. Dijadwalkan kunjungan rumah jika belum hadir di Posyandu.',
        author: 'Bidan Rina Kusuma',
        date: '12 November 2026',
      },
    ],
  },
  {
    id: 'LST-0029',
    name: 'Bima Sakti',
    initials: 'BS',
    nik: '3311081403260029',
    birthDate: '2026-03-14',
    birthDateLabel: '14 Mar 2026',
    ageMonths: 9,
    gender: 'Laki-laki',
    motherName: 'Lestari Ningsih',
    motherWa: '+62 856-4200-7712',
    address: 'Desa Ngadijayan RT 03/RW 01, Kartasura',
    kmsToken: 'KMS-NGD-029',
    kmsActive: true,
    photo: null,
    status: 'Normal',
    birthWeightKg: 3.2,
    birthLengthCm: 49.5,
    lastWeightKg: 8.6,
    lastHeightCm: 71.4,
    lastHeadCircCm: 44.2,
    lastWaistCircCm: 43.0,
    vaccineStatus: 'Sudah',
    vaccineNotes: 'Imunisasi MR usia 9 bulan selesai',
    prevWeightKg: 8.2,
    prevHeightCm: 70.1,
    lastMeasuredDate: '11 Desember 2026',
    lastValidatedBy: 'Bidan Rina Kusuma',
    history: [
      { month: 'Sep', date: '11 September 2026', weight: 7.6, height: 67.8, examiner: 'Kader Sri Wahyuni', status: 'Normal' },
      { month: 'Okt', date: '13 Oktober 2026', weight: 7.9, height: 69.0, examiner: 'Kader Sri Wahyuni', status: 'Normal' },
      { month: 'Nov', date: '12 November 2026', weight: 8.2, height: 70.1, examiner: 'Bidan Rina Kusuma', status: 'Normal' },
      { month: 'Des', date: '11 Desember 2026', weight: 8.6, height: 71.4, examiner: 'Bidan Rina Kusuma', status: 'Normal' },
    ],
    notes: [
      {
        id: 'note-5',
        text: 'ASI eksklusif selesai dengan baik, MPASI usia 9 bulan tekstur cincang halus berjalan lancar.',
        author: 'Bidan Rina Kusuma',
        date: '11 Desember 2026',
      },
    ],
  },
  {
    id: 'LST-0004',
    name: 'Raka Wijaya',
    initials: 'RW',
    nik: '3311080904220004',
    birthDate: '2022-04-09',
    birthDateLabel: '09 Apr 2022',
    ageMonths: 56,
    gender: 'Laki-laki',
    motherName: 'Sari Wulandari',
    motherWa: '+62 819-4421-0098',
    address: 'Desa Ngadijayan RT 01/RW 02, Kartasura',
    kmsToken: 'KMS-NGD-004',
    kmsActive: false,
    isActive: false,
    photo: null,
    status: 'Normal',
    birthWeightKg: 3.0,
    birthLengthCm: 48.5,
    lastWeightKg: 15.4,
    lastHeightCm: 101.2,
    lastHeadCircCm: 49.8,
    lastWaistCircCm: 50.5,
    vaccineStatus: 'Sudah',
    vaccineNotes: 'Imunisasi dasar lengkap',
    prevWeightKg: 15.1,
    prevHeightCm: 100.4,
    lastMeasuredDate: '10 Mei 2026',
    lastValidatedBy: 'Bidan Rina Kusuma',
    history: [
      { month: 'Mar', date: '11 Maret 2026', weight: 15.1, height: 100.4, examiner: 'Bidan Rina Kusuma', status: 'Normal' },
      { month: 'Mei', date: '10 Mei 2026', weight: 15.4, height: 101.2, examiner: 'Bidan Rina Kusuma', status: 'Normal' },
    ],
    notes: [
      {
        id: 'note-6',
        text: 'Tidak hadir pemeriksaan sejak Mei 2026 (keluarga pindah domisili sementara).',
        author: 'Kader Sri Wahyuni',
        date: '10 Mei 2026',
      },
    ],
  },
];

export const INITIAL_CHECKUPS = [
  {
    id: 'CHK-20261211-01',
    childId: 'LST-0001',
    childName: 'Alya Putri',
    motherName: 'Siti Rahma',
    motherWa: '+62 813-2901-4410',
    date: '11 Desember 2026',
    weightKg: 10.2,
    heightCm: 78.0,
    headCircCm: 46.2,
    waistCircCm: 45.0,
    vaccineStatus: 'Sudah',
    vaccineNotes: 'DPT-HB-Hib lanjutan & MR',
    source: 'IoT Posyandu',
    isPreScreening: false,
    status: 'Menunggu Validasi',
    zScore: {
      bbU: { value: '-0,28 SD', category: 'Berat Badan Normal', tone: 'success' },
      tbU: { value: '-0,95 SD', category: 'Normal', tone: 'success' },
      bbTb: { value: '+0,32 SD', category: 'Gizi Baik (Normal)', tone: 'success' },
    },
    examiner: 'Bidan Rina Kusuma',
    note: '',
  },
  {
    id: 'CHK-20261211-02',
    childId: 'LST-0008',
    childName: 'Dimas Pratama',
    motherName: 'Dewi Lestari',
    motherWa: '+62 857-1188-2034',
    date: '11 Desember 2026',
    weightKg: 11.8,
    heightCm: 84.0,
    headCircCm: 48.0,
    waistCircCm: 47.2,
    vaccineStatus: 'Sudah',
    vaccineNotes: 'Imunisasi lengkap',
    source: 'IoT Posyandu',
    isPreScreening: false,
    status: 'Sudah Divalidasi',
    zScore: {
      bbU: { value: '-0,15 SD', category: 'Berat Badan Normal', tone: 'success' },
      tbU: { value: '-0,82 SD', category: 'Normal', tone: 'success' },
      bbTb: { value: '+0,25 SD', category: 'Gizi Baik (Normal)', tone: 'success' },
    },
    examiner: 'Bidan Rina Kusuma',
    note: 'Pertumbuhan sesuai usia, lanjutkan pemantauan bulanan.',
  },
  {
    id: 'CHK-20261210-03',
    childId: 'LST-0014',
    childName: 'Nadia Azzahra',
    motherName: 'Rina Wati',
    motherWa: '+62 812-3345-8891',
    date: '10 Desember 2026',
    weightKg: null,
    heightCm: 74.5,
    headCircCm: null,
    waistCircCm: null,
    vaccineStatus: 'Belum',
    vaccineNotes: 'Menunggu konfirmasi Posyandu',
    source: 'Web-CV Rumah',
    isPreScreening: true,
    status: 'Perlu Validasi Posyandu',
    zScore: {
      bbU: { value: 'Belum diukur', category: 'Menunggu Timbang Posyandu', tone: 'neutral' },
      tbU: { value: '-1,62 SD (Est.)', category: 'Perlu Pemantauan (Estimasi)', tone: 'warning' },
      bbTb: { value: 'Belum diukur', category: 'Menunggu Timbang Posyandu', tone: 'neutral' },
    },
    examiner: 'Ibu Rina Wati (Mandiri)',
    note: 'Estimasi tinggi badan melalui kamera Web-CV di rumah.',
  },
  {
    id: 'CHK-20261210-04',
    childId: 'LST-0021',
    childName: 'Rafi Alfarizi',
    motherName: 'Yuni Kartika',
    motherWa: '+62 821-4490-1203',
    date: '10 Desember 2026',
    weightKg: 8.9,
    heightCm: 77.2,
    headCircCm: 45.6,
    waistCircCm: 43.1,
    vaccineStatus: 'Belum',
    vaccineNotes: 'Perlu jadwal imunisasi booster',
    source: 'IoT Posyandu',
    isPreScreening: false,
    status: 'Menunggu Validasi',
    zScore: {
      bbU: { value: '-2,18 SD', category: 'Berat Badan Kurang', tone: 'danger' },
      tbU: { value: '-2,35 SD', category: 'Pendek (Perlu Tindak Lanjut)', tone: 'danger' },
      bbTb: { value: '-1,12 SD', category: 'Gizi Baik (Perlu Pemantauan)', tone: 'warning' },
    },
    examiner: 'Kader Sri Wahyuni',
    note: 'Memerlukan validasi Bidan dan tindak lanjut PMT lokal.',
  },
];

export const MONTHLY_CHECKUPS_CHART = [
  { month: 'Jul', count: 98 },
  { month: 'Agu', count: 105 },
  { month: 'Sep', count: 112 },
  { month: 'Okt', count: 109 },
  { month: 'Nov', count: 124 },
  { month: 'Des', count: 118 },
];

export const INITIAL_SCHEDULE = {
  dateLabel: '15 Januari 2027',
  timeRange: '08.00 – 11.30 WIB',
  shortTime: '08.00 WIB',
  location: 'Balai Posyandu Lestari, Desa Ngadijayan, Kecamatan Kartasura',
  shortLocation: 'Balai Posyandu Lestari, Desa Ngadijayan',
  reminderSchedule: '13 Januari 2027 pukul 09.00 WIB',
};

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
  botPhone: '+62 812-0000-1122',
  autoRoutePublicToGroup: true,
};

export const INITIAL_WA_MESSAGES = [
  {
    id: 'wa-pub-1',
    channel: 'group',
    sender: 'bot',
    time: '08:00',
    recipient: 'Grup Publik Posyandu Lestari Ngadijayan',
    phone: 'Grup WA Publik',
    type: 'Info Publik · Jadwal',
    status: 'Terkirim ke Grup',
    text: 'Pengumuman Posyandu Lestari Desa Ngadijayan: Jadwal pelayanan berikutnya pada 15 Januari 2027 pukul 08.00–11.30 WIB di Balai Desa Ngadijayan, Kec. Kartasura. Mohon membawa Kartu KMS Pintar.',
  },
  {
    id: 'wa-pub-2',
    channel: 'group',
    sender: 'bot',
    time: '08:30',
    recipient: 'Grup Publik Posyandu Lestari Ngadijayan',
    phone: 'Grup WA Publik',
    type: 'Info Publik · Edukasi',
    status: 'Terkirim ke Grup',
    text: 'Tips Gizi Harian Posyandu: Pastikan setiap porsi MPASI mengandung protein hewani lokal (telur, ikan lele, hati ayam) untuk mencegah stunting. Gunakan Kalkulator MPASI Hemat di aplikasi LESTARI.',
  },
  {
    id: 'wa-1',
    channel: 'private',
    sender: 'bot',
    time: '10:05',
    recipient: 'Ibu Siti Rahma',
    phone: '+62 813-2901-4410',
    childId: 'LST-0001',
    type: 'Detail Anak · WA Pribadi',
    status: 'Terkirim',
    intro: "Assalamu'alaikum, Ibu. Hasil pemeriksaan pertumbuhan anak Ibu telah diperbarui oleh Posyandu Lestari.",
    details: [
      'Nama Anak: Alya Putri',
      'Tanggal Pemeriksaan: 11 Desember 2026',
      'Berat Badan: 10,2 kg',
      'Tinggi Badan: 78 cm',
      'Lingkar Kepala: 46,2 cm',
      'Lingkar Perut: 44,5 cm',
      'Status Vaksinasi: Sudah Vaksin',
    ],
    outro:
      'Silakan buka dashboard LESTARI untuk melihat riwayat pertumbuhan dan catatan petugas. Pesan ini hanya dikirim ke WA pribadi terverifikasi.',
  },
  {
    id: 'wa-2',
    channel: 'private',
    sender: 'user',
    time: '10:06',
    recipient: 'LESTARI Bot',
    phone: '+62 813-2901-4410',
    type: 'Pertanyaan Ibu',
    status: 'Diterima',
    text: 'Jadwal posyandu berikutnya kapan?',
  },
  {
    id: 'wa-3',
    channel: 'group',
    sender: 'bot',
    time: '10:06',
    recipient: 'Grup Publik Posyandu Lestari Ngadijayan',
    phone: 'Grup WA Publik',
    type: 'Info Publik · Jadwal',
    status: 'Otomatis ke Grup WA',
    text: 'Info Publik (Otomatis ke Grup WA): Jadwal Posyandu berikutnya adalah 15 Januari 2027 pukul 08.00 WIB di Balai Desa Ngadijayan, Kartasura. Sampai bertemu di Posyandu Lestari!',
  },
];

export const INITIAL_ACTIVITY_LOGS = [
  {
    id: 'log-1',
    time: '11 Des 2026, 09:42',
    user: 'Bidan Rina Kusuma',
    activity: 'Validasi Pemeriksaan',
    description: 'Validasi data LST-0008 (Dimas Pratama) & kirim WhatsApp',
  },
  {
    id: 'log-2',
    time: '11 Des 2026, 09:15',
    user: 'Kader Sri Wahyuni',
    activity: 'Aktivasi Kartu KMS',
    description: 'Menghubungkan token NFC KMS-NGD-001 ke Alya Putri',
  },
  {
    id: 'log-3',
    time: '11 Des 2026, 08:30',
    user: 'Admin Sistem',
    activity: 'Update Harga MPASI',
    description: 'Pembaruan harga pasar Kartasura untuk bahan lokal',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    tone: 'warning',
    icon: 'alert-triangle',
    title: 'Data Menunggu Validasi (IoT & Web-CV)',
    desc: 'Alya Putri (LST-0001) dan Nadia Azzahra (LST-0014) menunggu tinjauan Bidan.',
  },
  {
    id: 'notif-2',
    tone: 'success',
    icon: 'check-circle-2',
    title: 'Hasil Pemeriksaan Terkirim ke WhatsApp',
    desc: '114 pesan ringkasan pertumbuhan berhasil dikirim ke WhatsApp pribadi orang tua (Simulasi).',
  },
  {
    id: 'notif-3',
    tone: 'info',
    icon: 'camera',
    title: 'Web-CV Pre-Screening Baru',
    desc: 'Ibu Rina Wati mengirim estimasi awal tinggi badan dari rumah (74,5 cm).',
  },
  {
    id: 'notif-4',
    tone: 'neutral',
    icon: 'calendar-days',
    title: 'Jadwal Posyandu Mendatang',
    desc: 'Pengingat otomatis dijadwalkan untuk 13 Januari 2027 pukul 09.00 WIB.',
  },
];

/**
 * Simulasi estimasi indikator Z-score untuk prototipe (mengacu struktur 3 indeks Permenkes RI No. 2/2020).
 * Catatan: Untuk penggunaan klinis produksi, tabel LMS WHO/Permenkes resmi wajib dimuat dari database Supabase.
 */
export function simulateAnthropometryIndices(weightKg, heightCm, ageMonths) {
  const expectedWeight = 3.2 + ageMonths * 0.39;
  const expectedHeight = 50 + ageMonths * 1.58;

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
    const refDate = new Date(2026, 11, 12);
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

export function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

