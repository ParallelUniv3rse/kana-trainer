#!/usr/bin/env python3
"""PreToolUse: generated files are edited through their build/ script."""
import json
import re

from common import read_input, repo_path

GENERATED = (
    (r'src/data/kana\.js', 'build/build_data.py'),
    (r'src/fonts/kana\.woff2', 'build/build_data.py'),
    (r'icons/[^/]+\.png', 'build/make_icons.py'),
)

file_path = read_input().get('tool_input', {}).get('file_path', '')
_, path = repo_path(file_path) if file_path else (None, None)
for pattern, script in GENERATED:
    # Case-insensitive: macOS file systems are.
    if path and re.fullmatch(pattern, path, re.I):
        print(json.dumps({'hookSpecificOutput': {
            'hookEventName': 'PreToolUse',
            'permissionDecision': 'deny',
            'permissionDecisionReason':
                f'{path} is generated. Edit {script} and run it instead (see "Regenerating data" in README.md).',
        }}))
        break
