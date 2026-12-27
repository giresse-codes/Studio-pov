#!/usr/bin/env bash
# Présentateur New Money (EN) : boucle pendant la voix, puis sourire bouche fermée (fin du clip ralentie)
# pendant que la question finale reste à l'écran.
# Usage : presentateur-en.sh <fin_voix_s> <duree_totale_s> <sortie.mp4>
# Écran coupé (mise en scène B) : CROP=900:720 CX=190 TAILLE=1080:864 presentateur-en.sh …
set -e
cd "$(dirname "$0")/.."
SRC=${SRC:-../finance/presentateur/presentateur-en.mp4}   # vidéos 5 et suivantes : SRC=../finance/presentateur/presentatrice-en.mp4
FIN=$1; D=$2; OUT=$3; T=$(mktemp -d)
PARLE="$SRC"
# Présentatrice : on boucle seulement la partie où elle parle (0,15 à 8,6 s), sinon elle sourit en silence à chaque tour
case "$SRC" in *presentatrice-en*) PARLE="$T/parle.mp4"; ffmpeg -v error -y -ss 0.15 -i "$SRC" -t 8.45 -an -c:v libx264 -crf 14 "$PARLE";; esac
bash outils/presentateur.sh "$(python3 -c "print($FIN+0.4)")" "$T/a.mp4" "$PARLE" "${CX:-370}"
R=$(python3 -c "print(round(($D-$FIN+0.5)/1.3,3))")
ffmpeg -v error -y -ss 8.7 -i "$SRC" -an -vf "crop=${CROP:-540:720}:${CX:-370}:0,setpts=$R*PTS,minterpolate=fps=30:mi_mode=blend,scale=${TAILLE:-1080:1440}:flags=lanczos,unsharp=5:5:0.6,format=yuv420p,settb=AVTB,tpad=stop_mode=clone:stop_duration=1" -c:v libx264 -crf 16 "$T/b.mp4"
ffmpeg -v error -y -i "$T/a.mp4" -i "$T/b.mp4" -filter_complex "[0:v]settb=AVTB,fps=30[a];[1:v]settb=AVTB,fps=30[b];[a][b]xfade=transition=fade:duration=0.35:offset=$FIN" -t "$D" -an -c:v libx264 -crf 16 -pix_fmt yuv420p "$OUT"
rm -r "$T"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
