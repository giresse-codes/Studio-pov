#!/bin/bash
# Repères de la version anglaise de l'épisode 1 à 5, pour les bruitages : outils/reperes-en.sh 2 sortie.json
V=SONS_EN; [ "$1" = 1 ] || V=SONS$1_EN
F=versions; [ "$1" = 5 ] && F=reperes-en
echo "import {$V} from './src/episodes/ep$1/$F'; console.log(JSON.stringify($V));" | npx esbuild --bundle --platform=node --loader=ts --resolve-extensions=.ts,.tsx,.js,.json --log-level=error | node > "$2"
