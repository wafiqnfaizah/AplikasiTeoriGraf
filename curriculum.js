// Kurikulum 2023-2028 S1 Sains Data ITS.
// Sumber kode, nama, SKS, dan letak semester:
// https://www.its.ac.id/statistika/akademik/program-studi/s1-sains-data/kurikulum-2023-2028/
// Daftar MK bersama (SKPB): https://www.its.ac.id/pembelajaran/skpb/
//
// CATATAN: daftar PRASYARAT dan TOPIK di bawah adalah ASUMSI (simulasi) yang disusun
// dari urutan semester dan isi mata kuliah, karena prasyarat resmi tidak dipublikasikan
// di halaman kurikulum.

// group: 'inti' (MK inti prodi), 'skpb-sains' (Basic Science SKPB),
//        'skpb-mku' (Wajib Kurikulum / Penciri ITS, dikoordinasi SKPB),
//        'pilihan', 'pengayaan'
export const COURSES = [
  // ===== Semester I (19 sks)
  { code: 'SB234101', name: 'Biologi', sks: 2, sem: 1, group: 'skpb-sains', prereq: [], topics: ['sains', 'biologi'] },
  { code: 'SM234101', name: 'Kalkulus I', sks: 3, sem: 1, group: 'skpb-sains', prereq: [], topics: ['matematika'] },
  { code: 'SD234101', name: 'Aljabar Linear', sks: 3, sem: 1, group: 'inti', prereq: [], topics: ['matematika'] },
  { code: 'SF234103', name: 'Fisika Mekanika', sks: 3, sem: 1, group: 'skpb-sains', prereq: [], topics: ['sains'] },
  { code: 'SD234102', name: 'Statistika Dasar', sks: 3, sem: 1, group: 'inti', prereq: [], topics: ['statistika'] },
  { code: 'SD234103', name: 'Dasar Pemrograman', sks: 3, sem: 1, group: 'inti', prereq: [], topics: ['pemrograman'] },
  { code: 'SD234104', name: 'Pengantar Sains Data', sks: 2, sem: 1, group: 'inti', prereq: [], topics: ['sains-data'] },

  // ===== Semester II (17 sks)
  { code: 'SM234201', name: 'Kalkulus II', sks: 3, sem: 2, group: 'skpb-sains', prereq: ['SM234101'], topics: ['matematika'] },
  { code: 'SD234201', name: 'Teori Statistika I', sks: 3, sem: 2, group: 'inti', prereq: ['SD234102', 'SM234101'], topics: ['statistika', 'matematika'] },
  { code: 'SD234202', name: 'Metode Numerik', sks: 3, sem: 2, group: 'inti', prereq: ['SM234101', 'SD234103'], topics: ['matematika', 'komputasi'] },
  { code: 'SD234203', name: 'Manajemen Basis Data', sks: 2, sem: 2, group: 'inti', prereq: ['SD234103'], topics: ['basis-data'] },
  { code: 'SD234204', name: 'Pemrograman Open Source', sks: 3, sem: 2, group: 'inti', prereq: ['SD234103'], topics: ['pemrograman'] },
  { code: 'SD234205', name: 'Visualisasi Data Eksploratori', sks: 3, sem: 2, group: 'inti', prereq: ['SD234102', 'SD234104'], topics: ['visualisasi', 'statistika'] },

  // ===== Semester III (21 sks)
  { code: 'SD234301', name: 'Matematika Diskrit', sks: 3, sem: 3, group: 'inti', prereq: ['SD234101'], topics: ['matematika', 'algoritma'] },
  { code: 'SD234302', name: 'Teori Statistika II', sks: 3, sem: 3, group: 'inti', prereq: ['SD234201', 'SM234201'], topics: ['statistika', 'matematika'] },
  { code: 'SD234303', name: 'Data Warehouse', sks: 4, sem: 3, group: 'inti', prereq: ['SD234203'], topics: ['basis-data', 'bisnis'] },
  { code: 'SD234304', name: 'Teknik Sampling dan Data Wrangling', sks: 4, sem: 3, group: 'inti', prereq: ['SD234102', 'SD234204'], topics: ['statistika', 'pemrograman'] },
  { code: 'SD234305', name: 'Pengantar Struktur Data dan Algoritma', sks: 3, sem: 3, group: 'inti', prereq: ['SD234103'], topics: ['pemrograman', 'algoritma'] },
  { code: 'SD234306', name: 'Pemodelan Statistika', sks: 4, sem: 3, group: 'inti', prereq: ['SD234201', 'SD234101'], topics: ['statistika', 'pemodelan'] },

  // ===== Semester IV (20 sks)
  { code: 'SD234401', name: 'Data Privacy and Security', sks: 2, sem: 4, group: 'inti', prereq: ['SD234203'], topics: ['basis-data', 'keamanan'] },
  { code: 'SD234402', name: 'Komputasi Sains Data', sks: 3, sem: 4, group: 'inti', prereq: ['SD234305', 'SD234204'], topics: ['komputasi', 'pemrograman'] },
  { code: 'SD234403', name: 'Pemodelan Stokastik', sks: 3, sem: 4, group: 'inti', prereq: ['SD234302'], topics: ['statistika', 'stokastik'] },
  { code: 'SD234404', name: 'Analisis Data Multivariat', sks: 3, sem: 4, group: 'inti', prereq: ['SD234306', 'SD234101'], topics: ['statistika', 'pemodelan'] },
  { code: 'SD234405', name: 'Data Mining', sks: 3, sem: 4, group: 'inti', prereq: ['SD234303', 'SD234306'], topics: ['machine-learning', 'basis-data'] },
  { code: 'SD234406', name: 'Desain dan Analisis Simulasi', sks: 3, sem: 4, group: 'inti', prereq: ['SD234302', 'SD234202'], topics: ['stokastik', 'komputasi'] },
  { code: 'SD234407', name: 'Metode Optimasi', sks: 3, sem: 4, group: 'inti', prereq: ['SM234201', 'SD234101'], topics: ['optimasi', 'matematika'] },

  // ===== Semester V (20 sks)
  { code: 'SD234501', name: 'Pengolahan Citra dan Suara', sks: 4, sem: 5, group: 'inti', prereq: ['SD234402'], topics: ['machine-learning', 'komputasi'] },
  { code: 'SD234502', name: 'Unsupervised Machine Learning', sks: 3, sem: 5, group: 'inti', prereq: ['SD234404', 'SD234405'], topics: ['machine-learning'] },
  { code: 'SD234503', name: 'Metode Optimasi Metaheuristik', sks: 3, sem: 5, group: 'inti', prereq: ['SD234407'], topics: ['optimasi', 'algoritma'] },
  { code: 'SD234504', name: 'Supervised Machine Learning', sks: 3, sem: 5, group: 'inti', prereq: ['SD234405', 'SD234306'], topics: ['machine-learning', 'pemodelan'] },
  { code: 'SD234505', name: 'Analisis Big Data', sks: 4, sem: 5, group: 'inti', prereq: ['SD234402', 'SD234303'], topics: ['komputasi', 'basis-data'] },
  { code: 'SD234506', name: 'Text Mining', sks: 3, sem: 5, group: 'inti', prereq: ['SD234405'], topics: ['machine-learning'] },

  // ===== Semester VI (21 sks)
  { code: 'UG234911', name: 'Pancasila', sks: 2, sem: 6, group: 'skpb-mku', prereq: [], topics: ['umum'] },
  { code: 'UG234914', name: 'Bahasa Inggris', sks: 2, sem: 6, group: 'skpb-mku', prereq: [], topics: ['umum'] },
  { code: 'UG234915', name: 'Teknopreneur', sks: 2, sem: 6, group: 'skpb-mku', prereq: [], topics: ['bisnis'] },
  { code: 'UG234912', name: 'Bahasa Indonesia', sks: 2, sem: 6, group: 'skpb-mku', prereq: [], topics: ['umum'] },
  { code: 'PENGAYAAN', name: 'Mata Kuliah Pengayaan', sks: 3, sem: 6, group: 'pengayaan', prereq: [], topics: ['umum'] },
  { code: 'SD234601', name: 'Proyek Sains Data', sks: 4, sem: 6, group: 'inti', prereq: ['SD234504', 'SD234502'], topics: ['sains-data', 'machine-learning'] },
  { code: 'SD234602', name: 'Analitika Bisnis', sks: 3, sem: 6, group: 'inti', prereq: ['SD234405'], topics: ['bisnis', 'visualisasi'] },

  // ===== Semester VII (20 sks, termasuk 3 MK pilihan)
  { code: 'UG23490X', name: 'Agama', sks: 2, sem: 7, group: 'skpb-mku', prereq: [], topics: ['umum'] },
  { code: 'UG234913', name: 'Kewarganegaraan', sks: 2, sem: 7, group: 'skpb-mku', prereq: [], topics: ['umum'] },
  { code: 'SD234701', name: 'Metodologi Penelitian Ilmiah', sks: 2, sem: 7, group: 'inti', prereq: ['SD234601'], topics: ['sains-data'] },
  { code: 'SD234702', name: 'Kerja Praktik', sks: 2, sem: 7, group: 'inti', prereq: ['SD234601'], topics: ['sains-data'] },
  { code: 'UG234916', name: 'Aplikasi Teknologi dan Transformasi Digital', sks: 3, sem: 7, group: 'skpb-mku', prereq: [], topics: ['umum', 'bisnis'] },

  // ===== Semester VIII (6 sks)
  { code: 'SD234801', name: 'Tugas Akhir', sks: 6, sem: 8, group: 'inti', prereq: ['SD234701', 'SD234702'], topics: ['sains-data'] },

  // ===== MK Pilihan (3 sks). 6xx ditawarkan semester genap, 7xx semester gasal.
  { code: 'SD234611', name: 'Visualisasi Data Spasio-Temporal', sks: 3, sem: 6, group: 'pilihan', track: 'BI & Data Analyst', prereq: ['SD234205'], topics: ['visualisasi', 'spasial'] },
  { code: 'SD234612', name: 'Manajemen Resiko Keuangan', sks: 3, sem: 6, group: 'pilihan', track: 'BI & Data Analyst', prereq: ['SD234403'], topics: ['keuangan', 'stokastik'] },
  { code: 'SD234613', name: 'Pemasaran Digital', sks: 3, sem: 6, group: 'pilihan', track: 'BI & Data Analyst', prereq: ['SD234405'], topics: ['bisnis'] },
  { code: 'SD234614', name: 'Bisnis Digital', sks: 3, sem: 6, group: 'pilihan', track: 'BI & Data Analyst', prereq: [], topics: ['bisnis'] },
  { code: 'SD234615', name: 'Pengantar Komputasi Paralel', sks: 3, sem: 6, group: 'pilihan', track: 'Data Scientist', prereq: ['SD234402'], topics: ['komputasi'] },
  { code: 'SD234711', name: 'Teknologi Cloud Computing', sks: 3, sem: 7, group: 'pilihan', track: 'Data Scientist', prereq: ['SD234505'], topics: ['komputasi', 'basis-data'] },
  { code: 'SD234712', name: 'Komputasi Bayesian', sks: 3, sem: 7, group: 'pilihan', track: 'Data Scientist', prereq: ['SD234302'], topics: ['statistika', 'komputasi'] },
  { code: 'SD234713', name: 'Peramalan Spasiotemporal', sks: 3, sem: 7, group: 'pilihan', track: 'Data Scientist', prereq: ['SD234403'], topics: ['stokastik', 'spasial'] },
  { code: 'SD234714', name: 'Teknologi Bioinformatika', sks: 3, sem: 7, group: 'pilihan', track: 'Data Scientist', prereq: ['SB234101', 'SD234405'], topics: ['biologi', 'machine-learning'] },
  { code: 'SD234715', name: 'Topik Khusus', sks: 3, sem: 7, group: 'pilihan', track: 'BI & Data Analyst', prereq: [], topics: ['sains-data'] },
  { code: 'SD234716', name: 'Magang', sks: 3, sem: 7, group: 'pilihan', track: 'BI & Data Analyst', prereq: [], topics: ['bisnis', 'sains-data'] },
]

