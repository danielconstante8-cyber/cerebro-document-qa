#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
python3 tests/pdf_fixture.py "$dir/input.pdf"
orig=$(shasum -a 256 "$dir/input.pdf")
swift cli/pdf-to-page-text.swift "$dir/input.pdf" "$dir/source.txt" 2>"$dir/log"
grep 'Pages with no extractable text: 2' "$dir/log"
grep 'Synthetic page one 25 V' "$dir/source.txt"
grep 'Synthetic page three 98.2 percent' "$dir/source.txt"
node - "$dir/source.txt" <<'JS'
const assert=require('node:assert/strict'),fs=require('node:fs'),C=require('./demo/core.js');
const text=fs.readFileSync(process.argv[2],'utf8'),split=C.split(text,true);
assert.deepEqual([...split.pages.keys()],[1,2,3]);
assert.equal(split.pages.get(2),'');
const r=C.compare(text,'<!-- page: 1 -->\nSynthetic page one 25 V\n<!-- page: 3 -->\nSynthetic page three 98.2 percent');
assert.deepEqual(r.missingSourceLabels,[2]);assert(r.results[1].emptySource);
JS
test "$orig" = "$(shasum -a 256 "$dir/input.pdf")"
if swift cli/pdf-to-page-text.swift "$dir/input.pdf" "$dir/source.txt" 2>/dev/null; then exit 1; fi
echo 'PASS: 3 source pages, blank page 2 preserved, exact text on 1/3, SHA unchanged, overwrite refused, app parser accepts'
