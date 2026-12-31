#!/usr/bin/env bash
# Prépare public/ (non versionné) : voix des vidéos, sons, voix de la référence.
set -e
cd "$(dirname "$0")/.."
mkdir -p public/finance public/voix public/sons
[ -f public/finance/reference-voix.wav ] || ffmpeg -v error -y -i ../finance/reference.mp4 -vn -ac 1 -ar 44100 public/finance/reference-voix.wav
for d in ../videos/finance-*/ ../videos/financechristmas-*/ ../videos/finance500-*/; do
  n=$(basename "$d")
  for ext in wav mp3; do
    [ -f "$d/voix.$ext" ] && cp -u "$d/voix.$ext" "public/voix/$n.$ext"
  done
done
# New Finance et Cash : la voix montée (silences coupés) est celle qu'utilise la vidéo
for d in ../videos/newfinance-*/ ../videos/cash-*/; do
  [ -f "$d/voix-montee.wav" ] && cp -u "$d/voix-montee.wav" "public/voix/$(basename "$d").wav"
done
cp -ru ../sons/. public/sons/
ls -R public | head -40
