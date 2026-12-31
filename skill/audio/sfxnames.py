# Sound names for cues.json. Short story names -> earshot sound ids (922 sounds; `earshot sounds --search "..."` to find more).
# A cue may also use any earshot id directly, e.g. {"t": 2.4, "sfx": "cat/meow", "level": -12}.
# (id, default seconds or None = the sound's own length)
EARSHOT_PIN = "git+https://github.com/Leonxlnx/earshot@7a7f7c5c70d4a763a1eca4b3666af7c77e313f97"
ALIASES = {
    "whoosh": ("whoosh/airy", None), "swish": ("swish/fast", None), "pop": ("pop/soft", None), "thunk": ("hurt/thud", None), "clang": ("metal/drop", None),
    "clink": ("tick/glass", None), "knock": ("knock/hollow", None), "boing": ("jump/spring", None), "slide_whistle": ("whoosh_fast/whistle", None),
    "splat": ("splash/small", None), "scrape": ("grinder/angle", 0.9), "creak": ("door/creak", 1.0), "debris": ("hammer/drop", None),
    "fire": ("fire/camp", None), "steam_hiss": ("spray_can/spray", 1.0), "chime": ("checkpoint/chime", None), "bonk": ("knock/table", None),
    "sad_trombone": ("error/fall", None), "slam": ("car_door/slam", None), "riser": ("riser/build", None), "sparkle": ("sparkle/magic", None),
    "step": ("step/lawn", None), "sting_hit": ("error/double", None), "crickets": ("night/crickets", None), "cloth": ("cloth/rustle", None),
    # things the reference videos show on screen
    "grinder": ("grinder/angle", 1.2), "drill": ("drill/electric", 1.0), "saw": ("saw/wood", 1.2), "hammer": ("hammer/nail", None), "spray": ("spray_can/spray", 1.0),
    "meow": ("cat/meow", None), "bark": ("dog/bark", None), "roar": ("lion/roar", None), "splash": ("splash/big", None), "plop": ("water/plop", None),
    "engine": ("car_engine/start", None), "car_pass": ("pass/car", None), "rain": ("rain/roof", None), "lock": ("lock/latch", None), "freewheel": ("bicycle/freewheel", None),
}


def ids():
    from earshot.sounds import ids as _ids
    return set(_ids())


def resolve(name):
    """(earshot id, default duration) for a cue name; KeyError if unknown."""
    if name in ALIASES:
        return ALIASES[name]
    if "/" in name and name in ids():
        return name, None
    raise KeyError(name)
