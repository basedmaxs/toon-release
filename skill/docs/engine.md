# Modul engine
| Modul | Guna | Pakai di `story.js` |
|---|---|---|
| `camera.js` | gerak tak pernah diam; `{whip:true}` pindah cepat, `{cut:true}` potong | kunci `[t, pose, opsi]` |
| `hud.js` | grafis layar | `settings.hud = [{type, t0, t1, at atau xy, ...}]`: skip, rewind, check, cross, value, counter, card, bubble, arrow, spin, spot, note |
| `pip.js` | kartu tampilan dekat dari kamera kedua | `settings.pip = [{t0, t1, pos, look, fov, xy, title}]` |
| `look.js` | butiran kertas, tint | `settings.grain`, `settings.grades` |
| `actions.js` | aktor siap pakai (jalan, 15 pose, wajah) | `makeActor(scene, {path, acts, look})` |
| `actors.js` | tubuh; `look.long`, `look.scale`, warna | dipakai `makeActor` atau langsung |
| `diorama.js` | pulau berpenampang tanah, ruang terbuka | `settings.yard = false`, lalu `platform()` / `room()` |
| `xray.js` | tembus pandang | `xray(group, on, keep)` |
| `weather.js` | hujan, salju | `weather(scene, ...)(t, jumlah)` |
| `yard.js`, `fx.js` | halaman siap pakai; label 3D, ledakan, asap | |

Contoh semua fitur: `stories/katalog`.
| `animals.js` | kucing, anjing, harimau; jalan, lari kecil, duduk, mengendus | `makeAnimal(scene, {kind, path, acts})` |
| `hand.js` | tangan raksasa yang mencubit | `makeGiantHand(scene, {path, curl})`, `.pinch()` |
| `vehicle.js` | pickup, mobil, van | `makeVehicle(scene, {kind, path})` |
| `water.js` | kolam beriak dan cipratan | `makeWater(scene, {x, z, splashes})` |

Kamera mengikuti subjek: `settings.camera.follow = [{t0, t1, at: () => [x,y,z], ease, amount}]`.
