#!/bin/bash
# Run e2e suites on this Mac (no Node/npm): the installed Operator.app's Electron runs as Node, index.js stands in for Playwright
# and drives Google Chrome.  Run from app/:   T=new bash scripts/mac-test/rt.sh dist/command-center-2.html r114 r113
# Results: one line per suite; full logs in $OUT (default $TMPDIR/optest), named <suite>.<T>.
D="$(cd "$(dirname "$0")" && pwd)"; export ELECTRON_RUN_AS_NODE=1 NODE_PATH="$D/node_modules"
N=/Applications/Operator.app/Contents/MacOS/Operator; O="${OUT:-${TMPDIR:-/tmp}/optest}"; mkdir -p "$O"; H="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; shift
R="$D/runner.js"; [ -n "$SOFT" ] && R="$D/soft.js"
for t in "$@"; do perl -e 'alarm 150; exec @ARGV' "$N" "$R" $t "$H" > "$O/$t.${T:-new}" 2>&1; echo "$t: $(grep -c ^PASS "$O/$t.${T:-new}") pass $(grep -c ^FAIL "$O/$t.${T:-new}") fail $(grep -m1 ^STOPPED "$O/$t.${T:-new}")"; done
