"""Minutage provisoire d'un script, avant l'arrivée de la voix : python3 outils/mots_provisoires.py N"""
import json, re, sys
n = sys.argv[1]; s = open(f'scripts/{n}.md').read().split('jamais comme un professeur.')[1].split('## Décor')[0]
s = re.sub(r'\[[^\]]*\]', '', s).replace('vingt-cinq', '25').replace(' ?', '\u00a0?').replace(' !', '\u00a0!'); t = 0; o = []
for w in re.split(r'[ \n]+', s.strip()):
    if w in (':',): t += .25; continue
    d = .10 + .052 * len(w); o.append(dict(t=round(t, 2), f=round(t + d, 2), m=w.replace('\u00a0', ' '))); t += d + (.55 if w[-1] in '.?!' else .25 if w[-1] in ',:' else .02)
json.dump(o, open(f'videos/{n}/mots.json', 'w'), ensure_ascii=False, indent=0); print(len(o), 'mots', round(t, 1), 's')
