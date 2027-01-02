#!/usr/bin/env bash
# Vanuit de projectmap. Gebruik afgesloten lokale meetjaren van één
# --compact --audit --observer --decisions proef en de bijbehorende site.
set -euo pipefail
if [ "$#" -ne 4 ]; then
 printf '%s\n' 'Gebruik bash tools/jaarboeken49.sh SITE SIMULATIEMAP UITVOER AFGESLOTEN_JAREN' >&2
 exit 2
fi
export SSL_SITE="$1"
map="$2"
uit="$3/bronnen"
data="$3/vergelijking"
year="$4"
[[ $year =~ ^[1-9][0-9]*$ ]] || exit 2
test -s "$SSL_SITE/world/game-worker.js"
test -s "$map/after-$year.v8"
test -s "$map/season-$((year+1))-opening.json.gz"
test -s "$map/wacht-$((year+1))-0.json.gz"
if [ -s "$map/after-$((year+1)).v8" ]; then
 printf '%s\n' 'Vul het werkelijke aantal afgesloten jaren in.' >&2
 exit 2
fi
mkdir -p "$uit" "$data"
node tools/wachttoegang49.mjs "$map" "$uit/toegang49.json" "$year"
python3 tools/wachtanalyse.py "$map" "$uit" --volledig "$year" --toegang "$uit/toegang49.json"
node tools/jaaruitspraken27.mjs "$map" "$uit"/toezicht "$year"
node tools/clubkas49.mjs "$map" "$uit"
python3 tools/clubkas49.py "$map" "$uit"
python3 tools/clubjaar49.py "$map" "$uit"
node tools/dossier43.mjs "$map" "$uit"
python3 tools/posten44.py "$map" "$uit"
python3 tools/economie44.py "$map" "$uit"
node tools/trainerbetaling49.mjs "$map" "$uit" 1 "$year"
python3 tools/geldverloop49.py "$map" "$uit" "$data"
node tools/wachtbegroting49.mjs "$map" "$uit" 1 "$year"
python3 tools/wachtroutes49.py "$map" "$uit" "$data"
python3 tools/geldverschuiving49.py "$data"
python3 tests/kasmeting49.py "$data"
python3 tools/economischegevolgen49.py "$map" "$uit" "$data"
python3 tests/economieparen49.py "$data"
