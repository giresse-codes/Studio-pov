#!/bin/bash
# Extraits de la banque privée (giresse-codes/sons-a-ta-place) utilisés par les épisodes SOS.
# Ils vont dans public/banque/, ignoré par Git : ce dépôt est public, la licence interdit d'y publier les sons seuls.
B=${BANQUE_SONS:-/home/user/sons-a-ta-place/sons}; D=public/banque; mkdir -p $D
x() { ffmpeg -v error -y -ss $3 -t $4 -i $B/$1.mp3 -af "${5:-anull},afade=t=in:d=0.01,areverse,afade=t=in:d=0.12,areverse" -ar 48000 -b:a 192k $D/$2.mp3; }
x papier_2 froisse 0 1.4 volume=16dB & x whoosh_lent chute 0 2.4 & x vent_doux vent 0 6 &
x eau eau 20 5 & x tissu eponge 0 1.6 volume=4dB &
x clic ciseaux 0 0.5 volume=4dB &
x feu feu 4 12 & x porte_grince porte 0 1.4 & x impact impact 0 2 & x papier_2 papier 0 1.2 &
x porte_ouverture_fermeture verrou 0 2 & x musique_ludique musique 0 80 & wait
for f in $D/*.mp3; do echo "$f $(ffmpeg -hide_banner -i $f -af volumedetect -f null - 2>&1 | grep -oE '(mean|max)_volume: [-0-9.]+' | tr '\n' ' ')"; done
