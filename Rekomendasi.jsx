import React, { useMemo } from 'react'
import { BY_CODE } from '../data/curriculum.js'
import { courseFriendGraph, eligibility } from '../lib/krs.js'
import { recommendLevel2 } from '../lib/graph.js'
import { Starburst } from './ui.jsx'

export default function Rekomendasi(p) {
  const adj = useMemo(() => courseFriendGraph(), [])
  const rec = useMemo(() => recommendLevel2(adj, p.passed, (c) => BY_CODE[c].group === 'pilihan'), [adj, p.passed])
  const top = rec.rows.slice(0, 7)
  const mids = [...new Set(top.flatMap((r) => r.bersama))]

  const W = 760, rowH = 30
  const H = Math.max(top.length, mids.length, 3) * rowH + 60
  const posMid = Object.fromEntries(mids.map((m, i) => [m, { x: 330, y: 40 + i * ((H - 70) / Math.max(1, mids.length - 1 || 1)) }]))
  const posCand = Object.fromEntries(top.map((r, i) => [r.mk, { x: 590, y: 40 + i * ((H - 70) / Math.max(1, top.length - 1 || 1)) }]))
  const me = { x: 80, y: H / 2 }

  const status = (code) => {
    const c = BY_CODE[code]
    const e = eligibility(code, p.passed, p.krsSem)
    if (e.ok && c.sem % 2 === p.krsSem % 2) return <span className="badge green">Bisa diambil semester ini</span>
    if (e.missing.length) return <span className="badge red">Butuh {e.missing.map((m) => BY_CODE[m].abbr).join(', ')}</span>
    return <span className="badge yellow">Ditawarkan semester {c.sem % 2 ? 'gasal' : 'genap'} (sem {c.sem})</span>
  }

  return (
    <div className="stack">
      <div className="grid-2" style={{ gridTemplateColumns: '1fr 1.3fr' }}>
        <div className="ticket bg-purple" style={{ paddingTop: 26, position: 'relative' }}>
          <Starburst size={70} color="#ffd233" style={{ position: 'absolute', right: 16, top: 12 }} fontSize={13} rotate={-10}>BFS 2</Starburst>
          <h2 className="sec">Rekomendasi MK pilihan</h2>
          <p>Idenya sama dengan rekomendasi teman di media sosial: rekomendasikan <b>teman dari teman</b> yang belum jadi teman, diurutkan dari banyaknya teman bersama.</p>
          <ul className="steps">
            <li><span>Simpul “Kamu” terhubung ke semua MK yang sudah lulus (level 1).</span></li>
            <li><span>MK saling “berteman” jika ada relasi prasyarat atau topik spesifik yang sama.</span></li>
            <li><span>Kandidat = MK pilihan di level 2 BFS. Skor = jumlah MK lulus yang terhubung (“MK bersama”).</span></li>
          </ul>
        </div>
        <div className="graph-box">
          {top.length === 0 ? <div className="empty">Belum ada MK pilihan di level 2. Tambahkan MK yang sudah lulus di Beranda.</div> : (
            <svg viewBox={`0 0 ${W} ${H}`}>
              {top.flatMap((r) => r.bersama.map((m) => <line key={r.mk + m} x1={posMid[m].x} y1={posMid[m].y} x2={posCand[r.mk].x} y2={posCand[r.mk].y} stroke="#cdbdf9" strokeWidth="2" />))}
              {mids.map((m) => <line key={m} x1={me.x} y1={me.y} x2={posMid[m].x} y2={posMid[m].y} stroke="#f0b4a6" strokeWidth="2" />)}
              <circle cx={me.x} cy={me.y} r="34" fill="#f05a3c" stroke="#17131f" strokeWidth="3" />
              <text x={me.x} y={me.y + 5} textAnchor="middle" fill="#fff" fontWeight="800" fontSize="15">Kamu</text>
              {mids.map((m) => (
                <g key={m}>
                  <rect x={posMid[m].x - 70} y={posMid[m].y - 12} width="140" height="24" rx="8" fill="#fff" stroke="#17131f" strokeWidth="1.5" />
                  <text x={posMid[m].x} y={posMid[m].y + 4} textAnchor="middle" fontSize="10.5" fontWeight="600">{BY_CODE[m].name.slice(0, 22)}</text>
                </g>
              ))}
              {top.map((r, i) => (
                <g key={r.mk}>
                  <rect x={posCand[r.mk].x - 10} y={posCand[r.mk].y - 13} width="168" height="26" rx="9" fill={i === 0 ? '#3b8a52' : '#9b6bfa'} stroke="#17131f" strokeWidth="1.5" />
                  <text x={posCand[r.mk].x} y={posCand[r.mk].y + 4} fontSize="10.5" fontWeight="700" fill="#fff">{BY_CODE[r.mk].name.slice(0, 24)} · {r.skor}</text>
                </g>
              ))}
              <text x={me.x} y={22} textAnchor="middle" fontSize="11" fontWeight="800">LEVEL 0</text>
              <text x={330} y={22} textAnchor="middle" fontSize="11" fontWeight="800">LEVEL 1 (MK lulus)</text>
              <text x={660} y={22} textAnchor="middle" fontSize="11" fontWeight="800">LEVEL 2 (kandidat)</text>
            </svg>
          )}
        </div>
      </div>

      <div className="tbl-wrap">
        <table className="tbl">
          <thead><tr><th>#</th><th>Kandidat MK pilihan</th><th>Jalur</th><th>MK bersama</th><th>Skor</th><th>Status</th></tr></thead>
          <tbody>
            {rec.rows.map((r, i) => (
              <tr key={r.mk} className={i === 0 ? 'hl' : ''}>
                <td>{i + 1}</td>
                <td><b>{BY_CODE[r.mk].name}</b><div className="tiny muted">{r.mk} · sem {BY_CODE[r.mk].sem}</div></td>
                <td className="small">{BY_CODE[r.mk].track}</td>
                <td className="small">{r.bersama.map((m) => BY_CODE[m].name).join(', ')}</td>
                <td><b>{r.skor}</b></td>
                <td>{status(r.mk)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rec.rows[0] && <p className="note">Rekomendasi utama: <b>{BY_CODE[rec.rows[0].mk].name}</b> ({rec.rows[0].skor} MK bersama). {rec.level3.length > 0 && <>Berjarak 3 sisi sehingga belum direkomendasikan: {rec.level3.map((m) => BY_CODE[m].name).join(', ')}.</>}</p>}
    </div>
  )
}
