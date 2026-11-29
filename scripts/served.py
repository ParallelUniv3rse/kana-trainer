#!/usr/bin/env python3
"""The one definition of "served file", shared by the check scripts.

Served: everything under src/ and icons/, plus web files in the repo root.
sw.js is served but is not cached by itself. tests.html is a developer page:
it is not cached and does not count as a served file.
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIRS = ('src', 'icons')
ROOT_EXT = ('.html', '.webmanifest', '.js', '.mjs', '.css', '.json', '.svg', '.ico', '.png')
DEV_ONLY = ('tests.html',)


def is_served(path):
    """path is relative to the repo root, with forward slashes."""
    parts = path.split('/')
    if any(p.startswith('.') for p in parts):
        return False
    if path in DEV_ONLY:
        return False
    if len(parts) == 1:
        return path.endswith(ROOT_EXT)
    return parts[0] in DIRS


def cached_files():
    """Files the service worker must list, as found on disk."""
    found = [n for n in os.listdir(ROOT) if os.path.isfile(os.path.join(ROOT, n))]
    for d in DIRS:
        for base, _, names in os.walk(os.path.join(ROOT, d)):
            found += [os.path.relpath(os.path.join(base, n), ROOT).replace(os.sep, '/') for n in names]
    return sorted(f for f in found if is_served(f) and f != 'sw.js')


if __name__ == '__main__':
    # Filter mode: read paths on stdin, print the served ones.
    for line in sys.stdin:
        if is_served(line.strip()):
            print(line.strip())
