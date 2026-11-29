#!/usr/bin/env bash
# Every deterministic check. Exit 0 means pass.
#   scripts/verify.sh            the quick checks (also run by the Stop hook)
#   scripts/verify.sh --smoke    adds the browser smoke run
#   scripts/verify.sh --smoke --shots DIR    and saves its screenshots in DIR
cd "$(dirname "$0")/.." || exit 1

smoke=0
shots=""
while [ $# -gt 0 ]; do
  case "$1" in
    --smoke) smoke=1 ;;
    --shots) shots="$2"; shift ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done

failed=0
run() { # name, command...
  local name="$1" out
  shift
  if out=$("$@" 2>&1); then
    case "$out" in
      skip:*) printf 'SKIP  %s (%s)\n' "$name" "${out#skip: }" ;;
      *)      printf 'PASS  %s\n' "$name" ;;
    esac
  else
    printf 'FAIL  %s\n' "$name"
    printf '%s\n' "$out" | head -n 40 | sed 's/^/      /'
    failed=$((failed + 1))
  fi
}

run files     python3 scripts/check_files.py
run version   bash scripts/check_version.sh
run generated bash scripts/check_generated.sh
run rules     bash scripts/check_rules.sh
run tests     node scripts/run_tests.mjs
if [ $smoke -eq 1 ]; then
  if [ -n "$shots" ]; then
    run smoke node scripts/smoke.mjs "$shots"
  else
    run smoke node scripts/smoke.mjs
  fi
fi

if [ $failed -gt 0 ]; then
  echo "verify: $failed check(s) failed"
  exit 1
fi
echo "verify: ok"
