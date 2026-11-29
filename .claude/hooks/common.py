"""Shared by the hooks."""
import json
import os
import sys


def read_input():
    try:
        return json.load(sys.stdin)
    except ValueError:
        return {}


def repo_path(file_path):
    """(repo root, path inside it) for an edited file, also inside worktrees."""
    full = os.path.realpath(file_path)
    root = os.path.dirname(full)
    while root != os.path.dirname(root):
        if os.path.isfile(os.path.join(root, 'sw.js')) and os.path.isdir(os.path.join(root, 'build')):
            return root, os.path.relpath(full, root).replace(os.sep, '/')
        root = os.path.dirname(root)
    return None, None
