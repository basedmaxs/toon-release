#!/usr/bin/env bash
# GH_TOKEN=... GH_REPO=owner/toon-release bash push.sh <project_dir> proj-<name>
set -euo pipefail
K="$(cd "$(dirname "$0")/.." && pwd)"; P="$(cd "$1" && pwd)"; B="$2"; [[ "$B" == proj-* ]] || { echo "branch must start with proj-"; exit 2; }
T="$(mktemp -d)"; cp -r "$P"/{web,project.json,render.mjs,check.py,mix_final.wav} "$T/"; mkdir -p "$T/.github/workflows"; cp "$K/ci/render.yml" "$T/.github/workflows/"
export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=http.https://github.com/.extraheader GIT_CONFIG_VALUE_0="Authorization: Basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)"
cd "$T" && git init -q -b "$B" && git add -A && git -c user.name=toonmatch -c user.email=toonmatch@users.noreply.github.com commit -qm "$B" && git push -qf "https://github.com/$GH_REPO" "$B"
echo "pushed $B"
