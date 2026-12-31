#!/bin/bash
# Repères de la version anglaise de l'épisode 1 à 6, pour les bruitages : outils/reperes-en.sh 2 sortie.json
V=SONS_EN; [ "$1" = 1 ] || V=SONS$1_EN
if [ "$1" -ge 6 ]; then C="import {instants, VERSIONS$1 as V} from './src/episodes/ep$1/versions'; import {plans} from './src/episodes/ep$1/scenes'; const S = instants(V.en); console.log(JSON.stringify({...S, plans: plans(S).map((p) => p.debut)}));"
else F=versions; [ "$1" = 5 ] && F=reperes-en
C="import {$V} from './src/episodes/ep$1/$F'; console.log(JSON.stringify($V));"; fi
echo "$C" | npx esbuild --bundle --platform=node --loader=ts --resolve-extensions=.ts,.tsx,.js,.json --log-level=error | node > "$2"
