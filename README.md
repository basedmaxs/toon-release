# toon-release

Gaya animasi **toon one-take** 9:16 (60 fps): kartun 3D bergaris tepi, satu set, tokoh bervolume, kamera yang tidak pernah diam, label 3D, dan caption dua kata.

![contoh](images/contoh.jpg)

**Status: v0.4.** Ada contoh 10 detik (`drum10`) dan satu cerita penuh 104 detik (`drum-full`). Cerita baru = folder baru di `skill/stories/`, engine tidak diubah.

[![check](https://github.com/basedmaxs/toon-release/actions/workflows/check.yml/badge.svg)](https://github.com/basedmaxs/toon-release/actions/workflows/check.yml)

| Folder | Isi |
|---|---|
| `skill/engine/` | gaya: kit cel, tokoh, halaman, efek, kamera, caption |
| `skill/stories/` | satu folder per video |
| `skill/tools/`, `skill/ci/` | alat dan sumber workflow |
| `skill-releases/` | paket `.skill` siap pasang |
| `.github/workflows/` | `render`, `support` (Whisper), `check` |

Mulai: `bash skill/tools/setup.sh /tmp/p`, taruh `voice.wav`, `python3 check.py`, `bash mix.sh`, `node render.mjs stills 40,300`.
Baca: [blueprint](BLUEPRINT.md), [gaya](skill/docs/style.md), [modul engine](skill/docs/engine.md), [cerita baru](skill/docs/story.md), [render](skill/docs/render.md), [QA](skill/docs/qa.md).

Repo publik: branch proyek (termasuk suara) dan video rilis bisa dilihat siapa saja.
