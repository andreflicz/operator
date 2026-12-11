#!/usr/bin/env bash
# Compare test suites between a base build (a git ref, default HEAD) and the current dist build.
# Prints, per suite, the pass counts and only the failures that are NEW in the current build.
# Usage (from app/): bash scripts/e2e/compare.sh [REF] r72 r73 r74 …
set -u
cd "$(dirname "$0")/../.."
REF=HEAD
if [ $# -gt 0 ] && ! [[ "$1" =~ ^r[0-9] ]] && ! [ -f "scripts/e2e/$1-test.js" ]; then REF=$1; shift; fi
BASE=/tmp/op-base-$(git rev-parse --short "$REF").html
if [ ! -f "$BASE" ]; then
  WT=/tmp/op-base-wt; rm -rf "$WT"; git worktree prune; git worktree add -q "$WT" "$REF"
  (cd "$WT/app" && python3 scripts/build.py >/dev/null) && cp "$WT/app/dist/command-center-2.html" "$BASE"
  git worktree remove --force "$WT"
fi
for t in "$@"; do f=scripts/e2e/$t-test.js; [ -f "$f" ] || continue
  A=$(timeout 300 node "$f" "$BASE" 2>&1); B=$(timeout 300 node "$f" dist/command-center-2.html 2>&1)
  a=$(echo "$A" | grep '^FAIL' | cut -c1-90 | sort); b=$(echo "$B" | grep '^FAIL' | cut -c1-90 | sort)
  pa=$(echo "$A" | grep -c '^PASS'); pb=$(echo "$B" | grep -c '^PASS')
  n=$(comm -13 <(echo "$a") <(echo "$b") | grep -v '^$')
  echo "$t: pass $pa→$pb new=[${n}]"
done
