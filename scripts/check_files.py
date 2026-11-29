#!/usr/bin/env python3
"""Every served file is listed in FILES in sw.js, and every listed file exists."""
import os
import re
import sys

sys.dont_write_bytecode = True
from served import ROOT, cached_files  # noqa: E402


def main():
    with open(os.path.join(ROOT, 'sw.js'), encoding='utf-8') as f:
        source = f.read()
    m = re.search(r'const\s+FILES\s*=\s*\[(.*?)\];', source, re.S)
    if not m:
        print('sw.js: no "const FILES = [...]" list found')
        return 1
    body = re.sub(r'//[^\n]*', '', m.group(1))
    listed = [p[2:] if p.startswith('./') else p for p in re.findall(r'''['"]([^'"]*)['"]''', body)]
    listed = [p for p in listed if p]  # './' is the app shell
    on_disk = cached_files()

    problems = [f'not in sw.js FILES: ./{f}' for f in on_disk if f not in listed]
    problems += [f'in sw.js FILES but missing: ./{f}' for f in listed
                 if not os.path.isfile(os.path.join(ROOT, f))]
    problems += [f'listed twice in sw.js FILES: ./{f}' for f in sorted(set(listed)) if listed.count(f) > 1]
    for p in problems:
        print(p)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
