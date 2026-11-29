#!/usr/bin/env bash
# If a served file differs from main, VERSION in sw.js must differ too.
. "$(dirname "$0")/lib.sh"

changed=$(changed_files) || exit 1
served=$(printf '%s\n' "$changed" | PYTHONDONTWRITEBYTECODE=1 python3 scripts/served.py)
[ -z "$served" ] && exit 0

version_in() { sed -n "s/^const VERSION *= *['\"]\([^'\"]*\)['\"].*/\1/p" | head -n 1; }

now=$(version_in < sw.js)
if [ -z "$now" ]; then
  echo "sw.js: no VERSION line found"
  exit 1
fi

# Must differ from where the branch started and from main as it is now.
for ref in "$(base_commit)" "$(base_ref)"; do
  then_=$(git show "$ref:sw.js" 2>/dev/null | version_in)
  if [ "$now" = "$then_" ]; then
    echo "served files changed but VERSION in sw.js is still '$now', as on main. Bump it."
    printf '%s\n' "$served" | sed 's/^/  changed: /'
    exit 1
  fi
done
