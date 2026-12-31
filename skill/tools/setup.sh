#!/usr/bin/env bash
# bash setup.sh <project_dir> [story=drum10]
set -euo pipefail
K="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"; ST="$K/stories/${2:-drum10}"
[ -d "$ST" ] || { echo "no such story: ${2:-drum10} (have: $(ls "$K/stories" | tr '\n' ' '))"; exit 2; }
mkdir -p "$P"/{web,audio,work,src}
cp "$K"/engine/*.js "$K"/vendor/three*.js "$K/web/index.html" "$K/assets/font.ttf" "$ST"/{story.js,words.json,project.json} "$P/web/"
cp "$K"/audio/*.py "$ST"/{cues,score}.json "$P/audio/"; cp "$ST/words.json" "$P/work/"; cp "$ST/project.json" "$K"/tools/{render.mjs,mix.sh,check.py,motioncheck.mjs,audiocheck.py} "$P/"
python3 -c "import earshot" 2>/dev/null || python3 -m pip install --quiet --break-system-packages "earshot @ $(cd "$K/audio" && python3 -c 'import sfxnames; print(sfxnames.EARSHOT_PIN)')"   # sound effects
[ -e "$P/node_modules" ] || (cd "$P" && npm i --no-audit --no-fund --loglevel=error playwright@1.63.0 >/dev/null)
echo "ready: $P   -> put voice.wav there, then: bash mix.sh && node render.mjs stills 40,300"
