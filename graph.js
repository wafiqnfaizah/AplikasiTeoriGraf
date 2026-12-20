// Algoritma graf yang dipakai app, mengikuti materi "Aplikasi Teori Graf":
// BFS (jalur sisi paling sedikit), Dijkstra (bobot positif, greedy),
// pewarnaan greedy Welsh-Powell, dan rekomendasi level-2 BFS.

// ---------- utilitas graf tak berarah ----------
export function makeGraph(nodes) {
  const adj = {}
  nodes.forEach((n) => (adj[n] = new Set()))
  return adj
}
export function addEdge(adj, a, b) {
  if (a === b) return
  adj[a] ??= new Set()
  adj[b] ??= new Set()
  adj[a].add(b)
  adj[b].add(a)
}
export function edgeList(adj) {
  const seen = new Set()
  const out = []
  for (const a of Object.keys(adj)) {
    for (const b of adj[a]) {
      const k = a < b ? a + '|' + b : b + '|' + a
      if (!seen.has(k)) {
        seen.add(k)
        out.push([a, b])
      }
    }
  }
  return out
}

// ---------- BFS jalur terpendek (antrean berisi JALUR, seperti slide 9) ----------
// graf: { simpul: [tetangga...] } (boleh berarah)
export function bfsPath(graf, asal, tujuan) {
  const antrean = [[asal]]
  const dikunjungi = new Set([asal])
  const log = []
  while (antrean.length) {
    const jalur = antrean.shift()
    const simpul = jalur[jalur.length - 1]
    log.push({ ambil: simpul, antrean: antrean.map((j) => j[j.length - 1]) })
    if (simpul === tujuan) return { jalur, log }
    for (const t of graf[simpul] || []) {
      if (!dikunjungi.has(t)) {
        dikunjungi.add(t)
        antrean.push([...jalur, t])
      }
    }
  }
  return { jalur: null, log }
}

// BFS level demi level dari satu simpul. Mengembalikan { level: {simpul: n}, parent, levels: [[...]] }
export function bfsLevels(graf, asal, maxLevel = Infinity) {
  const level = { [asal]: 0 }
  const parent = { [asal]: null }
  const antrean = [asal]
  while (antrean.length) {
    const u = antrean.shift()
    if (level[u] >= maxLevel) continue
    for (const v of graf[u] || []) {
      if (!(v in level)) {
        level[v] = level[u] + 1
        parent[v] = u
        antrean.push(v)
      }
    }
  }
  const levels = []
  for (const [n, l] of Object.entries(level)) (levels[l] ??= []).push(n)
  return { level, parent, levels }
}

// ---------- Dijkstra dengan tabel iterasi (seperti slide 17) ----------
// wgraf: { u: [[v, w], ...] }
export function dijkstra(wgraf, asal) {
  const nodes = Object.keys(wgraf)
  const dist = Object.fromEntries(nodes.map((n) => [n, Infinity]))
  const prev = Object.fromEntries(nodes.map((n) => [n, null]))
  const final = new Set()
  dist[asal] = 0
  const tabel = []
  while (final.size < nodes.length) {
    // pilihan greedy: simpul belum final dengan jarak sementara terkecil
    let u = null
    for (const n of nodes) if (!final.has(n) && (u === null || dist[n] < dist[u])) u = n
    if (u === null || dist[u] === Infinity) break
    final.add(u)
    for (const [v, w] of wgraf[u]) {
      if (!final.has(v) && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w
        prev[v] = u
      }
    }
    tabel.push({ final: u, snapshot: { ...dist }, finalSet: new Set(final) })
  }
  return { dist, prev, tabel }
}
export function pathFromPrev(prev, tujuan) {
  const p = []
  for (let n = tujuan; n != null; n = prev[n]) p.unshift(n)
  return p
}

// ---------- Pewarnaan greedy Welsh-Powell (slide 29-30) ----------
// order: urutan asli data (untuk memecah derajat yang sama)
export function welshPowell(adj, order) {
  const urut = [...order].sort((a, b) => adj[b].size - adj[a].size || order.indexOf(a) - order.indexOf(b))
  const warna = {}
  const langkah = []
  for (const mk of urut) {
    const warnaTetangga = new Set()
    const detail = []
    for (const t of adj[mk]) if (t in warna) { warnaTetangga.add(warna[t]); detail.push([t, warna[t]]) }
    let slot = 0
    while (warnaTetangga.has(slot)) slot++
    warna[mk] = slot
    langkah.push({ mk, derajat: adj[mk].size, tetangga: detail, slot })
  }
  const k = Math.max(-1, ...Object.values(warna)) + 1
  return { warna, langkah, k }
}

// Validasi pewarnaan: tidak ada sisi yang menghubungkan dua warna sama
export function isProperColoring(adj, warna) {
  return edgeList(adj).every(([a, b]) => warna[a] !== warna[b])
}

// ---------- Rekomendasi level-2 BFS (slide 4) ----------
// adj: graf tak berarah antar-MK; taken: Set MK yang sudah diambil; filter: kandidat yang boleh direkomendasikan
export function recommendLevel2(adj, taken, filter = () => true) {
  const ME = '__KAMU__'
  const g = { [ME]: [...taken] }
  for (const [k, v] of Object.entries(adj)) g[k] = [...v]
  const { level } = bfsLevels(g, ME, 3)
  const rows = []
  const level3 = []
  for (const [mk, l] of Object.entries(level)) {
    if (mk === ME || taken.has(mk) || !filter(mk)) continue
    if (l === 2) {
      const bersama = [...adj[mk]].filter((t) => taken.has(t))
      rows.push({ mk, bersama, skor: bersama.length })
    } else if (l === 3) level3.push(mk)
  }
  rows.sort((a, b) => b.skor - a.skor || a.mk.localeCompare(b.mk))
  return { rows, level3 }
}
