# Membuat cerita baru
1. Salin `stories/drum10` menjadi `stories/<nama>`.
2. `words.json`: dari workflow `support` atau `tools/timing.py`. Jangan pernah dikarang.
3. `project.json`: `fps`, `frames` (= durasi suara x fps), `title`.
4. `story.js`: kamera (`CAM`), getar (`SHAKE`), akting (`K`), lalu properti dan kejadian di `create()`. Waktu dalam detik, dicocokkan ke kata.
5. `cues.json` (nama efek: `python3 audio/sfx.py --list`) dan `score.json`.
6. `bash tools/setup.sh /tmp/p <nama>`, `python3 check.py`, render gambar diam, **lihat**, ulangi.

Catatan: `settings.yard` hanya mengatur burung. Set halaman sama untuk semua cerita sampai ada set kedua.
