#!/usr/bin/env bash
set -euo pipefail

[[ $GITHUB_REF == refs/heads/main && $(git rev-parse HEAD) == "$GITHUB_SHA" ]]
version=$(cat VERSION)
[[ $version =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ]]
tag="v${version,,}"
zip="Soccer-Stars-Leagues-$version-Pages.zip"
unzip -tq "$zip"
dir=$(mktemp -d)
sha256sum "$zip" > "$dir/$zip.sha256.txt"

# De build heeft de ZIP in deze commit al vergeleken met de geteste site.
if git show-ref --verify --quiet "refs/tags/$tag"; then
  echo "Bestaande versie $tag controleren"
  git show "refs/tags/$tag:$zip" | cmp - "$zip" || {
    echo 'De ZIP is gewijzigd. Gebruik een nieuw versienummer.' >&2
    exit 1
  }
else
  [[ $(gh api "repos/$GITHUB_REPOSITORY/commits/main" --jq .sha) == "$GITHUB_SHA" ]]
  range=HEAD
  if previous=$(git describe --tags --match 'v[0-9]*' --abbrev=0 HEAD); then
    range="$previous..HEAD"
  fi
  {
    echo "Download onder **Assets** de volledige spelversie in \`$zip\` voor Cloudflare Pages."
    echo
    echo '### Wijzigingen'
    git log --no-merges --format='- %s' -n 20 "$range"
    echo
    echo '### Controle'
    echo "De distributie, speltests en browsertests zijn geslaagd op main bij commit $GITHUB_SHA."
    echo
    echo "SHA-256 \`$(sha256sum "$zip" | cut -d' ' -f1)\`"
    echo
    echo 'Deze release zet het spel niet live op Cloudflare.'
  } > "$dir/notes.md"
  gh release create "$tag" "$zip" "$dir/$zip.sha256.txt" --target "$GITHUB_SHA" --latest \
    --title "Soccer Stars Leagues ${version/-Testbouw-/ · Testbouw } (${GITHUB_SHA:0:7})" \
    --notes-file "$dir/notes.md"
fi

gh release download "$tag" --dir "$dir/download" --pattern "$zip" --pattern "$zip.sha256.txt"
cmp "$zip" "$dir/download/$zip"
cmp "$dir/$zip.sha256.txt" "$dir/download/$zip.sha256.txt"
echo "Beide downloads van $tag zijn byte voor byte gecontroleerd."
