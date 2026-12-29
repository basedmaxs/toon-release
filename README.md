# toon-release
Skill **toonmatch**: video penjelas 9:16 (60 fps) bergaya kartun 3D dari rekaman suara.

![contoh](images/contoh.jpg)

**Versi 0.6.1.** Satu video penuh 104 detik sudah dibuat; cerita baru cukup folder baru di `skill/stories/`.

[![check](https://github.com/basedmaxs/toon-release/actions/workflows/check.yml/badge.svg)](https://github.com/basedmaxs/toon-release/actions/workflows/check.yml)

## Isi
- Kamera yang tidak pernah diam, whip ke bidikan dekat, dan mengikuti subjek.
- Orang dengan 14 pose, kucing, anjing, harimau, tangan raksasa, kendaraan, air beriak.
- Halaman siap pakai, pulau berpenampang tanah, tembus pandang, hujan, salju, malam.
- Grafis layar, kartu tampilan dekat, label 3D, caption dua kata.
- Musik dan efek suara orisinal, mixer, pemeriksa gerak dan suara.

| Folder | Isi |
|---|---|
| `skill/` | sumber skill: engine, cerita, alat, dokumen |
| `skill-releases/` | paket `.skill` siap pasang |
| `.github/workflows/` | `render`, `support` (Whisper), `check` |

## Mulai
```
bash skill/tools/setup.sh /tmp/p mulai    # lalu taruh voice.wav di /tmp/p
cd /tmp/p && python3 check.py && node motioncheck.mjs && node render.mjs stills 40,200 && bash mix.sh
```
Baca: [membuat cerita](skill/docs/story.md), [modul engine](skill/docs/engine.md), [render](skill/docs/render.md), [QA](skill/docs/qa.md), [gaya](skill/docs/style.md), [blueprint](BLUEPRINT.md), [serah-terima](HANDOFF.md).

Repo publik: branch proyek (termasuk suara) dan video rilis bisa dilihat siapa saja.