const ABBR_OVERRIDE = {
  SD234104: 'PengSD', SD234601: 'PSD', SD234306: 'PemStat', SD234403: 'PemStok',
  SD234713: 'PerST', UG234914: 'BIng', UG234912: 'BIndo', PENGAYAAN: 'PENG',
}
COURSES.forEach((c) => {
  c.abbr = ABBR_OVERRIDE[c.code] ?? c.name.split(/\s+/).map((w) => (/^(I|II|III|IV)$/.test(w) ? w : w[0].toUpperCase())).join('')
})

export const BY_CODE = Object.fromEntries(COURSES.map((c) => [c.code, c]))

export const GROUP_LABEL = {
  inti: 'Inti Prodi',
  'skpb-sains': 'SKPB · Basic Science',
  'skpb-mku': 'SKPB · MKU',
  pilihan: 'Pilihan',
  pengayaan: 'Pengayaan',
}

export const isSKPB = (c) => c.group.startsWith('skpb')

export const TOTAL_SKS = 144

// Batas SKS berdasarkan IPS semester lalu (ASUMSI simulasi, cek aturan akademik ITS terbaru).
export function batasSKS(ips) {
  if (ips >= 3.0) return 24
  if (ips >= 2.5) return 21
  if (ips >= 2.0) return 18
  return 15
}

// Semester KRS ganjil = gasal, genap = genap. MK ditawarkan jika paritas semester kurikulumnya sama.
export function offeredFor(krsSem) {
  const parity = krsSem % 2
  return COURSES.filter((c) => c.sem % 2 === parity)
}
