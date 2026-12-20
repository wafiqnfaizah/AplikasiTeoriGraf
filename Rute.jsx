import React, { useMemo, useState } from 'react'
import { BY_CODE } from '../data/curriculum.js'
import { DAYS, toTime } from '../data/schedule.js'
import { PLACES, ROADS, WALK_M_PER_MIN, weightedGraph, plainGraph, pathLength } from '../data/campus.js'
import { dijkstra, pathFromPrev, bfsPath } from '../lib/graph.js'
import { Path } from './ui.jsx'

const W = 720, H = 470
const sx = (x) => 30 + (x / 100) * (W - 60)
const sy = (y) => 20 + (y / 100) * (H - 40)

export default function Rute(p) {
  const wg = useMemo(() => weightedGraph(), [])
  const pg = useMemo(() => plainGraph(), [])
  const days = DAYS.filter((d) => p.selected.some((s) => s.day === d))
  const [day, setDay] = useState(null)
  const theDay = day && days.includes(day) ? day : days[0]
  const [from, setFrom] = useState('T')
  const [to, setTo] = useState('REK')

  const classes = p.selected.filter((s) => s.day === theDay).sort((a, b) => a.start - b.start)
  const legs = []
  for (let i = 0; i + 1 < classes.length; i++) {
    const a = classes[i], b = classes[i + 1]
    const dj = dijkstra(wg, a.building)
    const path = pathFromPrev(dj.prev, b.building)
    const m = dj.dist[b.building]
    const walk = Math.ceil(m / WALK_M_PER_MIN)
    const gap = b.start - a.end
    legs.push({ a, b, path, m, walk, gap })
  }

  const dj = useMemo(() => dijkstra(wg, from), [wg, from])
  const djPath = pathFromPrev(dj.prev, to)
  const bfs = useMemo(() => bfsPath(pg, from, to).jalur, [pg, from, to])
  const highlight = new Set()
  const hlEdges = new Set()
  const addPath = (pth) => pth.forEach((n, i) => { highlight.add(n); if (i) hlEdges.add([pth[i - 1], n].sort().join('|')) })
  if (legs.length) legs.forEach((l) => addPath(l.path))
  const exp = { dj: new Set(), bfs: new Set() }
  djPath.forEach((n, i) => i && exp.dj.add([djPath[i - 1], n].sort().join('|')))
  ;(bfs ?? []).forEach((n, i) => i && exp.bfs.add([bfs[i - 1], n].sort().join('|')))
  const usedBuildings = new Set(classes.map((c) => c.building))
  const nodes = Object.keys(PLACES)

  return (
    <div className="stack">
      <div>
        <h2 className="sec">Rute antar kelas dengan Dijkstra</h2>
        <p className="muted" style={{ margin: 0 }}>Gedung = simpul, jalan = sisi berbobot (meter). Dijkstra memilih simpul berjarak sementara terkecil (greedy) lalu merelaksasi tetangganya.</p>
      </div>

      <div className="grid-2">
        <div className="graph-box">
          <svg viewBox={`0 0 ${W} ${H}`}>
            {ROADS.map(([a, b, w]) => {
              const k = [a, b].sort().join('|')
              const isDj = exp.dj.has(k), isBfs = exp.bfs.has(k), isDay = hlEdges.has(k)
              const A = PLACES[a], B = PLACES[b]
              return (
                <g key={k}>
                  <line x1={sx(A.x)} y1={sy(A.y)} x2={sx(B.x)} y2={sy(B.y)} stroke={isDay ? '#ffd233' : '#e2dcea'} strokeWidth={isDay ? 14 : 6} strokeLinecap="round" />
                  {isBfs && <line x1={sx(A.x)} y1={sy(A.y)} x2={sx(B.x)} y2={sy(B.y)} stroke="#9b6bfa" strokeWidth="4" strokeDasharray="8 6" />}
                  {isDj && <line x1={sx(A.x)} y1={sy(A.y)} x2={sx(B.x)} y2={sy(B.y)} stroke="#3b8a52" strokeWidth="4" />}
                  <rect x={(sx(A.x) + sx(B.x)) / 2 - 15} y={(sy(A.y) + sy(B.y)) / 2 - 9} width="30" height="16" rx="5" fill="#fff" stroke="#e2dcea" />
                  <text x={(sx(A.x) + sx(B.x)) / 2} y={(sy(A.y) + sy(B.y)) / 2 + 3} textAnchor="middle" fontSize="10" fill="#4b4458">{w}</text>
                </g>
              )
            })}
            {nodes.map((k) => {
              const n = PLACES[k]
              const isUsed = usedBuildings.has(k)
              const isEnd = k === from || k === to
              return (
                <g key={k}>
                  <circle cx={sx(n.x)} cy={sy(n.y)} r={isUsed ? 17 : 13} fill={isEnd ? '#f05a3c' : isUsed ? '#17131f' : '#fff'} stroke="#17131f" strokeWidth="2.5" />
                  <text x={sx(n.x)} y={sy(n.y) + (n.y > 80 ? -24 : 30)} textAnchor="middle" fontSize="12" fontWeight="700" fill="#17131f">{n.short}</text>
                </g>
              )
            })}
          </svg>
          <div className="legend" style={{ padding: '4px 8px 6px' }}>
            <span><i style={{ background: '#ffd233' }} />Rute kuliah hari {theDay ?? '—'}</span>
            <span><i style={{ background: '#3b8a52' }} />Dijkstra (meter terkecil)</span>
            <span><i style={{ background: '#9b6bfa' }} />BFS (ruas paling sedikit)</span>
            <span><i style={{ background: '#17131f' }} />Gedung kuliahmu</span>
          </div>
        </div>

        <div className="stack">
          <div className="card white">
            <h3>Perpindahan kelas per hari</h3>
            {days.length === 0 ? <p className="muted small">Pilih kelas dulu di tab Pilih MK.</p> : (
              <>
                <div className="row" style={{ marginBottom: 10 }}>
                  {days.map((d) => <button key={d} className={'chip' + (d === theDay ? ' on' : '')} onClick={() => setDay(d)}>{d}</button>)}
                </div>
                {classes.map((c) => <div key={c.id} className="small" style={{ marginBottom: 4 }}><b>{toTime(c.start)}–{toTime(c.end)}</b> {BY_CODE[c.code].name} · {PLACES[c.building].name}</div>)}
                {legs.length === 0 && <p className="small muted">Hanya satu kelas hari ini, tidak ada perpindahan.</p>}
                {legs.map((l, i) => (
                  <div key={i} className="card" style={{ marginTop: 10, padding: 12 }}>
                    <div className="small" style={{ fontWeight: 700 }}>{BY_CODE[l.a.code].abbr} → {BY_CODE[l.b.code].abbr}</div>
                    <Path nodes={l.path} render={(n) => PLACES[n].short} />
                    <div className="small" style={{ marginTop: 6 }}>
                      {l.m} m ≈ {l.walk} menit jalan · jeda {l.gap} menit{' '}
                      <span className={'badge ' + (l.walk <= l.gap ? 'green' : 'red')}>{l.m === 0 ? 'Gedung sama' : l.walk <= l.gap ? 'Aman' : 'Mepet'}</span>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          <div className="card">
            <h3>BFS vs Dijkstra</h3>
            <div className="row" style={{ marginBottom: 10 }}>
              <label className="field" style={{ flex: 1 }}>Asal
                <select value={from} onChange={(e) => setFrom(e.target.value)}>{nodes.map((k) => <option key={k} value={k}>{PLACES[k].name}</option>)}</select>
              </label>
              <label className="field" style={{ flex: 1 }}>Tujuan
                <select value={to} onChange={(e) => setTo(e.target.value)}>{nodes.map((k) => <option key={k} value={k}>{PLACES[k].name}</option>)}</select>
              </label>
            </div>
            <div className="small" style={{ fontWeight: 700 }}>BFS (ruas paling sedikit)</div>
            <Path nodes={bfs} render={(n) => PLACES[n].short} />
            <div className="small" style={{ margin: '4px 0 10px' }}>{bfs ? `${bfs.length - 1} ruas, ${pathLength(bfs)} m` : ''}</div>
            <div className="small" style={{ fontWeight: 700 }}>Dijkstra (meter paling kecil)</div>
            <Path nodes={djPath} render={(n) => PLACES[n].short} />
            <div className="small" style={{ marginTop: 4 }}>{djPath.length - 1} ruas, {dj.dist[to]} m</div>
          </div>
        </div>
      </div>

      <div className="card white">
        <h3>Tabel iterasi Dijkstra dari {PLACES[from].name}</h3>
        <p className="small muted" style={{ marginTop: -2 }}>Setiap baris: simpul yang dijadikan final, lalu jarak sementara semua simpul setelah relaksasi. Sel kosong = sudah final sebelumnya.</p>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Final</th>{nodes.map((k) => <th key={k}>{PLACES[k].short}</th>)}</tr></thead>
            <tbody>
              {dj.tabel.map((r, i) => (
                <tr key={i} className={r.final === to ? 'hl' : ''}>
                  <td><b>{PLACES[r.final].short}</b></td>
                  {nodes.map((k) => {
                    const wasFinal = i > 0 && dj.tabel[i - 1].finalSet.has(k)
                    return <td key={k} style={{ fontWeight: k === r.final ? 800 : 400 }}>{wasFinal ? '' : r.snapshot[k] === Infinity ? '∞' : r.snapshot[k]}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note" style={{ marginTop: 10 }}>Koordinat dan jarak antar gedung adalah simulasi. Kecepatan jalan kaki diasumsikan {WALK_M_PER_MIN} m/menit.</p>
      </div>
    </div>
  )
}
