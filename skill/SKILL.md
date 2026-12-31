---
name: toonmatch
description: Make a 9:16, 60 fps cel-shaded explainer short from a voice recording (toon 3D with ink outlines, a camera that never stops and whips to close-ups, volumetric people, animals, a giant hand, vehicles, water, cut-open island worlds, overlay graphics, 3D word labels, two-word captions, original music, earshot sound effects). Use when the person asks for the toon style or toonmatch.
---
# toonmatch v0.6.1
Read `docs/story.md` (how to write a story), `docs/engine.md` (every module) and `docs/style.md` (what the references do). `stories/mulai` is the template to copy. `stories/katalog` and `stories/katalog-alam` show every feature, `stories/drum-full` is a full 104 s narrated story.

## Steps
1. Put the script and voice together: word times from Whisper (the `support` workflow, or `tools/timing.py`, which needs faster-whisper). Never invent them and never edit the voice.
2. Copy `stories/mulai` to `stories/<name>` and write `words.json`, `project.json`, `story.js`, `cues.json`, `score.json`.
3. `bash tools/setup.sh /tmp/p <name>`, copy the voice to `/tmp/p/voice.wav`, then in `/tmp/p`:
   - `python3 check.py`
   - `node motioncheck.mjs` must report 0 object jumps and 0 camera jumps; read its lines about heads and words
   - `node render.mjs stills 40,300,...` and LOOK at every shot, every whip and every label
4. `bash mix.sh`, then `python3 audiocheck.py` (words with little headroom, clipping, silence).
5. Full render: `tools/push.sh` to a `proj-<name>` branch and the `render` workflow (`docs/render.md`). Check the published video.

## Rules
- The story never edits the engine. Something many stories need goes into `engine/`.
- Passing the checks is not the same as looking good. Say what was not watched or heard.
- Copy techniques from reference videos, never their characters, marks or words.
