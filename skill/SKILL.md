---
name: toonmatch
description: Make a 9:16 cel-shaded one-take explainer short (toon 3D, one set, a volumetric character, a camera that never stops, 3D word labels, two-word captions) from a voice recording. Use when the person asks for the toon one-take style.
---
# toonmatch v0.5
Read `docs/style.md` and `docs/engine.md` first; `stories/katalog` and `stories/katalog-alam` show every feature. Before a render, `node motioncheck.mjs` must report 0 object jumps and 0 camera jumps; after `mix.sh` run `python3 audiocheck.py`. State: two worked stories (`stories/drum-full`, 104 s; `stories/drum10`, the first 10 s of a drum-grill story). A new story is a new folder in `stories/` (docs/story.md); the engine stays untouched. There are no reusable character actions yet.

1. `bash tools/setup.sh <project>`; copy the voice to `<project>/voice.wav` (never edit it).
2. Word times go to `web/words.json` and `work/words.json` as `[{"w","s","e"}]` seconds, from Whisper. Never invent them.
3. Write `stories/<name>/` following `docs/story.md`; run `python3 check.py` before every render.
4. `node render.mjs stills 40,300,560` and LOOK at them before any full render.
5. `bash mix.sh`, then render all frames locally, or push with `tools/push.sh` and run the `render` workflow on that branch (see `docs/render.md`).
6. Check: `tools/camstats.py` against the numbers in `docs/style.md`; watch for captions covering faces or the subject.
