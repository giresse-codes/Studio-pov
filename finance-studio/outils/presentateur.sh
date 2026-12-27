#!/usr/bin/env bash
# Prépare la piste du présentateur (format FACE CAMÉRA) : recadrage vertical autour du visage,
# 1080x1440, 30 fps, sans son, bouclée en fondu enchaîné jusqu'à la durée voulue.
# Usage : presentateur.sh <duree_s> <sortie.mp4> [source.mp4] [crop x]
set -e
cd "$(dirname "$0")/.."
D=$1; OUT=$2
SRC=${3:-../finance/presentateur/presentateur.mp4}; CX=${4:-365}
L=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC")
X=0.5   # durée du fondu enchaîné aux raccords
N=$(python3 -c "import math;print(max(1,math.ceil(($D-$X)/($L-$X))))")
INPUTS=""; for i in $(seq 1 $N); do INPUTS="$INPUTS -i $SRC"; done
F="[0:v]settb=AVTB,fps=30[v0];"
for i in $(seq 1 $((N-1))); do F="$F[$i:v]settb=AVTB,fps=30[s$i];"; done
PREV=v0
for i in $(seq 1 $((N-1))); do
  OFF=$(python3 -c "print(round($i*($L-$X),3))")
  F="$F[$PREV][s$i]xfade=transition=fade:duration=$X:offset=$OFF[x$i];"; PREV=x$i
done
F="$F[$PREV]crop=${CROP:-540:720}:$CX:0,scale=${TAILLE:-1080:1440}:flags=lanczos,unsharp=5:5:0.6,format=yuv420p[out]"
mkdir -p "$(dirname "$OUT")"
ffmpeg -v error -y $INPUTS -filter_complex "$F" -map "[out]" -an -t "$D" -c:v libx264 -crf 16 -preset medium "$OUT"
echo "$OUT : $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") s"
