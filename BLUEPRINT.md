# Blueprint toon-release

## Alur
```
voice.wav ──> support (Whisper) ──> web/words.json
story.js + cues.json + score.json ──> check.py ──> stills (dilihat) ──> mix.sh ──> mix_final.wav
push.sh ──> branch proj-<nama> ──> render: plan (check) -> potongan paralel -> publish + QA ──> release "videos"
```

## Lapisan
| Lapisan | Isi | Berubah saat |
|---|---|---|
| `skill/engine/` | kit cel, tokoh, set halaman, efek, kamera, caption, boot | gaya diperbaiki |
| `skill/stories/<nama>/` | `story.js`, `words.json`, `cues.json`, `score.json`, `project.json` | setiap video |
| `skill/audio/` | musik dan efek sintetis, mix | jarang |
| `skill/tools/`, `skill/ci/` | setup, check, render, timing, QA, push, run, package | pipeline diperbaiki |

Aturan utama: **cerita tidak mengubah engine.** Kebutuhan baru yang umum masuk engine, yang khusus tetap di `story.js`.

## Kontrak story.js
- `export const settings = { camera: {keys, shake, amp, mid, lift}, yard: {birdLeaves}, sign, captionY }`
- `export function create(scene, fps, frames)` mengembalikan `update(frame)`.

## Pagar pengaman
| Pagar | Menangkap |
|---|---|
| `check.py` | nama efek suara salah, mix basi, kata ulang terpecah, waktu kata kacau, file hilang |
| workflow `check` | perubahan `main` yang merusak setup/mix/render, paket `.skill` yang basi |
| `qa.py` (di render) | jumlah frame salah, rentang hitam; mencatat loudness dan rentang beku, plus lembar gambar |

Lolos pagar **bukan** berarti videonya bagus: gambar, gerak, dan suara tetap harus dilihat dan didengar orang.

## Branch dan rilis
- `main`: skill, workflow, dokumen. Tanpa rekaman suara.
- `proj-<nama>`: satu video (termasuk suara). Repo publik, jadi isinya terlihat siapa saja.
- Release `videos`: hasil akhir.

## Peta jalan
1. ~~Cerita penuh pertama (`stories/drum-full`).~~ Selesai di v0.3.
2. Aksi tokoh yang bisa dipakai ulang (jalan, lempar, dorong, angkat) dipindah ke engine.
3. Set kedua selain halaman.
4. Wajah dan tangan lebih halus.
