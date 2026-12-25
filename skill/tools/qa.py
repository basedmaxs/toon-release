#!/usr/bin/env python3
"""qa.py video.mp4 expected_frames: writes qa/report.txt and qa/sheet.jpg; fails on wrong frame count or black spans."""
import os, re, subprocess as sp, sys
v, n = sys.argv[1], int(sys.argv[2]); os.makedirs("qa", exist_ok=True)
run = lambda *a: sp.run(a, capture_output=True, text=True)
got = int(run("ffprobe", "-v", "error", "-count_frames", "-select_streams", "v", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", v).stdout.strip().strip(","))
det = run("ffmpeg", "-i", v, "-vf", "blackdetect=d=0.1,freezedetect=n=0.001:d=1", "-af", "ebur128", "-f", "null", "-").stderr
loud = re.findall(r"I:\s+(-?[\d.]+) LUFS", det); spans = [l.strip() for l in det.splitlines() if "black_start" in l or "freeze_start" in l]
dur = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v).stdout)
run("ffmpeg", "-v", "error", "-i", v, "-vf", f"fps={24/dur},scale=270:480,tile=6x4", "-frames:v", "1", "-y", "qa/sheet.jpg")
ok = got == n and not any("black_start" in s for s in spans)
rep = [f"frames {got} (expected {n})", f"duration {dur:.2f} s", f"loudness {loud[-1] if loud else '?'} LUFS", *spans, "RESULT " + ("OK" if ok else "FAIL")]
open("qa/report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep)); sys.exit(0 if ok else 1)
