import React, { useMemo, useState } from 'react'
import { COURSES, BY_CODE } from '../data/curriculum.js'
import { PREREQ_BACK, PREREQ_FWD } from '../lib/krs.js'
import { bfsLevels, bfsPath } from '../lib/graph.js'
import { Path } from './ui.jsx'

const LEVEL_COLORS = ['#f05a3c', '#9b6bfa', '#3b8a52', '#3fa7d6', '#ff9f1c', '#7d5ba6', '#2ec4b6', '#577590']
const COLW = 150, ROWH = 34, NW = 132, NH = 25

export default function Prasyarat(p) {
  const target = p.focus
  const back = useMemo(() => bfsLevels(PREREQ_BACK, target), [target])
  const fwd = useMemo(() => bfsLevels(PREREQ_FWD, target), [target])
  const roots = Object.keys(back.level).filter((c) => PREREQ_BACK[c].length === 0)
  const deepest = roots.sort((a, b) => back.level[b] - back.level[a])[0] ?? target
  const [asal, setAsal] = useState(null)
  const src = asal && back.level[asal] != null ? asal : deepest
  const sp = useMemo(() => bfsPath(PREREQ_FWD, src, target), [src, target])
  const onPath = new Set(sp.jalur ?? [])

  // posisi simpul per kolom semester
  const pos = useMemo(() => {
    const out = {}
    for (let s = 1; s <= 8; s++) {
      const col = COURSES.filter((c) => c.sem === s).sort((a, b) => (a.group === 'pilihan') - (b.group === 'pilihan'))
      col.forEach((c, i) => (out[c.code] = { x: 12 + (s - 1) * COLW, y: 40 + i * ROWH }))
    }
    return out
  }, [])
  const H = 40 + 12 * ROWH + 10

  const missing = Object.keys(back.level).filter((c) => c !== target && !p.passed.has(c))

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h2 className="sec">Rantai prasyarat dengan BFS</h2>
          <p className="muted" style={{ margin: 0 }}>Graf berarah: sisi A → B artinya A prasyarat B. BFS mundur dari MK target menemukan semua prasyarat level demi level.</p>
        </div>
        <label className="field" style={{ minWidth: 300 }}>MK target
          <select value={target} onChange={(e) => { p.setFocus(e.target.value); setAsal(null) }}>
            {COURSES.map((c) => <option key={c.code} value={c.code}>Sem {c.sem} · {c.name}</option>)}
          </select>
        </label>
      </div>

      <div className="graph-box">
        <svg viewBox={`0 0 ${8 * COLW} ${H}`} style={{ minWidth: 980 }}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <text key={s} x={12 + (s - 1) * COLW + NW / 2} y={22} textAnchor="middle" fontSize="12" fontWeight="800" fill="#17131f">SEMESTER {s}</text>
          ))}
          {COURSES.flatMap((c) => c.prereq.map((pr) => {
            const a = pos[pr], b = pos[c.code]
            const inBack = back.level[c.code] != null && back.level[pr] != null && back.level[pr] === back.level[c.code] + 1
            const inFwd = fwd.level[c.code] != null && fwd.level[pr] != null && fwd.level[c.code] === fwd.level[pr] + 1
            const path = onPath.has(pr) && onPath.has(c.code)
            const x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2
            const stroke = path ? '#17131f' : inBack ? LEVEL_COLORS[back.level[c.code] % 8] : inFwd ? '#3b8a52' : '#e2dcea'
            return <path key={pr + c.code} d={`M${x1},${y1} C${x1 + 40},${y1} ${x2 - 40},${y2} ${x2},${y2}`} fill="none" stroke={stroke}
              strokeWidth={path ? 3.5 : inBack || inFwd ? 2 : 1} strokeDasharray={inFwd && !inBack ? '5 4' : undefined} opacity={path || inBack || inFwd ? 1 : 0.8} />
          }))}
          {COURSES.map((c) => {
            const { x, y } = pos[c.code]
            const lv = back.level[c.code]
            const isT = c.code === target
            const fill = isT ? '#17131f' : lv != null ? LEVEL_COLORS[lv % 8] : fwd.level[c.code] != null ? '#e3f2e7' : '#f4f1f8'
            const txt = isT || lv != null ? '#fff' : '#17131f'
            const passed = p.passed.has(c.code)
            return (
              <g key={c.code} style={{ cursor: 'pointer' }} onClick={() => { p.setFocus(c.code); setAsal(null) }}>
                <title>{c.code} {c.name} ({c.sks} sks)</title>
                <rect x={x} y={y} width={NW} height={NH} rx="9" fill={fill} stroke={onPath.has(c.code) ? '#ffd233' : '#17131f'} strokeWidth={onPath.has(c.code) ? 3 : 1.2} />
                <text x={x + 8} y={y + 16.5} fontSize="10.5" fontWeight="700" fill={txt}>
                  {passed ? '✓ ' : ''}{c.name.length > 19 ? c.name.slice(0, 18) + '…' : c.name}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <div className="legend">
        <span><i style={{ background: '#17131f' }} />MK target</span>
        {back.levels.slice(1).map((_, i) => <span key={i}><i style={{ background: LEVEL_COLORS[(i + 1) % 8] }} />Prasyarat level {i + 1}</span>)}
        <span><i style={{ background: '#e3f2e7' }} />Terbuka setelah MK target (BFS maju)</span>
        <span>✓ = sudah lulus · garis tebal = jalur terpendek · klik simpul untuk ganti target</span>
      </div>

      <div className="grid-3">
        <div className="card">
          <h3>Hasil BFS mundur</h3>
          {back.levels.map((lv, i) => (
            <div key={i} className="small" style={{ marginBottom: 6 }}>
              <b>Level {i}:</b> {lv.map((c) => (
                <span key={c} style={{ color: p.passed.has(c) || i === 0 ? undefined : '#d9432a' }}>{BY_CODE[c].name}{p.passed.has(c) ? ' ✓' : i === 0 ? '' : ' ✗'}</span>
              )).reduce((a, b) => [a, ', ', b])}
            </div>
          ))}
          <div className={'note'} style={{ marginTop: 8 }}>
            {missing.length === 0 ? 'Semua prasyarat sudah lulus, MK ini boleh diambil.' : `${missing.length} prasyarat belum lulus: ${missing.map((m) => BY_CODE[m].name).join(', ')}.`}
          </div>
        </div>

        <div className="card">
          <h3>Jalur terpendek (BFS)</h3>
          <label className="field" style={{ marginBottom: 10 }}>Dari MK dasar
            <select value={src} onChange={(e) => setAsal(e.target.value)}>
              {Object.keys(back.level).filter((c) => c !== target).map((c) => <option key={c} value={c}>{BY_CODE[c].name}</option>)}
            </select>
          </label>
          <Path nodes={sp.jalur} render={(c) => BY_CODE[c].abbr} />
          {sp.jalur && <div className="small" style={{ marginTop: 6 }}>{sp.jalur.length - 1} langkah prasyarat, jadi minimal {sp.jalur.length - 1} semester setelah {BY_CODE[src].name}.</div>}
          <details style={{ marginTop: 10 }}>
            <summary className="small" style={{ cursor: 'pointer', fontWeight: 700 }}>Isi antrean (FIFO) tiap langkah</summary>
            <table className="tbl" style={{ marginTop: 6 }}>
              <thead><tr><th>Ambil</th><th>Antrean setelahnya</th></tr></thead>
              <tbody>{sp.log.map((l, i) => <tr key={i}><td>{BY_CODE[l.ambil].abbr}</td><td className="tiny">{l.antrean.map((c) => BY_CODE[c].abbr).join(', ') || '—'}</td></tr>)}</tbody>
            </table>
          </details>
        </div>

        <div className="card">
          <h3>MK yang terbuka (BFS maju)</h3>
          {fwd.levels.length <= 1 && <p className="small muted">MK ini bukan prasyarat MK lain.</p>}
          {fwd.levels.slice(1).map((lv, i) => (
            <div key={i} className="small" style={{ marginBottom: 6 }}><b>Level {i + 1}:</b> {lv.map((c) => BY_CODE[c].name).join(', ')}</div>
          ))}
          <p className="note" style={{ marginTop: 8 }}>Prasyarat adalah asumsi simulasi berdasar urutan semester dan isi MK, bukan daftar resmi.</p>
        </div>
      </div>
    </div>
  )
}
