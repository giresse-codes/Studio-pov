#!/bin/bash
# Repères de la version anglaise de l'épisode 1, 2, 3 ou 4, pour les bruitages : outils/reperes-en.sh 2 sortie.json
V=SONS_EN; [ "$1" = 1 ] || V=SONS$1_EN
echo "import {$V} from './src/episodes/ep$1/versions'; console.log(JSON.stringify($V));" | npx esbuild --bundle --platform=node --loader=ts --resolve-extensions=.ts,.tsx,.js,.json --log-level=error | node > "$2"
