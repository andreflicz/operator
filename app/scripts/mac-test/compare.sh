#!/bin/bash
# Regressions on this Mac: builds <ref> (default HEAD) as the base, runs each suite on the current dist/command-center-2.html,
# and on the base only when something failed there, and prints only NEW failures. Suites run side by side (LANES, default 3);
# a suite's own two runs never overlap (they share scripts/e2e/.out names).
# Run from app/ after python3 scripts/build.py:   bash scripts/mac-test/compare.sh HEAD r113 r112 r111
# Don't run it while scripts/mac-build.py is running (timeouts under load).
D="$(cd "$(dirname "$0")" && pwd)"; REF="$1"; shift; O="${OUT:-${TMPDIR:-/tmp}/optest}"; mkdir -p "$O"; rm -f "$O"/*.new "$O"/*.base
W="${TMPDIR:-/tmp}/op-base-src"; git worktree remove --force "$W" 2>/dev/null; git worktree add -f "$W" "$REF" -q || exit 1
(cd "$W/app" && python3 scripts/build.py >/dev/null) && cp "$W/app/dist/command-center-2.html" "$O/base.html"; git worktree remove --force "$W"
cp dist/command-center-2.html "$O/new.html"
one(){ echo "new  $(OUT="$O" T=new bash "$D/rt.sh" "$O/new.html" $1)"; grep -qE "^(FAIL|STOPPED)" "$O/$1.new" || return 0; echo "base $(OUT="$O" T=base bash "$D/rt.sh" "$O/base.html" $1)"; }
export -f one; export O D; printf '%s\n' "$@" | xargs -P "${LANES:-3}" -I{} bash -c 'one {}'
for t in "$@"; do [ -f "$O/$t.base" ] || continue; comm -13 <(grep ^FAIL "$O/$t.base" | cut -c1-90 | sort) <(grep ^FAIL "$O/$t.new" | cut -c1-90 | sort) | sed "s/^/NEWFAIL $t /"; grep -q ^STOPPED "$O/$t.new" && ! grep -q ^STOPPED "$O/$t.base" && echo "NEWSTOP $t $(grep -m1 ^STOPPED "$O/$t.new")"; done; echo END
