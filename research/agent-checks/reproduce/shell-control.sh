#!/usr/bin/env bash
# Synthetic experiment. All "npm" calls below invoke a local function.
set -eu
set +o pipefail
tmp=$(mktemp -d)
trap 'rm -f -- "$tmp/calls"; rmdir -- "$tmp/b/src" "$tmp/b" "$tmp/a" "$tmp"' EXIT
mkdir -p "$tmp/a" "$tmp/b/src"
npm() { printf 'run\n' >> "$tmp/calls"; return 1; }
control() {
  : > "$tmp/calls"
  code=0
  case "$1" in
    missing) (cd "$tmp/a" && cd src && npm test) 2>/dev/null || code=$? ;;
    failed)  (cd "$tmp/b" && cd src && npm test) || code=$? ;;
    hidden)  (npm test | tail -n 10) || code=$? ;;
    visible) (set -o pipefail; npm test | tail -n 10) || code=$? ;;
  esac
  calls=$(wc -l < "$tmp/calls")
  printf '%-8s calls=%d status=%d\n' "$1" "$calls" "$code"
  [[ $calls -eq $2 && $code -eq $3 ]]
}
control missing 0 1
control failed  1 1
control hidden  1 0
control visible 1 1
