import React, { useEffect, useState } from 'react'
import { COURSES, BY_CODE, TOTAL_SKS, batasSKS } from '../data/curriculum.js'
import { PRESETS } from '../lib/krs.js'
import { Starburst } from './ui.jsx'

// Batas KRS simulasi untuk semester genap 2026/2027
const DEADLINE = new Date('2027-01-29T23:59:00+07:00')

function useCountdown() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t) }, [])
  const ms = Math.max(0, DEADLINE - now)
  return { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60 }
}

const Digits = ({ v, label }) => (
  <div className="unit">
    <div className="digits">{String(v).padStart(2, '0').split('').map((x, i) => <span className="d" key={i}>{x}</span>)}</div>
    <label>{label}</label>
  </div>
)

export default function Beranda(p) {
  const cd = useCountdown()
  const passedSks = [...p.passed].reduce((s, c) => s + (BY_CODE[c]?.sks ?? 0), 0)
  const okCount = Object.values(p.elig).filter((e) => e.ok).length
  const lockedCount = Object.values(p.elig).filter((e) => !e.ok && !e.reasons.includes('Sudah lulus')).length
  const semCourses = (s) => COURSES.filter((c) => c.sem === s && c.group !== 'pilihan')

  const togglePassed = (code) => {
    const n = new Set(p.passed)
    n.has(code) ? n.delete(code) : n.add(code)
    p.setPassed(n)
  }

  return (
    <div className="grid-2">
      <div className="stack">
        <div className="hero" style={{ position: 'relative' }}>
          <span className="badge dark">Online KRS · Semester {p.krsSem % 2 ? 'Gasal' : 'Genap'}</span>
          <h1>
            Siap<br />ambil<span className="tilt">KRS</span><br />tanpa bentrok?
          </h1>
          <Starburst size={92} color="#f05a3c" style={{ position: 'absolute', right: 10, top: 40 }} textColor="#fff" fontSize={14} rotate={-12}>GRAF</Starburst>
          <p className="lead">Pilih mata kuliah sesuai kurikulum Sains Data ITS. Prasyarat dicek dengan BFS, bentrok dideteksi lewat graf konflik, dan rute antar kelas dihitung dengan Dijkstra.</p>
          <div className="row">
            <button className="btn" onClick={() => p.setTab('pilih')}><span className="ico">▶</span>Mulai pilih MK <span>↗</span></button>
            <button className="btn ghost" onClick={() => p.setTab('prodi')}>Lihat cara jadwal dibuat</button>
          </div>
        </div>

        <div className="card white">
          <h3>Profil akademik</h3>
          <div className="grid-3" style={{ gap: 12 }}>
            <label className="field">Nama
              <input value={p.name} onChange={(e) => p.setName(e.target.value)} />
            </label>
            <label className="field">Semester yang akan diambil
              <select value={p.krsSem} onChange={(e) => { p.setKrsSem(+e.target.value); p.setPicked({}) }}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </label>
            <label className="field">IPS semester lalu
              <input type="number" min="0" max="4" step="0.01" value={p.ips} onChange={(e) => p.setIps(Math.min(4, Math.max(0, +e.target.value)))} />
            </label>
          </div>
          <p className="small muted" style={{ margin: '10px 0 6px' }}>Contoh profil cepat:</p>
          <div className="row">
            {PRESETS.map((pr) => <button key={pr.id} className="chip" onClick={() => pr && p.applyPreset(pr)}>{pr.label}</button>)}
          </div>
          <p className="note" style={{ marginTop: 12 }}>Batas SKS dari IPS memakai asumsi: ≥3,00 → 24 · 2,50–2,99 → 21 · 2,00–2,49 → 18 · &lt;2,00 → 15. Cek ke aturan akademik ITS terbaru.</p>
        </div>

        <div className="card white">
          <h3>MK yang sudah lulus</h3>
          <p className="small muted" style={{ marginTop: -4 }}>Klik untuk mengubah. Ini dipakai untuk cek prasyarat.</p>
          {[1, 2, 3, 4, 5, 6, 7].filter((s) => s < p.krsSem).map((s) => (
            <div key={s} style={{ marginBottom: 10 }}>
              <div className="tiny muted" style={{ fontWeight: 700, marginBottom: 4 }}>SEMESTER {s}</div>
              <div className="row" style={{ gap: 6 }}>
                {semCourses(s).map((c) => (
                  <button key={c.code} className={'chip' + (p.passed.has(c.code) ? ' on' : '')} onClick={() => togglePassed(c.code)} style={{ fontSize: 12 }}>
                    {p.passed.has(c.code) ? '✓ ' : ''}{c.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {p.krsSem === 1 && <p className="muted small">Mahasiswa baru belum punya MK lulus.</p>}
        </div>
      </div>

      <div className="stack">
        <div className="ticket bg-green" style={{ textAlign: 'center', paddingTop: 26 }}>
          <div style={{ fontSize: 18, fontWeight: 600 }}>Masa pengisian KRS ditutup dalam</div>
          <div className="count">
            <Digits v={cd.d} label="Hari" /><Digits v={cd.h} label="Jam" /><Digits v={cd.m} label="Menit" />
          </div>
          <div className="tiny" style={{ opacity: .8 }}>Batas simulasi: 29 Januari 2027, 23.59 WIB</div>
          <Starburst size={48} color="#ffd233" style={{ position: 'absolute', right: 14, top: 10 }} fontSize={40}>!</Starburst>
        </div>

        <div className="grid-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="ticket bg-purple">
            <div className="small" style={{ opacity: .9 }}>SKS dipilih</div>
            <div style={{ fontSize: 40, fontWeight: 800 }}>{p.sksTaken}<span style={{ fontSize: 18, opacity: .8 }}> / {p.limit}</span></div>
            <div className="tiny">batas dari IPS {p.ips.toFixed(2)}</div>
          </div>
          <div className={'ticket ' + (p.clashEdges.length ? 'bg-red' : 'bg-yellow')}>
            <div className="small">Bentrok jadwal</div>
            <div style={{ fontSize: 40, fontWeight: 800 }}>{p.clashEdges.length}</div>
            <div className="tiny">{p.clashEdges.length ? 'sisi di graf konflik' : 'graf konflik tanpa sisi ✓'}</div>
          </div>
        </div>

        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0 }}>Progres kurikulum</h3>
            <b>{passedSks} / {TOTAL_SKS} sks</b>
          </div>
          <div className="bar" style={{ margin: '10px 0' }}><i style={{ width: `${(passedSks / TOTAL_SKS) * 100}%` }} /></div>
          <div className="small muted">Semester {p.krsSem}: {okCount} MK bisa diambil, {lockedCount} terkunci prasyarat/semester.</div>
        </div>

        <div className="ticket bg-ink" style={{ paddingTop: 24 }}>
          <h3>Algoritma dari materi yang dipakai</h3>
          <ul className="steps">
            <li><span><b>BFS</b> menelusuri rantai prasyarat level demi level dan mencari jalur MK terpendek.</span></li>
            <li><span><b>Graf konflik</b>: simpul = kelas, sisi = jadwal tumpang tindih. KRS valid jika tidak ada sisi.</span></li>
            <li><span><b>Greedy</b> menyusun KRS otomatis: ambil MK prioritas tertinggi yang masih muat, seperti penukaran koin.</span></li>
            <li><span><b>Welsh–Powell</b> mewarnai graf konflik MK untuk membuat slot jadwal kelas.</span></li>
            <li><span><b>Dijkstra</b> menghitung jarak jalan kaki antar gedung di sela kuliah.</span></li>
            <li><span><b>Rekomendasi level 2 BFS</b> memilih MK pilihan dari “teman dari teman”.</span></li>
          </ul>
        </div>
      </div>
    </div>
  )
}
