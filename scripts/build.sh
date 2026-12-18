#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
rm -rf dist
mkdir -p dist
for file in ./*.html ./tela.js; do
  test -s "$file"
  cp -- "$file" dist/
done
test -s dist/index.html
