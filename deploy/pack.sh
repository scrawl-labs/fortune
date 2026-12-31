#!/bin/bash
# Lambda에 올릴 app.zip을 만든다
set -euo pipefail
cd "$(dirname "$0")/.."
STANDALONE=1 npm run build
out=.next/standalone
cp -r .next/static "$out/.next/"
install -m 755 deploy/run.sh "$out/run.sh"
# 개발용 DB와 이미지 변환은 운영에서 쓰지 않는다
rm -rf "$out"/node_modules/@electric-sql "$out"/node_modules/sharp "$out"/node_modules/@img
rm -f app.zip
(cd "$out" && zip -qry ../../app.zip . -x '.env*')
size=$(stat -c %s app.zip)
echo "app.zip $((size / 1024 / 1024))MB"
[ "$size" -lt 50000000 ] || { echo "50MB가 넘어 바로 올릴 수 없다"; exit 1; }
