# Blueprint toon-release
## Alur
```
suara ──> support (Whisper) ──> words.json
stories/<nama>/ ──> setup.sh ──> check.py ──> motioncheck.mjs ──> gambar diam (dilihat) ──> mix.sh ──> audiocheck.py
push.sh ──> branch proj-<nama> ──> render: check -> potongan paralel -> QA -> release "videos"
```

## Lapisan
| Lapisan | Isi | Berubah saat |
|---|---|---|
| `skill/engine/` | gaya, tokoh, hewan, benda, kamera, grafis, pemeriksa | gaya atau kemampuan bertambah |
| `skill/stories/<nama>/` | `story.js`, `words.json`, `cues.json`, `score.json`, `project.json` | setiap video |
| `skill/audio/` | musik dan efek sintetis, mixer | jarang |
| `skill/tools/`, `skill/ci/` | setup, pemeriksa, render, timing, push, paket | pipeline diperbaiki |

Aturan utama: **cerita tidak mengubah engine.** Rincian modul: `skill/docs/engine.md`. Kontrak `story.js`: `skill/docs/story.md`.

## Kamera otomatis
Cerita menulis bidikan dasar; engine menambah dua hal sebelum render:
1. **Gerak per frasa** (`camera.js`): sudut, jarak, dan geseran baru dari waktu caption.
2. **Penjaga bingkai** (`frame.js`): semua frame disimulasikan sekali, lalu kamera mendongak atau mundur dengan halus agar kepala, label 3D, dan benda `userData.keep` tidak terpotong. Hasilnya sama di setiap potongan render.

## Pagar pengaman
| Pagar | Menangkap |
|---|---|
| `check.py` | sintaks modul, nama efek salah, mix basi, kata ulang terpecah, file hilang |
| `motioncheck.mjs` | benda melompat, lompatan kamera, kepala di luar layar atau di bawah caption, label terpotong |
| `audiocheck.py` | kata yang tertutup musik, clipping, jeda sunyi |
| workflow `check` | perubahan `main` yang merusak cerita mana pun atau membuat paket `.skill` basi |
| `qa.py` (di render) | jumlah frame salah, rentang hitam; mencatat loudness dan lembar gambar |

Lolos pagar **bukan** berarti videonya bagus. Gambar, gerak, dan suara tetap harus dilihat dan didengar orang.

## Branch dan rilis
- `main`: skill, workflow, dokumen. Tanpa rekaman suara.
- `proj-<nama>`: satu video, termasuk suaranya. Repo publik, jadi terlihat siapa saja.
- Release `videos`: hasil akhir.

## Cerita yang ada
`mulai` (template), `drum10` (10 s), `drum-full` (104 s, bernarasi), `katalog` dan `katalog-alam` (peragaan fitur).

## Peta jalan
1. Cerita bernarasi kedua: ujian bagi aktor siap pakai dan dunia berpulau.
2. Hewan, tangan, kendaraan, dan air dipakai dalam cerita bernarasi, lalu diperhalus.
3. Wajah dan tangan orang lebih halus.
4. Kamera selincah referensi paling aktif (puncak geser sekitar 1000 px/s; v0.6.1 terukur 415) tanpa memotong label.
