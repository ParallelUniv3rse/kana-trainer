#!/usr/bin/env python3
"""PostToolUse: after editing under src/, remind if VERSION in sw.js is still main's."""
import json
import re
import subprocess

from common import read_input, repo_path


def git(root, *args):
    done = subprocess.run(['git', '-C', root, *args], capture_output=True, text=True)
    return done.stdout if done.returncode == 0 else None


def version(source):
    m = re.search(r'''^const VERSION\s*=\s*['"]([^'"]+)''', source or '', re.M)
    return m.group(1) if m else None


file_path = read_input().get('tool_input', {}).get('file_path', '')
root, path = repo_path(file_path) if file_path else (None, None)
if path and path.startswith('src/'):
    main = git(root, 'show', 'refs/remotes/origin/main:sw.js') or git(root, 'show', 'refs/heads/main:sw.js')
    with open(f'{root}/sw.js', encoding='utf-8') as f:
        now = version(f.read())
    if main and now == version(main):
        print(json.dumps({'hookSpecificOutput': {
            'hookEventName': 'PostToolUse',
            'additionalContext':
                f"{path} changed but VERSION in sw.js is still '{now}', as on main. Bump it before you finish.",
        }}))
