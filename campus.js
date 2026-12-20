// Peta kampus ITS Sukolilo sebagai graf berbobot (meter).
// Nama gedung mengacu ke lokasi di ITS, tetapi KOORDINAT dan JARAK adalah SIMULASI.
export const PLACES = {
  T: { name: 'Gedung T (Statistika)', short: 'Gd. T', x: 18, y: 28 },
  MAT: { name: 'Tower 2 / Matematika', short: 'Tower 2', x: 36, y: 16 },
  FIS: { name: 'Departemen Fisika', short: 'Fisika', x: 56, y: 12 },
  BIO: { name: 'Departemen Biologi', short: 'Biologi', x: 80, y: 20 },
  PERPUS: { name: 'Perpustakaan Pusat', short: 'Perpus', x: 40, y: 44 },
  TW2: { name: 'Gedung Kuliah Bersama', short: 'GKB', x: 64, y: 44 },
  RC: { name: 'Research Center', short: 'Riset', x: 86, y: 52 },
  SCC: { name: 'Gedung SCC', short: 'SCC', x: 14, y: 60 },
  KANTIN: { name: 'Kantin Pusat', short: 'Kantin', x: 34, y: 66 },
  MMI: { name: 'Masjid Manarul Ilmi', short: 'Masjid', x: 60, y: 72 },
  BUN: { name: 'Bundaran ITS', short: 'Bundaran', x: 16, y: 88 },
  REK: { name: 'Rektorat', short: 'Rektorat', x: 46, y: 90 },
}

export const ROADS = [
  ['T', 'MAT', 180], ['MAT', 'FIS', 160], ['FIS', 'BIO', 220], ['T', 'PERPUS', 260],
  ['MAT', 'PERPUS', 230], ['PERPUS', 'TW2', 210], ['FIS', 'TW2', 330], ['BIO', 'RC', 300],
  ['TW2', 'RC', 220], ['T', 'SCC', 420], ['SCC', 'KANTIN', 140], ['KANTIN', 'PERPUS', 200],
  ['KANTIN', 'MMI', 210], ['MMI', 'TW2', 260], ['MMI', 'REK', 250], ['REK', 'BUN', 300],
  ['BUN', 'SCC', 260], ['RC', 'MMI', 360],
]

export const WALK_M_PER_MIN = 80 // asumsi kecepatan jalan kaki

export function weightedGraph() {
  const g = Object.fromEntries(Object.keys(PLACES).map((k) => [k, []]))
  for (const [a, b, w] of ROADS) { g[a].push([b, w]); g[b].push([a, w]) }
  return g
}
export function plainGraph() {
  const g = Object.fromEntries(Object.keys(PLACES).map((k) => [k, []]))
  for (const [a, b] of ROADS) { g[a].push(b); g[b].push(a) }
  return g
}
export function pathLength(path) {
  let s = 0
  for (let i = 0; i + 1 < path.length; i++) {
    const r = ROADS.find(([a, b]) => (a === path[i] && b === path[i + 1]) || (b === path[i] && a === path[i + 1]))
    s += r ? r[2] : 0
  }
  return s
}
