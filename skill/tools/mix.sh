#!/usr/bin/env bash
# voice.wav + audio/{cues,score}.json -> mix_final.wav   (needs python3 numpy scipy earshot, ffmpeg)
set -euo pipefail
python3 -c "import json;p=json.load(open('project.json'));open('src/story.ts','w').write('export const FPS = 30;\nexport const TOTAL = %d;\n'%round(p['frames']*30/p['fps']))"
python3 audio/mix.py
