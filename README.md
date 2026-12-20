# KRSin: Perencana KRS S1 Sains Data ITS berbasis Teori Graf

Tugas Aplikasi Teori Graf, Matematika Diskrit. Web app untuk menyusun KRS mahasiswa Sains Data ITS tanpa bentrok, memakai algoritma dari materi kuliah.

## Fitur dan algoritma

| Tab | Algoritma | Kegunaan |
|---|---|---|
| Pilih MK | Greedy | Susun KRS otomatis: ambil MK prioritas tertinggi yang masih muat di sisa SKS dan tidak bentrok (analogi penukaran koin) |
| Jadwalku | Graf konflik | Simpul = kelas dipilih, sisi = jadwal tumpang tindih. KRS valid jika graf tidak punya sisi, plus saran pindah kelas |
| Prasyarat | BFS | BFS mundur untuk rantai prasyarat per level, BFS maju untuk MK yang terbuka, jalur terpendek dengan antrean berisi jalur |
| Rute Kelas | Dijkstra (+ BFS) | Jarak jalan kaki antar gedung di sela kuliah, tabel iterasi Dijkstra, perbandingan BFS vs Dijkstra |
| Rekomendasi | BFS level 2 | Rekomendasi MK pilihan ala "teman dari teman", skor = jumlah MK bersama |
| Penjadwalan Prodi | Pewarnaan graf Welsh–Powell | Graf konflik MK dari data mahasiswa, diwarnai menjadi slot waktu, bukti χ(G) lewat klik terbesar, cek lemma jabat tangan |

Kode algoritma ada di `src/lib/graph.js` (BFS, Dijkstra, Welsh–Powell, rekomendasi) dan `src/lib/krs.js` (greedy KRS, graf konflik mahasiswa).

## Data

- **Asli** (Kurikulum 2023-2028 S1 Sains Data ITS dan daftar MK bersama SKPB): kode MK, nama, SKS, letak semester, MK pilihan per jalur.
- **Simulasi**: prasyarat, jadwal kelas dan ruang, data rencana ambil mahasiswa, peta dan jarak antar gedung, batas SKS per IPS, tanggal batas KRS.

## Menjalankan lokal

```bash
npm install
npm run dev
```

## Deploy ke Vercel

1. Push folder ini ke repo GitHub baru.
2. Di vercel.com pilih **Add New → Project**, import repo tersebut.
3. Framework preset otomatis terdeteksi **Vite** (build `npm run build`, output `dist`). Klik **Deploy**.

Alternatif tanpa GitHub: `npm i -g vercel` lalu jalankan `vercel` di folder ini.
