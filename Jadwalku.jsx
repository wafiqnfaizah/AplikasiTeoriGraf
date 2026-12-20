import React from 'react'
import { BY_CODE } from '../data/curriculum.js'
import { DAYS, overlap, toTime } from '../data/schedule.js'
import { groupHex, textOn } from './ui.jsx'

const T0 = 7 * 60, T1 = 17 * 60 + 30, PX = 0.9 // px per menit

export default function Jadwalku(p) {
  const clashIds = new Set(p.clashEdges.flat())
  const byId = Object.fromEntries(p.selected.map((s) => [s.id, s]))

  // saran: untuk tiap MK yang bentrok, cari kelas lain yang tidak bentrok dengan pilihan lain
  const saran = []
  for (const id of clashIds) {
    const s = byId[id]
    const others = p.selected.filter((x) => x.code !== s.code)
    for (const alt of p.sched.sections[s.code]) {
      if (alt.id !== s.id && !others.some((o) => overlap(o, alt))) { saran.push({ from: s, to: alt }); break }
    }
  }

  if (!p.selected.length)
    return (
      <div className="empty">
        <h2 className="sec">Belum ada kelas dipilih</h2>
        <p>Pilih kelas di tab Pilih MK atau pakai tombol susun otomatis.</p>
        <button className="btn" onClick={() => p.setTab('pilih')}><span className="ico">▶</span>Ke Pilih MK</button>
      </div>
    )

  return (
    <div className="grid-2" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
      <div className="stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="sec">Jadwal mingguan</h2>
          <span className={'badge ' + (p.clashEdges.length ? 'red' : 'green')}>{p.clashEdges.length ? `${p.clashEdges.length} bentrok` : 'Tanpa bentrok ✓'}</span>
        </div>
        <div className="week">
          <div className="head" />
          {DAYS.map((d) => <div className="head" key={d}>{d}</div>)}
          <div className="times" style={{ height: (T1 - T0) * PX }}>
            {Array.from({ length: 11 }, (_, i) => <div key={i} style={{ top: i * 60 * PX + 6 }}>{toTime(T0 + i * 60)}</div>)}
          </div>
          {DAYS.map((d) => (
            <div className="col" key={d} style={{ height: (T1 - T0) * PX }}>
              {Array.from({ length: 11 }, (_, i) => <div key={i} className="hline" style={{ top: i * 60 * PX }} />)}
              {lanes(p.selected.filter((s) => s.day === d)).map(({ s, lane, of }) => {
                const c = BY_CODE[s.code]
                const bg = groupHex(c.group)
                return (
                  <div key={s.id} className={'block' + (clashIds.has(s.id) ? ' clash' : '')}
                    style={{ top: (s.start - T0) * PX, height: (s.end - s.start) * PX - 3, background: bg, color: textOn(bg), left: `calc(${(lane / of) * 100}% + 3px)`, width: `calc(${100 / of}% - 6px)`, right: 'auto' }}>
                    <b>{c.abbr} · {s.kelas}</b>
                    {toTime(s.start)}–{toTime(s.end)}<br />{s.room}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Kode</th><th>Mata kuliah</th><th>Kelas</th><th>Jadwal</th><th>Ruang</th><th>SKS</th></tr></thead>
            <tbody>
              {p.selected.map((s) => (
                <tr key={s.id} className={clashIds.has(s.id) ? 'hl' : ''}>
                  <td>{s.code}</td><td>{BY_CODE[s.code].name}</td><td>{s.kelas}</td><td>{s.label}</td><td>{s.room}</td><td>{BY_CODE[s.code].sks}</td>
                </tr>
              ))}
              <tr><td /><td><b>Total</b></td><td /><td /><td /><td><b>{p.sksTaken}</b></td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="stack">
        <div className="card white">
          <h3>Graf konflik KRS-mu</h3>
          <p className="small muted" style={{ marginTop: -2 }}>Simpul = kelas yang kamu pilih. Sisi ditarik jika dua kelas berada di hari yang sama dan jamnya tumpang tindih. KRS valid ⇔ graf tidak punya sisi.</p>
          <ConflictMini selected={p.selected} edges={p.clashEdges} />
          <div className="small">{p.selected.length} simpul, {p.clashEdges.length} sisi.</div>
        </div>

        {p.clashEdges.length > 0 && (
          <div className="ticket bg-red" style={{ paddingTop: 24 }}>
            <h3>Bentrok terdeteksi</h3>
            {p.clashEdges.map(([a, b]) => (
              <div key={a + b} className="small" style={{ marginBottom: 6 }}>⚠ {BY_CODE[byId[a].code].name} ({byId[a].kelas}) ↔ {BY_CODE[byId[b].code].name} ({byId[b].kelas}) · {byId[a].label}</div>
            ))}
            {saran.length > 0 && <div style={{ marginTop: 10, fontWeight: 700 }}>Saran perbaikan</div>}
            {saran.map(({ from, to }) => (
              <div className="row" key={to.id} style={{ marginTop: 6 }}>
                <span className="small">Pindah {BY_CODE[from.code].name} ke kelas {to.kelas} ({to.label})</span>
                <button className="btn ghost sm" onClick={() => p.togglePick(from.code, to.id)}>Terapkan</button>
              </div>
            ))}
            {saran.length === 0 && <div className="small" style={{ marginTop: 8 }}>Tidak ada kelas alternatif yang bebas. Lepas salah satu MK.</div>}
          </div>
        )}
        <button className="btn ink" onClick={() => p.setTab('rute')}><span className="ico">➜</span>Cek jarak antar kelas (Dijkstra)</button>
      </div>
    </div>
  )
}

// bagi kolom hari menjadi jalur agar kelas yang bentrok tampil berdampingan
function lanes(items) {
  const sorted = [...items].sort((a, b) => a.start - b.start)
  const out = sorted.map((s) => ({ s, lane: 0, of: 1 }))
  out.forEach((o, i) => {
    const used = new Set(out.slice(0, i).filter((x) => overlap(x.s, o.s)).map((x) => x.lane))
    while (used.has(o.lane)) o.lane++
  })
  out.forEach((o) => {
    const group = out.filter((x) => overlap(x.s, o.s))
    o.of = Math.max(...group.map((x) => x.lane)) + 1
  })
  return out
}

function ConflictMini({ selected, edges }) {
  const n = selected.length
  const W = 360, H = 300, cx = W / 2, cy = H / 2, R = Math.min(115, 40 + n * 12)
  const pos = Object.fromEntries(selected.map((s, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2
    return [s.id, { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), s }]
  }))
  const clash = new Set(edges.flat())
  return (
    <div className="graph-box">
      <svg viewBox={`0 0 ${W} ${H}`}>
        {edges.map(([a, b]) => <line key={a + b} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} stroke="#f05a3c" strokeWidth="4" />)}
        {Object.entries(pos).map(([id, { x, y, s }]) => {
          const c = BY_CODE[s.code]
          const bg = clash.has(id) ? '#f05a3c' : groupHex(c.group)
          return (
            <g key={id}>
              <circle cx={x} cy={y} r="24" fill={bg} stroke="#17131f" strokeWidth="2.5" />
              <text x={x} y={y - 2} textAnchor="middle" fontSize="10.5" fontWeight="800" fill={textOn(bg)}>{c.abbr}</text>
              <text x={x} y={y + 10} textAnchor="middle" fontSize="8.5" fill={textOn(bg)}>{s.day.slice(0, 3)} {String(Math.floor(s.start / 60)).padStart(2, '0')}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
