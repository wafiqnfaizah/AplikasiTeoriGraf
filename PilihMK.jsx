import React, { useMemo, useState } from 'react'
import { BY_CODE, GROUP_LABEL, isSKPB } from '../data/curriculum.js'
import { overlap } from '../data/schedule.js'
import { greedyKRS, priorityOf, PRIORITY_LABEL } from '../lib/krs.js'
import { groupColor, Starburst } from './ui.jsx'

const FILTERS = [
  ['all', 'Semua ditawarkan'],
  ['ok', 'Bisa diambil'],
  ['locked', 'Terkunci'],
  ['skpb', 'MK bersama SKPB'],
  ['pilihan', 'Pilihan'],
]

export default function PilihMK(p) {
  const [filter, setFilter] = useState('ok')
  const [greedy, setGreedy] = useState(null)

  const list = useMemo(() => {
    return p.offered
      .filter((c) => !p.passed.has(c.code))
      .filter((c) => {
        const e = p.elig[c.code]
        if (filter === 'ok') return e.ok
        if (filter === 'locked') return !e.ok
        if (filter === 'skpb') return isSKPB(c)
        if (filter === 'pilihan') return c.group === 'pilihan'
        return true
      })
      .sort((a, b) => Number(p.elig[b.code].ok) - Number(p.elig[a.code].ok) || priorityOf(a, p.krsSem) - priorityOf(b, p.krsSem) || a.sem - b.sem)
  }, [p.offered, p.elig, p.passed, filter, p.krsSem])

  const runGreedy = () => {
    const cand = p.offered.map((c) => c.code).filter((c) => p.elig[c].ok)
    const g = greedyKRS(cand, p.sched.sections, p.limit, p.krsSem, p.sched.adj)
    p.setPicked(Object.fromEntries(g.chosen.map((s) => [s.code, s.id])))
    setGreedy(g)
  }

  return (
    <div>
      <div className="toolbar">
        <div className="sksbox">{p.sksTaken}<small>/ {p.limit} sks</small></div>
        <div className="bar" style={{ width: 160 }}><i style={{ width: `${Math.min(100, (p.sksTaken / p.limit) * 100)}%`, background: p.sksTaken > p.limit ? 'var(--red)' : 'var(--green)' }} /></div>
        {p.sksTaken > p.limit && <span className="badge red">Melebihi batas SKS</span>}
        {p.clashEdges.length > 0 && <button className="badge red" style={{ border: 0 }} onClick={() => p.setTab('jadwal')}>{p.clashEdges.length} bentrok · lihat</button>}
        <div className="spacer" />
        <button className="btn" onClick={runGreedy}><span className="ico">★</span>Susun otomatis (greedy)</button>
        <button className="btn ghost sm" onClick={() => { p.setPicked({}); setGreedy(null) }}>Kosongkan</button>
      </div>

      <div className="row" style={{ marginBottom: 16 }}>
        {FILTERS.map(([id, l]) => <button key={id} className={'chip' + (filter === id ? ' on' : '')} onClick={() => setFilter(id)}>{l}</button>)}
      </div>

      {greedy && <GreedyLog g={greedy} limit={p.limit} krsSem={p.krsSem} onClose={() => setGreedy(null)} />}

      {list.length === 0 && <div className="empty">Tidak ada MK di filter ini.</div>}
      <div className="courses">
        {list.map((c) => {
          const e = p.elig[c.code]
          const cls = groupColor(c.group)
          const chosenId = p.picked[c.code]
          return (
            <div key={c.code} className={`ticket course ${cls} ${e.ok ? '' : 'locked'} ${c.group === 'skpb-mku' ? 'yellowish' : ''}`}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="code">{c.code} · Sem {c.sem}</span>
                <b>{c.sks} sks</b>
              </div>
              <div className="name">{c.name}</div>
              <div className="meta">
                <span className="badge">{GROUP_LABEL[c.group]}</span>
                {c.track && <span className="badge">{c.track}</span>}
                {e.ok && priorityOf(c, p.krsSem) === 1 && <span className="badge yellow">Ulang/tertinggal</span>}
              </div>
              {!e.ok ? (
                <div className="small" style={{ marginTop: 'auto' }}>
                  🔒 {e.reasons.join(' · ')}
                  <div><button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => { p.setFocus(c.code); p.setTab('prasyarat') }}>Lihat rantai prasyarat (BFS)</button></div>
                </div>
              ) : (
                <div className="kelas">
                  {p.sched.sections[c.code].map((s) => {
                    const clash = p.selected.find((x) => x.code !== c.code && overlap(x, s))
                    return (
                      <button key={s.id} className={'kbtn' + (chosenId === s.id ? ' on' : '') + (clash ? ' clash' : '')} onClick={() => p.togglePick(c.code, s.id)} title={clash ? 'Bentrok dengan ' + BY_CODE[clash.code].name : ''}>
                        <span>Kelas {s.kelas} · {s.label}</span>
                        <span>{clash ? '⚠' : s.room.split(' · ').pop()}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function GreedyLog({ g, limit, krsSem, onClose }) {
  return (
    <div className="card white" style={{ marginBottom: 18, position: 'relative' }}>
      <Starburst size={56} color="#ffd233" style={{ position: 'absolute', right: 14, top: -18 }} fontSize={12} rotate={10}>GREEDY</Starburst>
      <h3>Langkah greedy: sisa SKS {limit} → {g.log.at(-1)?.baru ?? limit}</h3>
      <p className="small muted" style={{ marginTop: -2 }}>
        Logika seperti penukaran koin Rp4.300: di setiap langkah ambil MK dengan prioritas tertinggi yang masih muat di sisa SKS dan tidak bentrok.
        Urutan: tertinggal/ulang → paket semester ini → pilihan, lalu derajat graf konflik terbesar (ide Welsh–Powell), lalu SKS terbesar. Keputusan tidak ditinjau ulang.
      </p>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead><tr><th>#</th><th>Mata kuliah</th><th>Prioritas</th><th>Sisa</th><th>Kelas dicoba</th><th>Hasil</th><th>Sisa baru</th></tr></thead>
          <tbody>
            {g.log.map((r, i) => (
              <tr key={r.code} className={r.hasil.startsWith('✓') ? '' : 'hl'}>
                <td>{i + 1}</td>
                <td><b>{BY_CODE[r.code].name}</b> <span className="muted tiny">({BY_CODE[r.code].sks} sks)</span></td>
                <td className="small">{PRIORITY_LABEL[priorityOf(BY_CODE[r.code], krsSem)]}</td>
                <td>{r.sisa}</td><td>{r.dicoba}</td><td>{r.hasil}</td><td>{r.baru}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note" style={{ marginTop: 10 }}>Catatan: greedy cepat dan selalu menghasilkan KRS tanpa bentrok, tetapi belum tentu optimal. Misalnya MK 4 sks yang diambil lebih dulu bisa membuat dua MK 3 sks tidak muat. Kamu tetap bisa mengubah pilihan secara manual.</p>
      <button className="btn ghost sm" onClick={onClose}>Tutup log</button>
    </div>
  )
}
