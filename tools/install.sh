#!/usr/bin/env bash
# Cloud start, Git freshness check or independent release verification.
set -euo pipefail
unset PYTHONOPTIMIZE
fail() { printf '%s\n' "$*" >&2; exit 1; }
cd -P -- "$(dirname -- "$0")/.."
mode=${1:-start}
case "$mode:$#" in start:0|--check:1|--test:1) ;;
  *) fail 'Gebruik: bash tools/install.sh [--check | --test]' ;;
esac
for cmd in git flock; do command -v "$cmd" >/dev/null || fail "Ontbreekt: $cmd"; done
[[ $(git rev-parse --show-toplevel) == "$PWD" ]] || fail 'Geen eigen Git-projectmap.'
# A kernel lock also expires on interruption. Re-acquire after self-update.
exec 9<"$(git rev-parse --absolute-git-dir)"
flock -n 9 || fail 'Andere installatie of test actief in deze checkout.'

if [[ $mode != --test ]]; then
  url=$(git remote get-url origin)
  repo=https://github.com/Woodman2002/Soccer-Stars-Leagues
  if [[ ${url%.git} != "$repo" ]]; then
    [[ $url == /* && $url == "${SSL_LOCAL_ORIGIN:-}" && -d $url ]] ||
      fail 'Onverwachte origin. Controleer de gekoppelde repository.'
    echo 'Lokale testbron, geen bevestiging van GitHub.'
  fi
  branch=${SSL_BASE_BRANCH:-main}
  git check-ref-format --branch "$branch" >/dev/null || fail 'Ongeldige basistak.'
  [[ $branch != HEAD ]] || fail 'Ongeldige basistak.'
  ref=refs/remotes/origin/$branch
  old=$(git rev-parse -q --verify "$ref" || :)
  GIT_TERMINAL_PROMPT=0 git fetch --no-tags --no-recurse-submodules --refmap='' origin "refs/heads/$branch" ||
    fail 'Fetch mislukt. Actualiteit onbevestigd.'
  base=$(git rev-parse --verify 'FETCH_HEAD^{commit}')
  head=$(git rev-parse --verify HEAD)
  if [[ -n $old && $old != "$base" ]]; then
    git merge-base --is-ancestor "$old" "$base" ||
      fail 'Basishistorie wijkt af of is onvolledig. Onderzoek vóór integratie.'
  fi
  git update-ref "$ref" "$base" "$old"
  printf 'origin/%s %s\nHEAD %s\n' "$branch" "$base" "$head"
  git status --short --branch | sed -n '1,25p'
  if [[ $mode == --check ]]; then
    [[ ! -s VERSION ]] || cat VERSION
    git merge-base --is-ancestor "$base" HEAD || fail "Integreer eerst origin/$branch."
    exit 0
  fi
  state=$(git status --porcelain --untracked-files=normal)
  [[ -z $state ]] || fail 'Lokale wijzigingen behouden. Controleer met --check.'
  for op in MERGE_HEAD CHERRY_PICK_HEAD REVERT_HEAD rebase-merge rebase-apply; do
    [[ ! -e $(git rev-parse --git-path "$op") ]] || fail "Git-bewerking actief: $op"
  done
  if [[ $head != "$base" ]]; then
    here=$(git branch --show-current)
    [[ $here == "$branch" || $here == work ]] || fail 'Andere tak behouden. Gebruik een aparte checkout.'
    git merge-base --is-ancestor HEAD "$base" || fail 'Eigen commits behouden. Onderzoek het verschil.'
    previous=$(git rev-parse HEAD:tools/install.sh)
    git merge --ff-only --no-overwrite-ignore --no-autostash "$base"
    echo 'Lees AGENTS.md en de startskill opnieuw.'
    if [[ $(git rev-parse HEAD:tools/install.sh) != "$previous" ]]; then
      exec 9<&-
      exec bash tools/install.sh
    fi
  fi
  [[ $(git rev-parse HEAD) == "$base" ]] || fail 'HEAD gewijzigd tijdens installatie.'
fi

for file in AGENTS.md .agents/skills/soccer-stars-start/SKILL.md VERSION tools/build.py; do
  [[ -f $file && -r $file && -s $file ]] || fail "Ontbrekend, leeg of onleesbaar: $file"
done
printf 'Versie %s · %s\n' "$(cat VERSION)" "$(git rev-parse HEAD)"
for file in src/bundles.json package.json *-lock.* *.lock pyproject.toml Cargo.toml go.mod; do
  if [[ -f $file ]]; then echo "Projectbestand: $file"; fi
done
[[ ! -L dist ]] || fail 'dist is een symbolische koppeling.'
if [[ ! -w ${HOME:-/} ]]; then
  # Managed chats can have a read-only home, including ~/.cache and ~/.npm.
  export XDG_CACHE_HOME=${XDG_CACHE_HOME:-"$PWD/dist/.cache"}
  export npm_config_cache=${npm_config_cache:-"$XDG_CACHE_HOME/npm"}
  export UV_PYTHON_INSTALL_DIR=${UV_PYTHON_INSTALL_DIR:-"$PWD/dist/.uv-python"}
fi
if ! python3 -c 'import sys; sys.exit(sys.version_info < (3,10))' 2>/dev/null; then
  command -v uv >/dev/null || fail 'Python 3.10+ of uv vereist.'
  [[ ! -L dist/.ssl-python ]] || fail 'Controleer de Python-omgeving.'
  [[ -x dist/.ssl-python/bin/python3 ]] || uv venv --seed --python 3.12 dist/.ssl-python
  export PATH="$PWD/dist/.ssl-python/bin:$PATH"
fi
if [[ -f package.json && -f package-lock.json ]]; then
  if [[ ! -e node_modules && ! -L node_modules ]]; then
    npm ci --ignore-scripts --no-audit --no-fund --prefer-offline
  else
    npm ls --depth=0 || fail 'Controleer de bestaande node_modules en het lockfile.'
  fi
fi
python3 tools/build.py --check-release

if [[ -f tests/browser.py ]]; then
  lock=tests/requirements.txt
  [[ -s $lock ]] || fail "Ontbreekt: $lock"
  ready() {
    python3 - "$lock" <<'PY'
import importlib.metadata as m, sys
try:
    for line in open(sys.argv[1]):
        name, version = line.strip().split("==")
        if m.version(name) != version:
            sys.exit(1)
    import playwright.sync_api
except (ImportError, m.PackageNotFoundError):
    sys.exit(1)
PY
  }
  if ! ready; then
    key=$(sha256sum "$lock")
    envdir="$PWD/dist/.ssl-${key:0:16}-$(python3 -c 'import sys;print(sys.implementation.cache_tag)')"
    [[ ! -L $envdir ]] || fail 'Controleer de testomgeving.'
    if [[ ! -x $envdir/bin/python3 || ! -f $envdir/pyvenv.cfg ]]; then
      python3 -m venv "$envdir" || uv venv --seed --python "$(command -v python3)" "$envdir"
    fi
    [[ -x $envdir/bin/python3 && -f $envdir/pyvenv.cfg ]] || fail 'Geen geïsoleerde Python.'
    export PATH="$envdir/bin:$PATH"
    if ! ready; then
      python3 -m pip install --require-virtualenv --disable-pip-version-check --only-binary=:all: -r "$lock"
      ready || fail 'Onvolledige testomgeving.'
    fi
  fi
  if ! command -v google-chrome >/dev/null && ! command -v chromium >/dev/null; then
    python3 -m playwright install --only-shell chromium
  fi
  python3 -m playwright --version
fi
if [[ -f tests/engine.test.mjs ]]; then
  node_ok() { node -e 'process.exit(+process.versions.node.split(".")[0] < 24 ? 1 : 0)' 2>/dev/null; }
  if ! node_ok; then
    driver=$(python3 -c 'import pathlib, playwright; print(pathlib.Path(playwright.__file__).parent/"driver")')
    export PATH="$driver:$PATH"
    node_ok || fail 'Installeer Node.js 24+ voor de huidige speltests.'
  fi
  node --version
fi
if [[ $mode == --test ]]; then
  zip="dist/Soccer-Stars-Leagues-$(cat VERSION)-Pages.zip"
  before=$(sha256sum "$zip")
  python3 -m unittest discover -s tests -v
  node --test --test-concurrency=1 tests/*.test.mjs
  python3 tests/browser.py
  python3 tools/build.py --check-release
  [[ $(sha256sum "$zip") == "$before" ]] || fail 'ZIP gewijzigd tijdens het testen.'
  echo "$before"
elif [[ ${SSL_WORKSPACE:-/workspace} == "${PWD%/*}" && -f docs/cloud-start.md ]]; then
  entry=../AGENTS.md
  if [[ ! -e $entry && ! -L $entry ]]; then ln -s "$PWD/docs/cloud-start.md" "$entry"; fi
  [[ $entry -ef docs/cloud-start.md ]] || echo 'Bestaande werkruimte-instructies behouden. Start in de repository.'
  # Only migrate a known legacy shortcut. Never replace another install.
  current=../soccer-builds/current
  if [[ -L $current && ! -L ../soccer-builds && $(readlink "$current") == "${PWD%/*}/soccer-builds/$(sha256sum Soccer-Stars-Leagues-*.zip | cut -d' ' -f1)" ]]; then
    ln -sfnT "$PWD/dist/site" "$current"
  fi
fi
