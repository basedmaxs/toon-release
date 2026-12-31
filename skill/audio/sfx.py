# SFX stem, rendered with earshot (https://github.com/Leonxlnx/earshot, MIT): sounds made in code, no recordings to license.
# Per story you write audio/cues.json only, a list of:
#   {"t": 2.40, "sfx": "slam", "level": -8, "pan": 0.0}
#   {"t": 0.00, "sfx": "rain", "kind": "bed", "level": -29, "dur": 12.0}
# Cue keys: t (s) | sfx (a short name in sfxnames.py, or an earshot id like "cat/meow") | dur | seed | level (LU vs the voice)
#           pan, pan_to | kind event|bed | anchor start|peak|end | dist 0..1 | reverb 0..1 | lp, hp (Hz) | pitch | reverse | fade_in, fade_out | note
#   python3 audio/sfx.py --list                  the short names
#   python3 audio/sfx.py --render meow           writes meow.wav
import difflib
import functools
import tempfile
import json
import os
import re
import sys
import zlib
import numpy as np
from dsp import SR, ns, dbg, hp, lp, fades, pan, st, place, momentary_max, integrated, make_ir, convolve_st, write_wav
import parallel as P
import timeline as T
import sfxnames

HERE = os.path.dirname(os.path.abspath(__file__))
N = ns(T.DUR)
SFX_DB = -6.0            # events sit 6 dB under their naive level (standard mix rule)
PEAK_UNDER_VOICE_DB = 1.5  # an event's sample peak never exceeds the voice's sample peak minus this (short clicks would otherwise need huge gain)
CODE = lambda: P.source_hash("sfx.py", "sfxnames.py", "dsp.py")


def synth(sound, seed, dur=None):
    """one earshot sound as (2, n) float at SR"""
    from earshot.make import make
    import soundfile as sf
    with tempfile.TemporaryDirectory() as tmp:
        out = os.path.join(tmp, "s.wav")
        make(sound=sound, out=out, seed=int(seed) % 100000, **({"dur": float(dur)} if dur else {}))
        x, sr = sf.read(out, always_2d=True)
    x = x.T
    if x.shape[0] == 1:
        x = np.repeat(x, 2, axis=0)
    if sr != SR:
        n = int(round(x.shape[1] * SR / sr))
        x = np.stack([np.interp(np.arange(n) * sr / SR, np.arange(x.shape[1]), ch) for ch in x])
    return x


class Cue:
    def __init__(self, d, i):
        self.i = i
        self.t = float(d["t"])
        self.kind = d.get("kind", "event")
        self.name = d["sfx"]
        self.params = d.get("params", {})
        self.dur = d.get("dur")
        self.seed = int(d["seed"]) if "seed" in d else zlib.crc32(f"{self.name}|{json.dumps(self.params, sort_keys=True)}|{self.t}".encode()) & 0x7FFFFFFF
        self.p = float(d.get("pan", 0.0))
        self.p_to = d.get("pan_to")
        self.anchor = d.get("anchor", "start")
        self.naive = float(d.get("level", -28 if self.kind == "bed" else -10))
        self.applied = self.naive + (SFX_DB if self.kind == "event" else 0.0)
        self.fx = {k: d[k] for k in ("dist", "reverb", "lp", "hp", "pitch", "reverse", "fade_in", "fade_out") if k in d}
        self.note = d.get("note", "")
        try:
            self.sound, default = sfxnames.resolve(self.name)
        except KeyError:
            close = difflib.get_close_matches(self.name, list(sfxnames.ALIASES) + sorted(sfxnames.ids()), 3)
            raise SystemExit(f"cue {i} (t={self.t}): no sound '{self.name}'." + (f" Did you mean: {', '.join(close)}?" if close else "") + " List: python3 audio/sfx.py --list")
        if self.dur is None and self.kind == "event":
            self.dur = default
        self.desc = self.sound
        self.measured = None
        self.key = P.key_of("sfx", CODE(), self.sound, self.params, self.dur, self.seed, self.kind, self.p, self.p_to, self.fx)


@functools.lru_cache(maxsize=4)
def _ir(rt):
    return make_ir(rt, 11, pre=0.01, hf=1.6)


