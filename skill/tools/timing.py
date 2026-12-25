#!/usr/bin/env python3
"""timing.py voice.wav [--lang id] [--model small] [--out words.json]: word times from Whisper. No estimates: it fails if Whisper fails."""
import argparse, json, sys
from faster_whisper import WhisperModel
a = argparse.ArgumentParser(); a.add_argument("voice"); a.add_argument("--lang", default="id"); a.add_argument("--model", default="small"); a.add_argument("--out", default="words.json"); o = a.parse_args()
segs, _ = WhisperModel(o.model, device="cpu", compute_type="int8").transcribe(o.voice, language=o.lang, word_timestamps=True)
words = []
for s in segs:
    for w in s.words or []:
        t = w.word.strip()
        if not t: continue
        if t.startswith("-") and words: words[-1]["w"] += t; words[-1]["e"] = round(w.end, 2)   # "lama" + "-lama"
        else: words.append({"w": t, "s": round(w.start, 2), "e": round(w.end, 2)})
if not words: sys.exit("ERROR: Whisper returned no words; nothing written")
json.dump(words, open(o.out, "w"), ensure_ascii=False, indent=1)
print(len(words), "words ->", o.out, "| last ends at", words[-1]["e"], "s")
