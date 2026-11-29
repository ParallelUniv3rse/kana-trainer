#!/usr/bin/env bash
# The hard rules: nothing loaded from other origins, no npm, relative paths only.
. "$(dirname "$0")/lib.sh"

status=0
targets="src index.html manifest.webmanifest sw.js"

# Allowed: XML namespaces (never fetched) and the plain credit link in Settings.
allowed='^https?://(www\.w3\.org/|kanjivg\.tagaini\.net$)'
urls=$(grep -rnoIiE "https?://[^\"' )<>\`]*" $targets 2>/dev/null |
  while IFS= read -r hit; do
    url=$(printf '%s' "$hit" | sed 's/^[^:]*:[0-9]*://')
    printf '%s' "$url" | grep -Eiq "$allowed" || printf '%s\n' "$hit"
  done)
# Protocol-relative URLs: src="//host", url(//host), import "//host".
proto=$(grep -rnIiE "((src|href)=[\"']?|url\([\"']?|(from|import|fetch\()[ ]*[\"'\`])//[a-z0-9-]+\.[a-z]" $targets 2>/dev/null)
if [ -n "$urls$proto" ]; then
  echo "URL to another origin (everything must ship with the app):"
  printf '%s\n%s\n' "$urls" "$proto" | sed '/^$/d;s/^/  /'
  status=1
fi

npm=$(find . -path ./.git -prune -o \( -name package.json -o -name package-lock.json -o -name node_modules \) -print -prune)
if [ -n "$npm" ]; then
  echo "no npm in this repo:"
  printf '%s\n' "$npm" | sed 's/^/  /'
  status=1
fi

abs=$(grep -rnIE "[\"'\`(=]/(src|icons|sw\.js|index\.html|manifest\.webmanifest)" $targets 2>/dev/null)
if [ -n "$abs" ]; then
  echo "absolute path (breaks under a GitHub Pages subpath; use ./ or a relative path):"
  printf '%s\n' "$abs" | cut -c1-160 | sed 's/^/  /'
  status=1
fi
exit $status
