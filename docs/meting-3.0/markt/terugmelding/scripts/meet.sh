set -eu
mkdir -p bewijs
for rev in e653bd9 2b79a90 3715973 a654648 6ec28b8;do
 date -u
 if ! test -s "bewijs/$rev.json";then
  MEET=ja nice -n 6 node vrij.mjs "$rev" >>bewijs/waarneming.jsonl
 fi
done
