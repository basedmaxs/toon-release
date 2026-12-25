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
