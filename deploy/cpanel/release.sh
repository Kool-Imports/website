#!/usr/bin/env bash
set -euo pipefail
umask 077

release_id=${1:?Falta el identificador de la publicación}
[[ "$release_id" =~ ^[0-9]+-[0-9]+$ ]]

app_root="$HOME/koolimports-app"
release="releases/$release_id"
archive="incoming/$release_id.tar.gz"
cd "$app_root"

mkdir -p releases shared/data tmp
mkdir "$release"
tar -xzf "$archive" -C "$release"
test -f "$release/server.js"
test -f "$release/cpanel-start.js"
test -f "$release/configurar-admin.sh"
test -f "$release/public/brand/Favicon-Kool.png"

if [[ ! -e shared/data/products.json ]]; then
  cp "$release/products.seed.json" shared/data/products.json.tmp
  mv -n shared/data/products.json.tmp shared/data/products.json
fi

install -m 600 "$release/cpanel-start.js" "server.js.$release_id"
install -m 700 "$release/configurar-admin.sh" configurar-admin.sh
ln -s "$release" "current.$release_id"
mv -Tf "current.$release_id" current
mv -f "server.js.$release_id" server.js
touch tmp/restart.txt
rm -- "$archive"
