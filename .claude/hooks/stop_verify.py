#!/usr/bin/env python3
"""Stop: a turn may not end while scripts/verify.sh fails.

After 3 blocks in a row the turn is let through with a warning, so that Claude
can stop and ask for help instead of looping. Other Stop hooks are unaffected.
"""
import json
import os
import subprocess
import sys

from common import read_input

LIMIT = 3

data = read_input()
root = os.environ.get('CLAUDE_PROJECT_DIR') or os.getcwd()
try:
    run = subprocess.run(['bash', os.path.join(root, 'scripts', 'verify.sh')],
                         capture_output=True, text=True, timeout=100)
    ok, report = run.returncode == 0, run.stdout + run.stderr
except subprocess.TimeoutExpired:
    ok, report = False, 'scripts/verify.sh did not finish within 100 seconds'

git_dir = subprocess.run(['git', '-C', root, 'rev-parse', '--absolute-git-dir'],
                         capture_output=True, text=True).stdout.strip()
session = ''.join(c for c in str(data.get('session_id', '')) if c.isalnum() or c == '-')
counter = os.path.join(git_dir, f'stop-verify-{session}') if git_dir else None

blocks = 0
if counter and data.get('stop_hook_active') and os.path.exists(counter):
    with open(counter) as f:
        blocks = int(f.read() or 0)

if ok:
    if counter and os.path.exists(counter):
        os.remove(counter)
    sys.exit(0)

if blocks >= LIMIT:
    print(json.dumps({'systemMessage': f'scripts/verify.sh is still failing after {LIMIT} tries:\n{report}'}))
    sys.exit(0)

if counter:
    with open(counter, 'w') as f:
        f.write(str(blocks + 1))
print(f'scripts/verify.sh fails. Fix this before ending the turn:\n{report}', file=sys.stderr)
sys.exit(2)
