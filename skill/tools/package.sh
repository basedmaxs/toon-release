#!/usr/bin/env bash
# build skill-releases/toonmatch_v<version>.skill from skill/ (version = first heading of CHANGES.md)
set -euo pipefail
K="$(cd "$(dirname "$0")/.." && pwd)"; R="$K/../skill-releases"; V=$(grep -m1 -oE '^# v[0-9.]+' "$K/CHANGES.md" | cut -c4- | tr . _)
T=$(mktemp -d); mkdir -p "$T/toonmatch" "$R"; cp -r "$K"/. "$T/toonmatch/"; find "$T" -name __pycache__ -prune -exec rm -rf {} +; rm "$T/toonmatch/CHANGES.md"
rm -f "$R"/*.skill; (cd "$T" && zip -qr -X "$R/toonmatch_v$V.skill" toonmatch); echo "$R/toonmatch_v$V.skill"
