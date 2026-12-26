#!/bin/bash
# Repères de l'épisode 1 anglais, pour les bruitages : outils/reperes-en1.sh sortie.json
echo "import {SONS_EN} from './src/episodes/ep1/versions'; console.log(JSON.stringify(SONS_EN));" | npx esbuild --bundle --platform=node --loader=ts --log-level=error | node > "$1"
