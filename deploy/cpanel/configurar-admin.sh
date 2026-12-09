#!/usr/bin/env bash
set +x
set -euo pipefail
umask 077

email=${1:?Indica el correo del administrador como argumento.}
if [[ ! "$email" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]]; then
  printf 'Ingresa un correo válido.\n' >&2
  exit 1
fi

app_root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
test -f "$app_root/current/server.js"
mkdir -p "$app_root/shared" "$app_root/tmp"

password=$(openssl rand -hex 12)
session_secret=$(openssl rand -hex 32)
config_file=$(mktemp "$app_root/shared/admin.env.XXXXXX")
trap 'rm -f -- "$config_file"' EXIT

printf 'ADMIN_EMAIL=%s\nADMIN_PASSWORD=%s\nADMIN_SESSION_SECRET=%s\n' \
  "$email" "$password" "$session_secret" > "$config_file"
mv -f -- "$config_file" "$app_root/shared/admin.env"
touch "$app_root/tmp/restart.txt"

printf 'Correo: %s\nContraseña nueva: %s\nGuarda la contraseña en privado.\n' "$email" "$password"
