#!/bin/bash
# Bibliothèque de plans, reprenable : ne recalcule que ce qui manque. bash blender/bibliotheque.sh "bureau panne" "large repare" ...
cd "$(dirname "$0")/.."; T=$(mktemp -d)
for p in "$@"; do set -- $p; n=public/plans/$1-$2; [ -f $n.webp ] && continue; d=$(date +%s)
  python3 blender/plans.py $1 $2 $T/x.png ${LARGEUR:-1296} ${ECH:-64} > $T/log 2>&1 || { tail -5 $T/log; continue; }
  ffmpeg -v error -y -i $T/x.png -quality 94 $n.webp && cp $T/x.json $n.json; echo "$n $(( $(date +%s)-d )) s"; done
