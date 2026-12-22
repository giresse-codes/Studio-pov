#!/bin/bash
# Rendu complet par segments, reprise possible : outils/rendre.sh ep1 images dossier sortie.mp4 son.wav
# 4 navigateurs à la fois ; un segment déjà fini n'est pas refait. Avancement : dossier/*.log
C=$1; N=$2; D=$3; O=$4; A=$5; P=60; mkdir -p "$D" "$(dirname "$O")"
[ -d "$D/bundle" ] || npx remotion bundle src/index.ts --out-dir "$D/bundle" > "$D/bundle.log" 2>&1 || exit 1
seg() { f=$(printf %05d $1); [ -f "$D/s$f.mp4" ] && return
	for e in 1 2 3; do npx remotion render "$D/bundle" $C "$D/t$f.mp4" --frames=$1-$2 --muted --concurrency=1 --timeout=250000 > "$D/s$f.log" 2>&1 && mv "$D/t$f.mp4" "$D/s$f.mp4" && return; done; echo "échec $1" >> "$D/echecs.log"; }
export -f seg; export C D
for ((a=0;a<N;a+=P)); do b=$((a+P-1)); [ $b -ge $N ] && b=$((N-1)); echo "$a $b"; done | xargs -P4 -L1 bash -c 'seg $0 $1'
[ -f "$D/echecs.log" ] && { cat "$D/echecs.log"; exit 1; }
for f in "$D"/s*.mp4; do echo "file '$(realpath "$f")'"; done > "$D/liste.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$D/liste.txt" -i "$A" -map 0:v -map 1:a -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset medium -crf 20 -maxrate 14M -bufsize 28M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart "$O" && echo fini > "$D/fini"
