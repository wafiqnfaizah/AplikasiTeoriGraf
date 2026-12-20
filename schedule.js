// Penyusunan jadwal kelas oleh prodi memakai GRAF KONFLIK + WELSH-POWELL (slide 25-32).
// Data mahasiswa, ruang, dan slot waktu adalah SIMULASI.
import { COURSES, BY_CODE } from './curriculum.js'
import { makeGraph, addEdge, welshPowell, edgeList } from '../lib/graph.js'

export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']
export const STARTS = ['07:00', '10:30', '14:00']
// urutan slot disebar per hari dulu, agar slot awal tidak menumpuk di hari Senin
export const SLOTS = STARTS.flatMap((s) => DAYS.map((d) => ({ day: d, start: s })))

const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const toTime = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

// Data "rencana ambil" mahasiswa (seperti tabel slide 26). Setiap baris membentuk klik pada graf konflik.
const PENGULANG = {
  0: [
    { nama: 'Rafi (sem 4, ulang Teori Statistika I)', mk: ['SD234201', 'SD234403', 'SD234405', 'SD234404'] },
    { nama: 'Salsa (sem 6, ulang Data Mining)', mk: ['SD234405', 'SD234601', 'SD234602'] },
    { nama: 'Dimas (sem 4, ulang Manajemen Basis Data)', mk: ['SD234203', 'SD234401', 'SD234402'] },
  ],
  1: [
    { nama: 'Nadia (sem 5, ulang Teori Statistika II)', mk: ['SD234302', 'SD234502', 'SD234504'] },
    { nama: 'Bagas (sem 7, ulang Text Mining)', mk: ['SD234506', 'SD234701', 'SD234702'] },
    { nama: 'Putri (sem 3, ulang Kalkulus I)', mk: ['SM234101', 'SD234301', 'SD234302'] },
  ],
}

export function buildRecords(parity) {
  const offered = COURSES.filter((c) => c.sem % 2 === parity)
  const records = []
  const sems = [...new Set(offered.map((c) => c.sem))].sort((a, b) => a - b)
  for (const s of sems) {
    const wajib = offered.filter((c) => c.sem === s && c.group !== 'pilihan').map((c) => c.code)
    if (wajib.length) records.push({ nama: `Angkatan semester ${s} (paket penuh)`, mk: wajib, cohort: true })
    const pilihan = offered.filter((c) => c.sem === s && c.group === 'pilihan')
    for (const p of pilihan) records.push({ nama: `Peminat ${p.name}`, mk: [...wajib, p.code] })
  }
  records.push(...PENGULANG[parity])
  return { offered, records }
}

export function buildConflictGraph(parity) {
  const { offered, records } = buildRecords(parity)
  const order = offered.map((c) => c.code)
  const adj = makeGraph(order)
  for (const r of records) for (let i = 0; i < r.mk.length; i++) for (let j = i + 1; j < r.mk.length; j++) addEdge(adj, r.mk[i], r.mk[j])
  const wp = welshPowell(adj, order)
  const lowerBound = Math.max(...records.map((r) => r.mk.length)) // ukuran klik terbesar
  return { offered, records, adj, order, edges: edgeList(adj), ...wp, lowerBound }
}

function roomFor(c, slotIdx) {
  const p = c.code.slice(0, 2)
  if (p === 'SD') return { building: 'T', room: `T-${101 + (slotIdx % 5)}` }
  if (p === 'SM') return { building: 'MAT', room: 'Tower 2 · R.204' }
  if (p === 'SF') return { building: 'FIS', room: 'Fisika · F-102' }
  if (p === 'SB') return { building: 'BIO', room: 'Biologi · B-201' }
  if (p === 'UG') return { building: 'TW2', room: 'GKB · R.' + (301 + (slotIdx % 4)) }
  return { building: 'RC', room: 'Research Center · R.3' }
}

// Kelas A memakai warna Welsh-Powell, kelas B digeser k slot (k = banyak warna)
// sehingga kelas B juga pewarnaan yang valid. Bentrok hanya muncul untuk kombinasi
// yang tidak tercatat di data (misal mengulang MK yang tidak ada di tabel).
export function buildSections(parity) {
  const cg = buildConflictGraph(parity)
  const sections = {}
  for (const c of cg.offered) {
    const color = cg.warna[c.code]
    const opts = []
    const kelasList = c.group === 'pilihan' || c.sks >= 6 ? ['A'] : ['A', 'B']
    kelasList.forEach((kelas, i) => {
      const slotIdx = (color + i * cg.k) % SLOTS.length
      const slot = SLOTS[slotIdx]
      const start = toMin(slot.start)
      const dur = Math.min(c.sks, 4) * 50
      opts.push({
        id: `${c.code}-${kelas}`,
        code: c.code,
        kelas,
        slotIdx,
        day: slot.day,
        start,
        end: start + dur,
        label: `${slot.day} ${slot.start}–${toTime(start + dur)}`,
        ...roomFor(c, slotIdx),
      })
    })
    sections[c.code] = opts
  }
  return { ...cg, sections }
}

export const overlap = (a, b) => a.day === b.day && a.start < b.end && b.start < a.end
export { toTime, toMin }
export const nameOf = (code) => BY_CODE[code]?.name ?? code
