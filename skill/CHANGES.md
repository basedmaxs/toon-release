# v0.7 (2026-12-30)
- Sound effects now come from earshot (Leonxlnx/earshot v1.0.0, MIT, pinned): short names in audio/sfxnames.py or any of its ids. setup.sh installs it; story_sfx.py is gone (sfxlib.py stays for the music heartbeat).
- Cues remapped to fitting sounds: grinder, spray, drill, hammer, meow, bark, roar, splash, engine.

# v0.6.1 (2026-12-29)
- Phrase beats also pan sideways and keep sliding; slower 0.42 s travel. The measured v0.6 render barely panned more than v0.5.
- `userData.keep`: main objects stay whole in wide shots. motioncheck's speed estimate now matches how camstats measures.
- Docs: blueprint, module list and readme describe the automatic camera.

# v0.6 (2026-12-28)
- Head-safe framing (frame.js): before drawing, every frame is checked; the camera tilts or pulls back, smoothly, so heads and 3D words are not cut by the frame edge.
- Phrase beats (camera.js): every phrase of the narration gets a fresh angle (orbit, push or pull, roll). `camera.beats: false` or `camera.energy` tune it.
- motioncheck reports an estimate of picture speed and the first person's head separately.

# v0.5.1 (2026-12-28)
- Documentation rewritten to match the engine (SKILL.md, story.md, engine.md, blueprint, readme).
- New template story `stories/mulai`.
- drum10: the thrown steak no longer snaps (the fix from drum-full); CI now motion-checks every story and renders only frames that exist.

# v0.5 (2026-12-27)
- New: animals.js (cat, dog, tiger with an integrated walk/trot gait), hand.js (giant hand that pinches), vehicle.js, water.js; stories/katalog-alam.
- Camera can `follow` a moving subject.
- New checks: motioncheck.mjs (every frame: teleports, camera jumps, heads and words out of frame) and audiocheck.py (headroom, clipping, silence).
- drum-full: 16 whips; fixed pops of the steak, drill, smoke and the three friends.
- animals: nose sits on the muzzle, rounded knees.
- Mixer: music ducks 6 dB (was 3), effects 3 dB, music 3 dB lower under narration.

# v0.4 (2026-12-27)
From a study of 14 more reference videos (docs/style.md).
- Camera: fast eased travel (`whip`) and hard `cut` keys.
- New: hud.js, pip.js, look.js (paper grain, grades), actions.js (reusable actors), diorama.js, xray.js, weather.js; long hair and scale for people.
- Captions higher (72 %) with a thinner outline.
- drum-full: whip punches, overlay graphics, two inset cards, x-ray, dusk tint.
- stories/katalog shows every feature; CI now checks every story.
- mix.py works without narration (it divided by zero); render.mjs rejects frames past the end.
- check.py really checks syntax now (`node --check` passes module files silently); render.mjs prints whip and cut counts.
- Fixed: the drum-full whips were built after the camera list was taken and never played.

# v0.3 (2026-12-25)
- `stories/drum-full`: the first full story (103.8 s, 11 chapters).
- Engine: `makeMan(scene, look)` for other people, `smoke()` effect.
- `render.mjs` stops at once on a page error instead of waiting for its timeout.

# v0.2 (2026-12-25)
- Engine split from the story (`engine/`, `stories/drum10/`); same pixels as v0.1.
- `check.py`, `timing.py` (joins split reduplications), `qa.py`, `run.sh`, `package.sh`.
- render caches Playwright (one runner once spent 15 minutes installing it).
- Workflows: render (with check and QA), support (Whisper), check (every change to main).

# v0.1 (2026-12-25)
- First version: cel kit, volumetric man and cat, the 10 s drum example, parallel render workflow.
