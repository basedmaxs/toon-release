#!/usr/bin/env python3
"""check.py [--audio]: run in a project folder. Stops BEFORE a render on problems that would otherwise fail silently."""
import json, os, re, sys, wave
bad = []
def load(p):
    try: return json.load(open(p, encoding="utf-8"))
    except Exception as e: bad.append(f"{p}: {e}"); return None
pj = load("project.json") or {}; fps, frames = pj.get("fps"), pj.get("frames")
if not (isinstance(fps, int) and isinstance(frames, int) and fps > 0 and frames > 0): bad.append("project.json needs integer fps and frames")
dur = frames / fps if not bad else 0
words = load("web/words.json") or []
if not words: bad.append("web/words.json is empty: no captions")
prev = -1.0
for w in words:
    if not ({"w", "s", "e"} <= set(w)): bad.append(f"word without w/s/e: {w}"); break
    if w["s"] < prev - 0.001 or w["e"] < w["s"]: bad.append(f"word times out of order at {w['w']!r} ({w['s']})")
    if w["w"].startswith("-"): bad.append(f"split reduplication at {w['s']} s: {w['w']!r} (join it to the word before)")
    prev = w["s"]
if dur and words and words[-1]["s"] > dur: bad.append(f"words go past the video end ({words[-1]['s']} s > {dur:.2f} s)")
for f in ("web/story.js", "web/boot.js", "web/font.ttf"):
    if not os.path.exists(f): bad.append(f"missing {f}")
import glob, shutil, subprocess, tempfile
if shutil.which("node"):   # `node --check x.js` silently passes module files: check a .mjs copy instead
    with tempfile.TemporaryDirectory() as tmp:
        for js in glob.glob("web/*.js"):
            if os.path.basename(js).startswith("three"): continue
            m = os.path.join(tmp, os.path.basename(js) + ".mjs"); shutil.copy(js, m)
            r = subprocess.run(["node", "--check", m], capture_output=True, text=True)
            if r.returncode: bad.append(f"syntax error in {js}: " + " ".join(r.stderr.split("\n")[1:5]).strip()[:200])
if os.path.exists("web/story.js"):
    src = open("web/story.js", encoding="utf-8").read()
    for need in ("export const settings", "export function create"):
        if need not in src: bad.append(f"story.js lacks `{need}`")
if os.path.exists("audio/cues.json"):
    cues = load("audio/cues.json") or []
    sys.path.insert(0, "audio")
    try:
        import sfxlib
        try: import story_sfx  # noqa: F401
        except Exception: pass
        for c in cues:
            if c.get("sfx") not in sfxlib.REG: bad.append(f"cue at {c.get('t')} s: unknown sound {c.get('sfx')!r}")
    except ImportError as e: print("note: sound names not checked (", e, ")")
    for c in cues:
        if dur and not 0 <= c.get("t", -1) <= dur: bad.append(f"cue outside the video: {c}")
if "--audio" in sys.argv:
    if not os.path.exists("mix_final.wav"): bad.append("mix_final.wav missing: run bash mix.sh")
    else:
        with wave.open("mix_final.wav") as w: got = w.getnframes() / w.getframerate()
        if abs(got - dur) > 0.15: bad.append(f"mix_final.wav is {got:.2f} s, the video is {dur:.2f} s: the mix is stale")
for b in bad: print("ERROR:", b)
print("check:", "FAILED" if bad else "OK", f"({len(words)} words, {dur:.2f} s)")
sys.exit(1 if bad else 0)
