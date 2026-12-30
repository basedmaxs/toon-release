# Modul engine
| Modul | Guna | Pakai di `story.js` |
|---|---|---|
| `camera.js` | gerak tak pernah diam, whip, cut, mengikuti subjek | `settings.camera` |
| `hud.js` | grafis layar | `settings.hud`, tipe: `skip rewind check cross value counter card bubble arrow spin spot note` |
| `pip.js` | kartu tampilan dekat dari kamera kedua | `settings.pip` |
| `look.js` | butiran kertas, tint warna | `settings.grain`, `settings.grades` |
| `captions.js` | caption dua kata | otomatis, `settings.captionY` |
| `actions.js` | aktor siap pakai | `makeActor(scene, {fps, seconds, path, acts, look, facing})` |
| `actors.js` | tubuh orang; `look`: warna, `long`, `scale` | lewat `makeActor` atau langsung |
| `acting.js` | pegas untuk ancang-ancang dan gerak susulan | `springTrack(target, frames, fps)` |
| `animals.js` | `cat`, `dog`, `tiger`; aksi `stand sit sniff look` | `makeAnimal(scene, {kind, path, acts})` |
| `hand.js` | tangan raksasa yang mencubit | `makeGiantHand(scene, {path, curl})`, `.pinch()` |
| `vehicle.js` | `pickup`, `car`, `van` | `makeVehicle(scene, {kind, color, path})` |
| `water.js` | kolam beriak, cipratan | `makeWater(scene, {x, z, w, d, splashes})` |
| `weather.js` | hujan, salju | `weather(scene, {kind})(t, jumlah)` |
| `diorama.js` | pulau berpenampang tanah, ruang terbuka | `platform()`, `room()` |
| `yard.js` | halaman belakang siap pakai | `settings.yard` |
| `fx.js` | label 3D, ledakan benturan, asap | `label()`, `impacts()`, `smoke()` |
| `xray.js` | tembus pandang | `xray(group, on, keep)` |
| `frame.js` | penjaga bingkai: kepala, label, dan benda utama tidak terpotong | otomatis; `camera.keepHeads: false` mematikan |
| `probe.js` | pemeriksa setiap frame | dipakai `tools/motioncheck.mjs` |
| `kit.js`, `boot.js` | material kartun, bentuk dasar, penyambung halaman | |

Pose `makeActor`: `rest present shrug cheer headHands flinch point reach lift carry think lookDown work phone`.
Wajah: `smile happy surprise sad angry effort`. `acts: [[t, pose, wajah]]`, `path: [[t, x, z]]`.

## Kamera otomatis
- `camera.keepHeads` (bawaan aktif): kamera mendongak atau mundur dengan halus agar kepala dan label 3D tidak terpotong.
- `camera.beats` (bawaan dari caption): tiap frasa mendapat sudut baru. `false` mematikan, atau beri daftar detik sendiri.
- `camera.energy` (bawaan 1): besar gerak per frasa. 0 = tanpa gerak.
- `object.userData.keep = [[x,y,z], ...]`: titik benda utama yang tidak boleh terpotong pada bidikan lebar.
