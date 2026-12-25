#!/usr/bin/env bash
# GH_TOKEN=... GH_REPO=owner/toon-release bash run.sh <render|support> <proj-branch> [json-inputs]   : dispatch, wait, report
set -euo pipefail
W="${1:?render|support}"; B="${2:?branch}"; IN="${3:-}"; [ -n "$IN" ] || IN='{}'
api(){ curl -sS -K <(printf 'header = "Authorization: Bearer %s"\n' "$GH_TOKEN") "$@"; }
A="https://api.github.com/repos/$GH_REPO"; since=$(date -u +%Y-%m-%dT%H:%M:%SZ)
code=$(api -o /dev/null -w '%{http_code}' -X POST "$A/actions/workflows/$W.yml/dispatches" -d "{\"ref\":\"$B\",\"inputs\":$IN}")
[ "$code" = 204 ] || { echo "dispatch failed: HTTP $code"; exit 1; }
for i in $(seq 1 180); do sleep 10
  r=$(api "$A/actions/workflows/$W.yml/runs?branch=$B&event=workflow_dispatch&created=%3E%3D$since" | python3 -c "import json,sys;r=json.load(sys.stdin).get('workflow_runs',[]);print(r[0]['id'],r[0]['status'],r[0]['conclusion']) if r else print('- queued -')")
  set -- $r; [ "$2" = completed ] && { echo "run $1: $3"; [ "$3" = success ]; exit; }
done; echo "timeout"; exit 1
