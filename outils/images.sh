#!/bin/bash
# Images de contrôle : outils/images.sh dossier échelle image1 image2 ...
D=$1; E=$2; shift 2; mkdir -p "$D"
npx remotion bundle src/index.ts --out-dir "$D/bundle" > "$D/bundle.log" 2>&1 || { tail "$D/bundle.log"; exit 1; }
for f in "$@"; do timeout 280 npx remotion still "$D/bundle" ep1 "$D/$f.png" --frame=$f --scale=$E --timeout=250000 > "$D/$f.log" 2>&1 || tail -5 "$D/$f.log" & done; wait
