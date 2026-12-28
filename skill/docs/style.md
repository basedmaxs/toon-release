# Gaya "toon one-take" (hasil studi video referensi, 102 s, 9:16, 60 fps)

## Gambar
Cel 3D: 3 tingkat bayangan, garis tepi gelap, tekstur seperti lukisan, bayangan daun di rumput. Satu halaman yang sama dari awal sampai akhir, penuh properti, langit terlihat.

## Kamera
Satu take, tanpa potongan, tidak pernah diam. Referensi 0-12 s: geser median 122 px/s (p90 437), zoom median 8,7 %/s (p90 30), roll p90 7,6 deg/s. Dorong atau tarik tiap frasa, getar kecil saat benturan. Ukur hasil dengan `tools/camstats.py`.

## Tokoh
Bervolume, proporsi manusia, baju berkerut, wajah sederhana yang berubah. Tiap aksi: ancang-ancang, pose ditahan, gerak susulan (pegas). Selalu ada kedipan, lirikan, dan pindah tumpuan.

## Narasi
Selalu diperagakan: benda jatuh, dicat, dipotong, dipasang. Hal abstrak dibuat terlihat (tembus pandang, panah udara, angka suhu besar). Analogi melayang dan satu lelucon (hewan mencuri makanan).

## Label dan caption
Label 3D berwarna naik dari balik benda lalu tenggelam. Caption maksimal 2 kata, menumpuk per kata dengan letupan, putih bergaris gelap, sekitar 72-75% tinggi layar.

## Orisinalitas
Tiru teknik, bukan karya: tokoh, hewan, properti, dan tulisan dibuat sendiri. Jangan memakai nama atau tanda pembuat referensi.

## Studi 14 video tambahan (9:16, 1080p60, total sekitar 22 menit)
Diukur dengan `camstats.py` (30 s pertama) dan lembar frame.

| Ukuran | Rentang di referensi |
|---|---|
| Geser kamera median / p90 | 64-183 / 160-1060 px/s |
| Zoom median / p90 | 5-27 / 27-94 %/s |
| Potongan tegas per video | 0-24 |
| Audio | -24 sampai -17 LUFS, LRA 2-4 (kita tetap -14 untuk platform) |

Pola yang berulang:
- **Perpindahan cepat** 0,4-0,8 s antar zona atau ke bidikan dekat (mundur lalu mendekat), di sela dorongan pelan. Kadang potongan tegas di batas kalimat.
- **Dunia berpulau**: lantai dengan penampang tanah, rumah tanpa dua dinding, beberapa ruang dalam satu dunia.
- **Lapisan layar**: badge lompatan waktu, maju/mundur cepat, centang dan silang, angka besar bersatuan, kalender hari, gelembung, kartu sisipan (tampilan dekat), sorotan, panah gaya dan putar.
- **Waktu dan suasana**: tint malam, hujan, salju.
- **Memperlihatkan bagian dalam**: benda jadi tembus pandang, atau dinding dibuang.
- **Skala kontras**: benda atau tokoh sangat besar di samping yang kecil.
- Caption sekitar 69-72% tinggi layar, garis tepi tipis. Tekstur butiran kertas dan bercak halus di seluruh gambar.

Status di kit (v0.5): hewan, tangan raksasa, kendaraan, dan air sudah ada dalam bentuk sederhana (`stories/katalog-alam`), belum dipakai di cerita bernarasi.
