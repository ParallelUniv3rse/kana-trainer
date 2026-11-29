# Shared by the check scripts. Works with the bash 3.2 that ships with macOS.

cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 1

# The branch everything is compared against.
base_ref() {
  if git rev-parse -q --verify refs/remotes/origin/main >/dev/null; then
    echo refs/remotes/origin/main
  elif git rev-parse -q --verify refs/heads/main >/dev/null; then
    echo refs/heads/main
  else
    echo "no main branch to compare against: run git fetch origin main" >&2
    return 1
  fi
}

# Where this branch left main. Falls back to main itself in shallow clones.
base_commit() {
  local ref
  ref=$(base_ref) || return 1
  git merge-base "$ref" HEAD 2>/dev/null || git rev-parse "$ref"
}

# Files that differ from that point: committed, staged, unstaged and untracked.
changed_files() {
  local base
  base=$(base_commit) || return 1
  {
    git -c core.quotepath=off diff --name-only --no-renames "$base" --
    git -c core.quotepath=off ls-files --others --exclude-standard
  } | sort -u
}
