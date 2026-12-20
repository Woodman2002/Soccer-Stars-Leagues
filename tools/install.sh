#!/usr/bin/env bash
# Start a fresh task from main. Do not select or extract any archive.
set -euo pipefail
cd "$(dirname "$0")/.."
case "${1:-}" in
  ""|--check) ;;
  *) echo "Gebruik: bash tools/install.sh [--check]" >&2; exit 2 ;;
esac
git fetch --no-tags origin refs/heads/main:refs/remotes/origin/main
base=$(git rev-parse --verify refs/remotes/origin/main)
head=$(git rev-parse HEAD)
printf 'origin/main %s\nHEAD        %s\n' "$base" "$head"
git status --short --branch | sed -n '1,25p'
if [[ ${1:-} == --check ]]; then
  git merge-base --is-ancestor "$base" HEAD || {
    echo 'De actuele origin/main ontbreekt in deze tak.' >&2
    exit 1
  }
  exit 0
fi
if [[ -n $(git status --porcelain) ]]; then
  echo 'Lokale wijzigingen behouden. Controleer ze voor een nieuwe taak.' >&2
  exit 1
fi
if [[ $base != "$head" ]]; then
  git merge-base --is-ancestor HEAD "$base" || {
    echo 'Lokale commits behouden. Start de nieuwe taak in een aparte worktree vanaf origin/main.' >&2
    exit 1
  }
  git merge --ff-only "$base"
fi
test "$(git rev-parse HEAD)" = "$base"
python3 tools/build.py --check-release
# Keep the original Cloud shortcut usable without relying on ZIP timestamps.
if [[ $PWD == /workspace/Soccer-Stars-Leagues ]]; then
  python3 - <<'PY'
from pathlib import Path
import os

builds = Path("/workspace/soccer-builds")
builds.mkdir(exist_ok=True)
current = builds / "current"
if current.exists() and not current.is_symlink():
    raise SystemExit("Bestaande map current behouden. Gebruik dist/site.")
link = builds / f".current-{os.getpid()}"
link.symlink_to(Path.cwd() / "dist/site", target_is_directory=True)
link.replace(current)
print(f"{current} -> {current.resolve()}")
PY
fi
