#!/usr/bin/env bash
# bash setup.sh <project_dir> [example=drum10]
set -euo pipefail
K="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"; EX="$K/example/${2:-drum10}"
[ -d "$EX" ] || { echo "no such example: ${2:-drum10} (have: $(ls "$K/example" | tr '\n' ' '))"; exit 2; }
mkdir -p "$P"/{web,audio,work,src}
cp "$K"/engine/*.js "$K"/vendor/three*.js "$EX"/{index.html,main.js,words.json} "$P/web/"; cp "$K/assets/font.ttf" "$P/web/"
cp "$K"/audio/*.py "$EX"/{cues,score}.json "$P/audio/"; cp "$EX/words.json" "$P/work/"; cp "$K/tools/render.mjs" "$K/tools/mix.sh" "$P/"
printf '{ "fps": 60, "frames": 612 }\n' > "$P/project.json"
[ -e "$P/node_modules" ] || (cd "$P" && npm i --no-audit --no-fund --loglevel=error playwright@1.63.0 >/dev/null)
echo "ready: $P   -> put voice.wav there, then: bash mix.sh && node render.mjs stills 40,300"
