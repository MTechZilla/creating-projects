#!/bin/sh
# Runs the full check on a copy holding only what git would commit, as CI does.
# Usage: clean-check.sh <project-folder>   (stage the files first)
set -eu
cd "$1"
if git ls-files | grep -E '(^|/)\.env' | grep -v '\.env\.example$'; then
    echo "STOP: the env files above are staged." >&2
    exit 1
fi
test -n "$(git ls-files)" || { echo "STOP: nothing is staged." >&2; exit 1; }
copy=$(mktemp -d)
trap 'rm -rf "$copy"' EXIT
git checkout-index --all --prefix="$copy/"
cd "$copy"
cp .env.example .env.local # as CI does
export HUSKY=0
npm ci
npm run check
echo "Clean copy passed."
