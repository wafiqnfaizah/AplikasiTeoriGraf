import React, { useEffect, useMemo, useState } from 'react'
import { BY_CODE, batasSKS, offeredFor } from './data/curriculum.js'
import { buildSections } from './data/schedule.js'
import { eligibility, studentConflicts, PRESETS } from './lib/krs.js'
import { edgeList } from './lib/graph.js'
import { Avatar, Starburst } from './components/ui.jsx'
import Beranda from './components/Beranda.jsx'
import PilihMK from './components/PilihMK.jsx'
import Jadwalku from './components/Jadwalku.jsx'
import Prasyarat from './components/Prasyarat.jsx'
import Rute from './components/Rute.jsx'
import Rekomendasi from './components/Rekomendasi.jsx'
import Penjadwalan from './components/Penjadwalan.jsx'

const TABS = [
  { id: 'home', label: 'Beranda' },
  { id: 'pilih', label: 'Pilih MK', algo: 'Greedy' },
  { id: 'jadwal', label: 'Jadwalku', algo: 'Graf konflik' },
  { id: 'prasyarat', label: 'Prasyarat', algo: 'BFS' },
  { id: 'rute', label: 'Rute Kelas', algo: 'Dijkstra' },
  { id: 'rekom', label: 'Rekomendasi', algo: 'BFS lvl 2' },
  { id: 'prodi', label: 'Penjadwalan Prodi', algo: 'Pewarnaan' },
]

const STORE = 'krsin-v1'
function load() {
  try { return JSON.parse(localStorage.getItem(STORE)) } catch { return null }
}

export default function App() {
  const saved = load()
  const [tab, setTab] = useState('home')
  const [name, setName] = useState(saved?.name ?? 'Naufal')
  const [krsSem, setKrsSem] = useState(saved?.krsSem ?? PRESETS[0].krsSem)
  const [ips, setIps] = useState(saved?.ips ?? PRESETS[0].ips)
  const [passed, setPassed] = useState(() => new Set(saved?.passed ?? PRESETS[0].passed))
  const [picked, setPicked] = useState(saved?.picked ?? {}) // code -> section id
  const [focus, setFocus] = useState('SD234504') // MK yang disorot di tab prasyarat

  useEffect(() => {
    try { localStorage.setItem(STORE, JSON.stringify({ name, krsSem, ips, passed: [...passed], picked })) } catch {}
  }, [name, krsSem, ips, passed, picked])

  const sched = useMemo(() => buildSections(krsSem % 2), [krsSem])
  const offered = useMemo(() => offeredFor(krsSem), [krsSem])
  const elig = useMemo(() => Object.fromEntries(offered.map((c) => [c.code, eligibility(c.code, passed, krsSem)])), [offered, passed, krsSem])

  // buang pilihan yang sudah tidak valid
  const selected = useMemo(
    () =>
      Object.entries(picked)
        .filter(([code]) => elig[code]?.ok)
        .map(([code, id]) => sched.sections[code]?.find((s) => s.id === id))
        .filter(Boolean),
    [picked, elig, sched]
  )
  const conflictAdj = useMemo(() => studentConflicts(selected), [selected])
  const clashEdges = useMemo(() => edgeList(conflictAdj), [conflictAdj])
  const sksTaken = selected.reduce((s, x) => s + BY_CODE[x.code].sks, 0)
  const limit = batasSKS(ips)

  const applyPreset = (p) => {
    setKrsSem(p.krsSem); setIps(p.ips); setPassed(new Set(p.passed)); setPicked({})
  }
  const togglePick = (code, id) => setPicked((prev) => {
    const n = { ...prev }
    if (n[code] === id) delete n[code]
    else n[code] = id
    return n
  })

  const ctx = {
    name, setName, krsSem, setKrsSem, ips, setIps, passed, setPassed, picked, setPicked, togglePick,
    sched, offered, elig, selected, conflictAdj, clashEdges, sksTaken, limit, applyPreset, setTab,
    focus, setFocus,
  }

  return (
    <>
      <div className="bg-letters" aria-hidden>
        {['K', 'R', 'S', 'G', 'R', 'A', 'F'].map((ch, i) => (
          <span key={i} style={{ left: `${-4 + i * 15}%`, top: i % 2 ? '62%' : '70%', transform: `rotate(${[-18, 12, -6, 20, -14, 8, -22][i]}deg)` }}>{ch}</span>
        ))}
      </div>
      <div className="shell">
        <div className="app">
          <div className="topbar">
            <div className="brand">
              <Starburst size={44} color="#3b8a52" textColor="#fff" fontSize={26}>K</Starburst>
              <div>KRSin<small>Perencana KRS S1 Sains Data ITS berbasis teori graf</small></div>
            </div>
            <div className="spacer" />
            <div className="hello">
              <span>Halo, {name || 'Mahasiswa'} 👋</span>
              <Avatar />
            </div>
          </div>
          <nav className="tabs">
            {TABS.map((t) => (
              <button key={t.id} className={'tab' + (tab === t.id ? ' active' : '')} onClick={() => setTab(t.id)}>
                {t.label}
                {t.algo && <span className="algo">{t.algo}</span>}
              </button>
            ))}
          </nav>
          {tab === 'home' && <Beranda {...ctx} />}
          {tab === 'pilih' && <PilihMK {...ctx} />}
          {tab === 'jadwal' && <Jadwalku {...ctx} />}
          {tab === 'prasyarat' && <Prasyarat {...ctx} />}
          {tab === 'rute' && <Rute {...ctx} />}
          {tab === 'rekom' && <Rekomendasi {...ctx} />}
          {tab === 'prodi' && <Penjadwalan {...ctx} />}
          <div className="footer">
            <span>Data MK, kode, SKS, dan semester: Kurikulum 2023-2028 S1 Sains Data ITS & daftar MK bersama SKPB ITS.</span>
            <span>Jadwal kelas, ruang, prasyarat, data mahasiswa, dan peta kampus adalah simulasi.</span>
          </div>
        </div>
      </div>
    </>
  )
}
