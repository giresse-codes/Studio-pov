#!/bin/bash
# Images de contrôle : outils/planche.sh dossier échelle seconde1 seconde2 ...
# EP=2 outils/planche.sh ... pour l'épisode 2
# 4 navigateurs séparés (un seul processus graphique par navigateur). Résultat : dossier/<image>.jpeg, daté dans temps.log
D=$1; E=$2; shift 2; mkdir -p "$D"; rm -f "$D"/*.jpeg "$D"/temps.log
npx remotion bundle src/index.ts --out-dir "$D/bundle" > "$D/bundle.log" 2>&1 || { tail "$D/bundle.log"; exit 1; }
N=0; for s in "$@"; do i=$((N%4)); L[$i]="${L[$i]:+${L[$i]},}$(awk "BEGIN{printf \"%d\",$s*30+.5}")"; N=$((N+1)); done
for i in 0 1 2 3; do [ -n "${L[$i]}" ] && (
	rm -rf "$D/l$i"; npx remotion render "$D/bundle" planche${EP:-1} "$D/l$i" --sequence --props="{\"images\":[${L[$i]}]}" --scale=$E --concurrency=1 --timeout=250000 > "$D/rendu$i.log" 2>&1 || grep -iE -m3 "error" "$D/rendu$i.log"
	n=0; for f in $(ls "$D/l$i"/*.jpeg | sort -V); do g=$(echo "${L[$i]}" | cut -d, -f$((n+1))); echo "$g $(stat -c %Y "$f")" >> "$D/temps.log"; mv "$f" "$D/$(printf %04d $g).jpeg"; n=$((n+1)); done
) & done; wait
