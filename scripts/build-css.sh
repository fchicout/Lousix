#!/usr/bin/env bash
# Builds styles.css (the bundle loaded by index.html) from css/core.css + css/themes/*.css.
# Edit the sources under css/, never styles.css directly.
#   scripts/build-css.sh          rewrite styles.css
#   scripts/build-css.sh --check  exit 1 if styles.css is out of date (for CI / pre-commit)
set -euo pipefail
cd "$(dirname "$0")/.."

build() {
  printf '/* Master Bundle */\n\n'
  cat css/core.css
  cat css/themes/*.css
}

case "${1:-}" in
  ''|--check) ;;
  *) echo "usage: scripts/build-css.sh [--check]" >&2; exit 2 ;;
esac

if [ "${1:-}" = "--check" ]; then
  if build | cmp -s - styles.css; then
    echo "styles.css is up to date"
  else
    echo "styles.css is out of date: run scripts/build-css.sh" >&2
    exit 1
  fi
else
  build > styles.css
  echo "wrote styles.css"
fi
