#!/usr/bin/env bash
# Generated files only change together with the build/ script that makes them.
. "$(dirname "$0")/lib.sh"

changed=$(changed_files) || exit 1
touched() { printf '%s\n' "$changed" | grep -Eqx "$1"; }

status=0
check() { # file pattern, script pattern, script name for the message
  local hits
  hits=$(printf '%s\n' "$changed" | grep -Ex "$1")
  if [ -n "$hits" ] && ! touched "$2"; then
    printf '%s\n' "$hits" | sed "s|\$| changed but $3 did not. Edit the script and rerun it.|"
    status=1
  fi
}

check 'src/data/kana\.js'     'build/(build_data|fetch_kvg)\.py' 'build/build_data.py'
check 'src/fonts/kana\.woff2' 'build/build_data\.py'             'build/build_data.py'
check 'icons/.*\.png'         'build/make_icons\.py'             'build/make_icons.py'
exit $status