def _process(c):
    """recipe -> processed stereo sound (unit level) and its measured loudness"""
    x = np.nan_to_num(np.asarray(synth(c.sound, c.seed, c.dur), float))
    fx = c.fx
    if fx.get("pitch"):
        ratio = 2 ** (float(fx["pitch"]) / 12)
        m = x.shape[-1]
        idx = np.arange(0, m - 1, ratio)
        x = np.stack([np.interp(idx, np.arange(m), ch) for ch in np.atleast_2d(x)]) if x.ndim == 2 else np.interp(idx, np.arange(m), x)
    if fx.get("reverse"):
        x = x[..., ::-1]
    stereo = x.ndim == 2
    dist = float(fx.get("dist", 0.0))
    lpf = fx.get("lp") or (18000 * (1 - dist) ** 1.5 + 1500 if dist else None)
    if lpf:
        x = lp(x, float(lpf))
    if fx.get("hp"):
        x = hp(x, float(fx["hp"]))
    x = hp(x, 20, 2)
    rv = max(float(fx.get("reverb", 0.0)), dist * 0.5)
    if c.kind == "bed":
        n = ns(float(c.dur or T.DUR - c.t))
        reps = n // x.shape[-1] + 1
        x = np.tile(x, (1, reps)) if stereo else np.tile(x, reps)
        x = x[..., :n]
        x = fades(x, float(fx.get("fade_in", 0.4)), float(fx.get("fade_out", 0.5)))
        rms = np.sqrt(np.mean(x ** 2)) + 1e-12      # beds: no spike more than ~14 dB over the body (crackle, drops)
        x = np.tanh(x / (5 * rms)) * 5 * rms
    else:
        if c.dur is not None and x.shape[-1] > ns(float(c.dur)):
            x = x[..., : ns(float(c.dur))]
        x = fades(x, float(fx.get("fade_in", 0.0015)), float(fx.get("fade_out", 0.02 if c.dur is None else 0.15)))
    if rv > 0:
        mono = x.mean(0) if stereo else x
        tail = ns(1.0)
        mono = np.pad(mono, (0, tail))
        wet = convolve_st(mono, _ir(1.1))
        base = np.pad(st(x), ((0, 0), (0, tail)))
        x = base + wet * rv * 1.2 * (np.std(base) / (np.std(wet) + 1e-12))
    else:
        x = st(x)
    if c.p or c.p_to is not None:
        m = x.mean(0)
        a, b = c.p, (c.p if c.p_to is None else float(c.p_to))
        th = (np.clip(np.linspace(a, b, len(m)), -1, 1) + 1) * np.pi / 4
        x = np.stack([m * np.cos(th), m * np.sin(th)]) * np.sqrt(2)
    pad = np.pad(x, ((0, 0), (0, max(0, ns(0.4) - x.shape[1]))))
    cur = (momentary_max if c.kind == "event" else integrated)(pad)
    return x.astype(np.float32), float(cur)


def render_task(c):
    """one unique sound (worker process): from cache or synthesized, then cached"""
    a, cu = P.cache_get(c.key), P.cache_get(c.key + "_cur")
    if a is not None and cu is not None:
        return c.key, a, float(cu[0]), True
    x, cur = _process(c)
    P.cache_put(c.key, x)
    P.cache_put(c.key + "_cur", np.array([cur]))
    return c.key, x, cur, False


def cues(path=None):
    path = path or os.path.join(HERE, "cues.json")
    if not os.path.exists(path):
        raise SystemExit(f"{path} not found: write the story's sound cues (docs/audio.md, scaffold: python3 audio/cuegen.py)")
    with open(path, encoding="utf-8") as f:
        plan = json.load(f)
    return [Cue(d, i) for i, d in enumerate(plan) if "t" in d and "sfx" in d]


def render(v_ref, v_peak=None, on_event=None):
    """(stereo stem, cue list). Renders every distinct sound once, in parallel."""
    C = cues()
    uniq = {}
    for c in C:
        uniq.setdefault(c.key, c)
    res = P.pmap(_task, list(uniq.values()), label="sfx")
    done = {k: (a, cur) for k, a, cur, _hit in res}
    hits = sum(1 for r in res if r[3])
    P.log(f"sfx: {len(C)} cues, {len(uniq)} distinct sounds ({hits} from cache)")
    out = np.zeros((2, N))
    cap = dbg(v_peak - PEAK_UNDER_VOICE_DB) if v_peak is not None else None
    for c in C:
        x, cur = done[c.key]
        x = x.astype(float)
        g0 = g = dbg(v_ref + c.applied - cur) if np.isfinite(cur) else 1.0
        pk = np.abs(x).max() * g
        if cap is not None and c.kind == "event" and pk > cap:
            g *= cap / pk
        c.measured = c.applied + 20 * np.log10(g / g0)
        L = x.shape[1] / SR
        t0 = c.t - (L if c.anchor == "end" else (np.abs(x).max(0).argmax() / SR if c.anchor == "peak" else 0.0))
        place(out, x * g, t0)
        if on_event:
            on_event(c, x * g, t0)
    return hp(out, 25, 2), C


def _task(c):          # module-level so worker processes can import it
    return render_task(c)


def _list():
    for name, (sound, dur) in sorted(sfxnames.ALIASES.items()):
        print(f"{name:<14} {sound:<22} {'' if dur is None else str(dur) + ' s'}")
    print(f"plus any of the {len(sfxnames.ids())} earshot ids")


def _cli():
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help"):
        print(__doc__)
    elif a[0] == "--list":
        _list()
    elif a[0] == "--render":
        name = a[1]
        c = Cue({"t": 0, "sfx": name, "seed": 1}, 0)
        x, _ = _process(c)
        out = name.replace("/", "_") + ".wav"
        write_wav(out, x / (np.abs(x).max() + 1e-9) * 0.7, 16)
        print(f"{out}: {x.shape[1] / SR:.2f} s ({c.sound})")


if __name__ == "__main__":
    _cli()
