import React, { useMemo, useState } from 'react'
import { BY_CODE } from '../data/curriculum.js'
import { buildSections, SLOTS } from '../data/schedule.js'
import { isProperColoring } from '../lib/graph.js'
import { SLOT_COLORS, textOn } from './ui.jsx'

const slotName = (i) => `${SLOTS[i].day} ${SLOTS[i].start}`

export default function Penjadwalan(p) {
  const [parity, setParity] = useState(p.krsSem % 2)
  const g = useMemo(() => buildSections(parity), [parity])
  const [hover, setHover] = useState(null)
  const n = g.order.length
  const W = 640, H = 600, cx = W / 2, cy = H / 2, R = 230
  const pos = Object.fromEntries(g.order.map((c, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2
    return [c, { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), a }]
  }))
  const degSum = g.order.reduce((s, c) => s + g.adj[c].size, 0)
  const proper = isProperColoring(g.adj, g.warna)
  const optimal = g.k === g.lowerBound

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h2 className="sec">Dari mana jadwal kelas berasal?</h2>
          <p className="muted" style={{ margin: 0, maxWidth: 760 }}>Sudut pandang prodi: setiap MK yang ditawarkan menjadi simpul, sisi ditarik jika ada mahasiswa yang mengambil keduanya, lalu graf diwarnai dengan algoritma greedy Welsh–Powell. Warna = slot waktu kelas A. Jadwal di tab Pilih MK dihasilkan dari sini.</p>
        </div>
        <div className="row">
          <button className={'chip' + (parity === 1 ? ' on' : '')} onClick={() => setParity(1)}>Semester gasal</button>
          <button className={'chip' + (parity === 0 ? ' on' : '')} onClick={() => setParity(0)}>Semester genap</button>
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="ticket bg-purple"><div className="small">Simpul (MK)</div><div style={{ fontSize: 36, fontWeight: 800 }}>{n}</div></div>
        <div className="ticket bg-green"><div className="small">Sisi (konflik)</div><div style={{ fontSize: 36, fontWeight: 800 }}>{g.edges.length}</div></div>
        <div className="ticket bg-red"><div className="small">Slot dipakai (warna)</div><div style={{ fontSize: 36, fontWeight: 800 }}>{g.k}</div></div>
        <div className="ticket bg-yellow"><div className="small">χ(G)</div><div style={{ fontSize: 36, fontWeight: 800 }}>{optimal ? `= ${g.k}` : `≥ ${g.lowerBound}`}</div></div>
      </div>

      <div className="grid-2">
        <div className="graph-box">
          <svg viewBox={`0 0 ${W} ${H}`}>
            {g.edges.map(([a, b]) => {
              const on = hover && (a === hover || b === hover)
              return <line key={a + b} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} stroke={on ? '#17131f' : '#d9d1e6'} strokeWidth={on ? 2.5 : 1} opacity={hover && !on ? 0.35 : 1} />
            })}
            {g.order.map((c) => {
              const col = SLOT_COLORS[g.warna[c] % SLOT_COLORS.length]
              const { x, y, a } = pos[c]
              const lx = cx + (R + 40) * Math.cos(a), ly = cy + (R + 40) * Math.sin(a)
              return (
                <g key={c} onMouseEnter={() => setHover(c)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }}>
                  <title>{BY_CODE[c].name} · derajat {g.adj[c].size} · slot {slotName(g.warna[c])}</title>
                  <circle cx={x} cy={y} r={hover === c ? 20 : 16} fill={col} stroke="#17131f" strokeWidth="2.2" />
                  <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill={textOn(col)}>{g.warna[c] + 1}</text>
                  <text x={lx} y={ly + 4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#17131f">{BY_CODE[c].abbr}</text>
                </g>
              )
            })}
          </svg>
          <div className="small muted" style={{ padding: '0 8px 6px' }}>Angka di simpul = nomor slot. Arahkan kursor ke simpul untuk melihat konfliknya. {proper ? 'Tidak ada sisi yang menghubungkan dua warna sama ✓' : '⚠ pewarnaan tidak valid'}</div>
        </div>

        <div className="stack">
          <div className="card white">
            <h3>Data rencana ambil mahasiswa (simulasi)</h3>
            <p className="small muted" style={{ marginTop: -2 }}>Setiap baris menghasilkan sisi antar semua pasangan MK di dalamnya. Sisi yang muncul berulang dicatat sekali.</p>
            <div style={{ maxHeight: 250, overflowY: 'auto' }}>
              <table className="tbl">
                <tbody>
                  {g.records.map((r, i) => (
                    <tr key={i}><td className="small"><b>{r.nama}</b></td><td className="tiny">{r.mk.map((m) => BY_CODE[m].abbr).join(', ')}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="ticket bg-ink" style={{ paddingTop: 24 }}>
            <h3>Apakah {g.k} slot sudah minimum?</h3>
            <p className="small" style={{ margin: 0 }}>
              Baris data terbesar berisi {g.lowerBound} MK yang saling konflik, sehingga membentuk klik K<sub>{g.lowerBound}</sub>. Klik berukuran k butuh k warna berbeda, jadi χ(G) ≥ {g.lowerBound}.{' '}
              {optimal ? <>Welsh–Powell memakai tepat {g.k} warna, maka <b>χ(G) = {g.k}</b> dan jadwal ini optimal ✓</> : <>Welsh–Powell memakai {g.k} warna, jadi belum terbukti optimal.</>}
            </p>
            <p className="tiny" style={{ opacity: .8, marginBottom: 0 }}>Kelas B tiap MK digeser {g.k} slot dari kelas A, sehingga pewarnaan kelas B juga valid.</p>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card white">
          <h3>Langkah pewarnaan Welsh–Powell</h3>
          <p className="small muted" style={{ marginTop: -2 }}>Urutkan menurut derajat terbesar, lalu beri slot terkecil yang tidak dipakai tetangga.</p>
          <div className="tbl-wrap" style={{ maxHeight: 420, overflowY: 'auto' }}>
            <table className="tbl">
              <thead><tr><th>#</th><th>MK</th><th>Derajat</th><th>Slot tetangga terpakai</th><th>Slot</th></tr></thead>
              <tbody>
                {g.langkah.map((l, i) => {
                  const col = SLOT_COLORS[l.slot % SLOT_COLORS.length]
                  return (
                    <tr key={l.mk}>
                      <td>{i + 1}</td>
                      <td><b>{BY_CODE[l.mk].name}</b></td>
                      <td>{l.derajat}</td>
                      <td className="tiny">{l.tetangga.length ? [...new Set(l.tetangga.map(([, s]) => s + 1))].sort((a, b) => a - b).join(', ') : '–'}</td>
                      <td><span className="badge" style={{ background: col, color: textOn(col) }}>{l.slot + 1} · {slotName(l.slot)}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="stack">
          <div className="card white">
            <h3>Hasil penjadwalan (kelas A)</h3>
            {Array.from({ length: g.k }, (_, s) => {
              const col = SLOT_COLORS[s % SLOT_COLORS.length]
              return (
                <div key={s} className="row" style={{ alignItems: 'flex-start', marginBottom: 8 }}>
                  <span className="badge" style={{ background: col, color: textOn(col), minWidth: 118 }}>Slot {s + 1} · {slotName(s)}</span>
                  <span className="small">{g.order.filter((c) => g.warna[c] === s).map((c) => BY_CODE[c].name).join(', ')}</span>
                </div>
              )
            })}
          </div>
          <div className="card">
            <h3>Cek lemma jabat tangan</h3>
            <p className="small" style={{ margin: 0 }}>Σ derajat = {degSum} = 2 × {g.edges.length} sisi {degSum === 2 * g.edges.length ? '✓' : '✗'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
