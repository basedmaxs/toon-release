# toon-release

Gaya animasi **toon one-take** 9:16 (60 fps): kartun 3D bergaris tepi, satu set, tokoh bervolume, kamera yang tidak pernah diam, label 3D, dan caption dua kata.

![contoh](images/contoh.jpg)

**Status: v0.1, awal.** Baru ada satu contoh 10 detik. Cerita baru harus menulis `main.js` sendiri.

| Folder | Isi |
|---|---|
| `skill/` | sumber skill `toonmatch`: engine, contoh, alat, catatan gaya |
| `skill-releases/` | paket `.skill` siap pasang |
| `.github/workflows/render.yml` | render paralel untuk branch `proj-*`, hasil ke release `videos` |

Mulai: `bash skill/tools/setup.sh /tmp/p`, taruh `voice.wav`, `bash mix.sh`, `node render.mjs stills 40,300`. Lihat [gaya](skill/docs/style.md) dan [render](skill/docs/render.md).

Repo publik: branch proyek (termasuk suara) dan video rilis bisa dilihat siapa saja.
