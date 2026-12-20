import { COURSES, BY_CODE } from '../data/curriculum.js'
import { overlap } from '../data/schedule.js'
import { makeGraph, addEdge } from './graph.js'

// Graf prasyarat berarah: prasyarat -> MK (maju) dan MK -> prasyarat (mundur)
export const PREREQ_FWD = Object.fromEntries(COURSES.map((c) => [c.code, []]))
export const PREREQ_BACK = Object.fromEntries(COURSES.map((c) => [c.code, [...c.prereq]]))
COURSES.forEach((c) => c.prereq.forEach((p) => PREREQ_FWD[p].push(c.code)))

export function eligibility(code, passed, krsSem) {
  const c = BY_CODE[code]
  const missing = c.prereq.filter((p) => !passed.has(p))
  const reasons = []
  if (passed.has(code)) reasons.push('Sudah lulus')
  if (missing.length) reasons.push('Prasyarat belum lulus: ' + missing.map((m) => BY_CODE[m].name).join(', '))
  if (c.sem > krsSem) reasons.push(`MK semester ${c.sem} (di atas semestermu)`)
  return { ok: reasons.length === 0, missing, reasons }
}

// Kategori prioritas untuk greedy
export function priorityOf(c, krsSem) {
  if (c.group === 'pilihan' || c.group === 'pengayaan') return 3
  if (c.sem < krsSem) return 1 // tertinggal / mengulang: dahulukan
  return 2
}
export const PRIORITY_LABEL = { 1: 'Tertinggal/ulang', 2: 'Paket semester ini', 3: 'Pilihan/pengayaan' }

// Greedy KRS: seperti penukaran koin, ambil "terbaik saat ini" yang masih muat
export function greedyKRS(candidates, sections, limit, krsSem, conflictAdj) {
  const urut = [...candidates].sort((a, b) => {
    const ca = BY_CODE[a], cb = BY_CODE[b]
    return (
      priorityOf(ca, krsSem) - priorityOf(cb, krsSem) ||
      (conflictAdj[b]?.size ?? 0) - (conflictAdj[a]?.size ?? 0) ||
      cb.sks - ca.sks ||
      a.localeCompare(b)
    )
  })
  let sisa = limit
  const chosen = []
  const log = []
  for (const code of urut) {
    const c = BY_CODE[code]
    const before = sisa
    if (c.sks > sisa) {
      log.push({ code, sisa: before, dicoba: '—', hasil: `✗ ${c.sks} sks > sisa`, baru: sisa })
      continue
    }
    const tried = []
    let pick = null
    for (const s of sections[code] || []) {
      const clash = chosen.find((x) => overlap(x, s))
      tried.push(`${s.kelas}${clash ? ' ✗' : ' ✓'}`)
      if (!clash) { pick = s; break }
    }
    if (pick) {
      chosen.push(pick)
      sisa -= c.sks
      log.push({ code, sisa: before, dicoba: tried.join(', '), hasil: `✓ Kelas ${pick.kelas}`, baru: sisa })
    } else {
      log.push({ code, sisa: before, dicoba: tried.join(', '), hasil: '✗ semua kelas bentrok', baru: sisa })
    }
  }
  return { chosen, log, urut }
}

// Graf konflik pilihan mahasiswa: simpul = kelas yang dipilih, sisi = jadwal tumpang tindih
export function studentConflicts(selected) {
  const adj = makeGraph(selected.map((s) => s.id))
  for (let i = 0; i < selected.length; i++)
    for (let j = i + 1; j < selected.length; j++)
      if (overlap(selected[i], selected[j])) addEdge(adj, selected[i].id, selected[j].id)
  return adj
}

// Graf "pertemanan" antar-MK untuk rekomendasi: sisi = relasi prasyarat atau topik spesifik yang sama
const SPECIFIC = new Set(['spasial', 'keuangan', 'bisnis', 'komputasi', 'machine-learning', 'stokastik', 'visualisasi', 'biologi', 'basis-data', 'optimasi'])
export function courseFriendGraph() {
  const adj = makeGraph(COURSES.map((c) => c.code))
  for (const c of COURSES) c.prereq.forEach((p) => addEdge(adj, p, c.code))
  for (let i = 0; i < COURSES.length; i++)
    for (let j = i + 1; j < COURSES.length; j++) {
      const a = COURSES[i], b = COURSES[j]
      if (a.group !== 'pilihan' && b.group !== 'pilihan') continue
      if (a.topics.some((t) => SPECIFIC.has(t) && b.topics.includes(t))) addEdge(adj, a.code, b.code)
    }
  return adj
}

export const PRESETS = [
  {
    id: 'lancar4',
    label: 'Sem 4 · lancar',
    krsSem: 4,
    ips: 3.4,
    passed: COURSES.filter((c) => c.sem <= 3 && c.group !== 'pilihan').map((c) => c.code),
  },
  {
    id: 'ulang4',
    label: 'Sem 4 · ulang Kalkulus II',
    krsSem: 4,
    ips: 2.8,
    // Kalkulus II tidak lulus di sem 2, sehingga Teori Statistika II (prasyarat Kalkulus II) juga belum diambil
    passed: COURSES.filter((c) => c.sem <= 3 && c.group !== 'pilihan' && !['SM234201', 'SD234302'].includes(c.code)).map((c) => c.code),
  },
  {
    id: 'lancar6',
    label: 'Sem 6 · lancar',
    krsSem: 6,
    ips: 3.6,
    passed: COURSES.filter((c) => c.sem <= 5 && c.group !== 'pilihan').map((c) => c.code),
  },
]
