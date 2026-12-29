#!/bin/bash
# Montage Remotion d'un épisode avec les images calculées sur carte graphique. bash gpu/montage.sh sos-01
set -e; cd "$(dirname "$0")/.."; N=$1
mkdir -p public/plans/$N out; cp rendus/$N/*.webp rendus/$N/*.json public/plans/$N/
[ -d node_modules/remotion ] || npm ci --no-audit --no-fund --silent
[ -n "$NAVIGATEUR" ] || npx remotion browser ensure
node outils/sons-dispo.mjs
npx remotion render $N out/$N.mp4 --codec=h264 --crf=18 --concurrency=$(nproc) ${NAVIGATEUR:+--browser-executable=$NAVIGATEUR} ${IMAGES:+--frames=$IMAGES}
