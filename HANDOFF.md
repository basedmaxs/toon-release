# Serah-terima (ringkasan percakapan, 2026-12-28; versi 0.5.1)
Tempel file ini di chat baru untuk melanjutkan. Pemilik repo berbahasa Indonesia. Jangan menulis token ke file apa pun; minta token baru.

## Proyek
- `ricksmatch` (repo `render-release`): skill animasi lama, v26.4. Tidak disentuh oleh pekerjaan toon.
- `toonmatch` (repo ini, `toon-release`): gaya kartun 3D yang meniru TEKNIK video referensi pemilik (tokoh, hewan, dan tanda dibuat sendiri).

## Keadaan sekarang
- Video drum 104 detik: `stories/drum-full` (naskah dan suara Indonesia milik pemilik; kata-kata dari Whisper).
- Template: `stories/mulai`. Contoh fitur: `stories/katalog`, `stories/katalog-alam`; contoh kecil `stories/drum10`.
- Video terbit (release `videos`): `drum-pemanggang-toon-v05.mp4` adalah yang terbaru.
- Workflow: `render` (branch `proj-*`, hasil ke release `videos`), `support` (Whisper), `check` (setiap perubahan `main`).

## Permintaan pemilik yang berlaku
- Gaya terpisah dari ricksmatch, repo sendiri; boleh mengubah apa pun agar video naik kelas.
- Studi referensi: `skill/docs/style.md`.

## Alur kerja
`setup.sh` -> `check.py` -> `motioncheck.mjs` -> gambar diam (dilihat) -> `mix.sh` -> `audiocheck.py` -> `push.sh` + workflow `render`.

## Belum selesai
- Belum ada orang atau agen yang menonton penuh sambil mendengarkan; pemilik diminta melakukannya.
- Kamera masih lebih tenang daripada referensi yang paling lincah; bidikan dekat sering memotong kepala tokoh.
- Hewan, tangan, kendaraan, air baru dipakai di katalog, belum di cerita bernarasi.
- Token yang pernah ditempel di chat perlu dicabut pemilik.
