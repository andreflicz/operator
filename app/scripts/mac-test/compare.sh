#!/bin/bash
# Regressions on this Mac: builds <ref> (default HEAD) as the base, runs each suite on the base and on the current
# dist/command-center-2.html one after the other (they share scripts/e2e/.out names, so never both at once), and prints
# only NEW failures.   Run from app/ after python3 scripts/build.py:   bash scripts/mac-test/compare.sh HEAD r113 r112 r111
# Don't run it while scripts/mac-build.py is running (timeouts under load).
D="$(cd "$(dirname "$0")" && pwd)"; REF="$1"; shift; O="${OUT:-${TMPDIR:-/tmp}/optest}"; mkdir -p "$O"; rm -f "$O"/*.new "$O"/*.base
W="${TMPDIR:-/tmp}/op-base-src"; git worktree remove --force "$W" 2>/dev/null; git worktree add -f "$W" "$REF" -q || exit 1
(cd "$W/app" && python3 scripts/build.py >/dev/null) && cp "$W/app/dist/command-center-2.html" "$O/base.html"; git worktree remove --force "$W"
cp dist/command-center-2.html "$O/new.html"
for t in "$@"; do echo "new  $(OUT="$O" T=new bash "$D/rt.sh" "$O/new.html" $t)"; echo "base $(OUT="$O" T=base bash "$D/rt.sh" "$O/base.html" $t)"; done
for t in "$@"; do comm -13 <(grep ^FAIL "$O/$t.base" | cut -c1-90 | sort) <(grep ^FAIL "$O/$t.new" | cut -c1-90 | sort) | sed "s/^/NEWFAIL $t /"; grep -q ^STOPPED "$O/$t.new" && ! grep -q ^STOPPED "$O/$t.base" && echo "NEWSTOP $t $(grep -m1 ^STOPPED "$O/$t.new")"; done; echo END
