#!/usr/bin/env python3
"""audiocheck.py (in a project folder, after mix.sh): measures what a listener would complain about, and draws audio.png."""
import json, os, subprocess, sys, wave
import numpy as np
def load(p):
    with wave.open(p) as w:
        n, ch, width, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate(); raw = w.readframes(n)
    if width == 2: x = np.frombuffer(raw, "<i2").astype(float)/32768
    elif width == 3:
        b = np.frombuffer(raw, np.uint8).reshape(-1, 3).astype(np.int32); x = (((b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16)) << 8) >> 8)/8388608.0
    else: x = np.frombuffer(raw, "<f4" if width == 4 else "<i2").astype(float)
    return x.reshape(-1, ch).mean(1), sr
rms = lambda x: 20*np.log10(np.sqrt(np.mean(x**2)) + 1e-9)
mix, sr = load("mix_final.wav"); dur = len(mix)/sr
print(f"duration {dur:.2f} s | sample peak {20*np.log10(np.abs(mix).max()+1e-9):.1f} dBFS | clipped samples {(np.abs(mix) > 0.999).sum()}")
step = sr//2; quiet = [i*0.5 for i in range(len(mix)//step) if rms(mix[i*step:(i+1)*step]) < -45]
print(f"near-silent half seconds: {len(quiet)}", quiet[:12])
if os.path.exists("audio/stem_voice.wav"):
    v = load("audio/stem_voice.wav")[0]; bed = load("audio/stem_music.wav")[0]; fx = load("audio/stem_sfx.wav")[0]; words = json.load(open("work/words.json"))
    mask = []; 
    for w in words:
        a, b = int(w["s"]*sr), int(w["e"]*sr)
        if b - a > 400 and rms(v[a:b]) > -45: mask.append((w["s"], w["w"], rms(v[a:b]) - rms(bed[a:b] + fx[a:b])))
    if mask:
        d = np.array([m[2] for m in mask]); low = [f"{s:.1f}s {t}" for s, t, x in mask if x < 8]
        print(f"voice over music+sfx per word: median {np.median(d):.1f} dB, lowest 5% {np.percentile(d, 5):.1f} dB")
        print(f"words with less than 8 dB of headroom: {len(low)}", low[:20])
    else: print("no narration")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", "mix_final.wav", "-lavfi", "showwavespic=s=1600x300:colors=0x2f7fbf,pad=1600:310:0:0:white", "-frames:v", "1", "-y", "audio.png"])
