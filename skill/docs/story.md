# Membuat cerita baru
Salin `stories/mulai` (template terkecil yang jalan) menjadi `stories/<nama>`.

| File | Isi |
|---|---|
| `words.json` | `[{"w","s","e"}]` dalam detik, dari Whisper. Jangan dikarang. |
| `project.json` | `{"fps": 60, "frames": durasi suara x 60, "title": "..."}` |
| `story.js` | dunia, kamera, akting, grafis |
| `cues.json` | `[{"t", "sfx", "level"}]`; bunyi dari earshot; nama pendek: `python3 audio/sfx.py --list`, cari lainnya: `earshot sounds --search "..."` |
| `score.json` | bagian musik `{"t0","t1","mood","name"}`; daftar suasana: `python3 audio/music.py --moods` |

## story.js
```js
export const settings = {
  yard: false, sky: '#9ed3f2',        // false = dunia sendiri; {seed, birdLeaves} = halaman siap pakai
  camera: { keys: [[t, [posX,posY,posZ, lihatX,lihatY,lihatZ, miringDeg], {whip:true} atau {cut:true}]],
            shake: [[t, kuat]], follow: [{t0, t1, at: () => [x,y,z]}] },
  hud: [{ type, t0, t1, at: [x,y,z] atau xy: [0..1, 0..1] }],
  pip: [{ t0, t1, pos, look, fov, xy, title }],
  grades: [{ t0, t1, color, alpha }],
};
export function create(scene, fps, frames) { /* bangun sekali */ return (frame) => { /* gerakkan */ }; }
```

## Cara menulis yang terbukti bekerja
- Satu aksi atau benda untuk tiap frasa. Waktunya dicocokkan ke `words.json`.
- Bidikan tegak sempit: lebar yang terlihat kira-kira 0,41 x jarak kamera. Pada jarak 5 hanya sekitar 2 m.
- Kunci `whip` butuh kunci biasa sekitar 0,5 s sebelumnya.
- Posisi yang bergerak disimpan di satu objek (`S`), lalu dipakai `follow` atau `at`.
- Tulis kunci kamera sebagai bidikan dasar. Gerak per frasa dan penjagaan kepala ditambahkan engine.
- Caption ada di sekitar 72 persen tinggi layar; jangan taruh wajah atau benda utama di situ.
- Jangan menaruh komentar `//` di tengah baris panjang: sisa barisnya ikut mati.
