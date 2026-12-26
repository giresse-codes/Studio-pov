#!/usr/bin/env python3
"""Allonge légèrement une voix trop courte (New Money : vidéo > 60 s) et recale les mots.
Usage : etirer_voix.py voix_in.wav voix_out.wav mots.json tempo [indice_mot:secondes ...]
Chaque `indice:s` ajoute s secondes de silence juste avant ce mot (dans la pause existante) ;
tempo (ex. 0.97) ralentit toute la voix sans changer sa hauteur."""
import json, subprocess, sys
src, dst, fm, tempo = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
mots = json.load(open(fm))
ajouts = sorted((int(a.split(':')[0]), float(a.split(':')[1])) for a in sys.argv[5:])
f, lab, pos = '', '', 0.0
for n, (i, d) in enumerate(ajouts):
    t = max(mots[i]['s'] - 0.12, pos)   # dans la pause, juste avant l'attaque du mot
    f += f'[0:a]atrim={pos}:{t},asetpts=PTS-STARTPTS,apad=pad_dur={d}[s{n}];'; lab += f'[s{n}]'; pos = t
f += f'[0:a]atrim=start={pos},asetpts=PTS-STARTPTS[z];{lab}[z]concat=n={len(ajouts)+1}:v=0:a=1,atempo={tempo}[o]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', f, '-map', '[o]', '-ar', '44100', dst], check=True)
for k, m in enumerate(mots):
    for c in ('s', 'e'):
        m[c] = round((m[c] + sum(d for i, d in ajouts if i <= k)) / tempo, 3)
json.dump(mots, open(fm, 'w'), ensure_ascii=False, indent=0)
