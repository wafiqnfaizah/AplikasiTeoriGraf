import React from 'react'

export function Starburst({ size = 80, spikes = 14, color = '#FFD233', stroke = 'none', children, style, rotate = 0, textColor = '#17131f', fontSize = 13 }) {
  const pts = []
  const R = 50, r = 40
  for (let i = 0; i < spikes * 2; i++) {
    const a = (Math.PI * i) / spikes - Math.PI / 2
    const rad = i % 2 === 0 ? R : r
    pts.push(`${50 + rad * Math.cos(a)},${50 + rad * Math.sin(a)}`)
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: `rotate(${rotate}deg)`, ...style }} aria-hidden={!children}>
      <polygon points={pts.join(' ')} fill={color} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
      {children && (
        <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill={textColor} fontWeight="800" fontSize={fontSize} fontFamily="Outfit, sans-serif">
          {children}
        </text>
      )}
    </svg>
  )
}

export function Avatar({ size = 42 }) {
  return (
    <span className="avatar" style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" width={size} height={size}>
        <rect width="40" height="40" fill="#F05A3C" />
        <path d="M8 40c1-9 6-13 12-13s11 4 12 13z" fill="#FFD233" />
        <circle cx="20" cy="17" r="8" fill="#F6C9A8" />
        <path d="M11 17c0-7 4-10 9-10s9 3 9 10c-2-3-5-4-9-4s-7 1-9 4z" fill="#17131f" />
      </svg>
    </span>
  )
}

export function Path({ nodes, render = (n) => n }) {
  if (!nodes || !nodes.length) return <span className="muted">Tidak ada jalur</span>
  return (
    <div className="path">
      {nodes.map((n, i) => (
        <React.Fragment key={n + i}>
          {i > 0 && <span className="arr">→</span>}
          <span className="n">{render(n)}</span>
        </React.Fragment>
      ))}
    </div>
  )
}

export const groupColor = (g) =>
  ({ inti: 'bg-purple', 'skpb-sains': 'bg-green', 'skpb-mku': 'bg-yellow', pilihan: 'bg-red', pengayaan: 'bg-ink' })[g]

export const groupHex = (g) =>
  ({ inti: '#9b6bfa', 'skpb-sains': '#3b8a52', 'skpb-mku': '#ffd233', pilihan: '#f05a3c', pengayaan: '#17131f' })[g]

// palet warna slot (warna graf)
export const SLOT_COLORS = ['#9b6bfa', '#3b8a52', '#f05a3c', '#ffd233', '#3fa7d6', '#ff8fb1', '#17131f', '#a0d468', '#ff9f1c', '#7d5ba6', '#2ec4b6', '#c9a227', '#e76f51', '#577590', '#90be6d']
export const textOn = (hex) => (['#ffd233', '#a0d468', '#ff8fb1', '#90be6d', '#c9a227'].includes(hex) ? '#17131f' : '#fff')
