#!/usr/bin/env python3
"""Raccourcit les silences d'une voix (règle série 500) et recale les timings mot à mot.

Usage : raccourcir_silences.py voix_in voix_out.wav mots_in.json mots_out.json
- avant 3 s (nouvelle timeline) : toute pause est ramenée à 0,15 s max ;
- après : toute pause de plus de 0,4 s est ramenée à 0,4 s ;
- le silence avant le premier mot est ramené à 0,05 s.
Les mots sont des objets {t|w, s, e} (secondes) ; les temps sont recalés.
"""
import json, re, subprocess, sys

src, dst, mots_in, mots_out = sys.argv[1:5]
# marge optionnelle : l'encodage AAC allonge un peu les pauses mesurées dans le mp4
MAX_DEBUT = float(sys.argv[5]) if len(sys.argv) > 5 else 0.15
# pause max ensuite : 0,4 s, un peu moins si le mp4 encodé doit rester sous 0,4 s à -35 dB
MAX_SUITE = float(sys.argv[6]) if len(sys.argv) > 6 else 0.4
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'silencedetect=noise=-35dB:d=0.05', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
debuts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
fins = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
duree = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src],
                             capture_output=True, text=True).stdout)
silences = list(zip(debuts, fins))


def niveau(a, b):
    """Niveau RMS (dB) entre a et b."""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-ss', f'{a:.4f}', '-t', f'{b - a:.4f}', '-i', src, '-af', 'volumedetect', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    m = re.search(r'mean_volume: (-?[\d.]+)', r)
    return float(m.group(1)) if m else -91.0


# une respiration (courte et très faible) entre deux silences ne compte pas comme de la voix : une seule pause
fusion = []
for s, e in silences:
    if fusion and 0 <= s - fusion[-1][1] < 0.3 and niveau(fusion[-1][1], s) < -38:
        fusion[-1] = (fusion[-1][0], e)
    else:
        fusion.append((s, e))
silences = fusion

coupes = []  # intervalles [a, b[ retirés de l'original
retire = 0.0
for s, e in silences:
    if s <= 0.02:  # silence initial
        if e > 0.05:
            coupes.append((0.0, e - 0.05)); retire += e - 0.05
        continue
    if e >= duree - 0.02:  # silence final : on garde 0,3 s
        if e - s > 0.3:
            coupes.append((s + 0.3, e)); retire += e - s - 0.3
        continue
    cible = MAX_DEBUT if (s - retire) < 3.0 else MAX_SUITE
    if e - s > cible:
        a, b = s + cible / 2, e - cible / 2
        coupes.append((a, b)); retire += b - a

def recale(t):
    r = 0.0
    for a, b in coupes:
        if t >= b: r += b - a
        elif t > a: return a - r
    return t - r

# segments gardés
garde, pos = [], 0.0
for a, b in coupes:
    if a > pos: garde.append((pos, a))
    pos = b
if pos < duree: garde.append((pos, duree))
parts = ''.join(f'[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS[s{i}];' for i, (a, b) in enumerate(garde))
filtre = parts + ''.join(f'[s{i}]' for i in range(len(garde))) + f'concat=n={len(garde)}:v=0:a=1[out]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', filtre, '-map', '[out]', '-ar', '44100', dst], check=True)

mots = json.load(open(mots_in))
for m in mots:
    m['s'] = round(recale(m['s']), 3)
    m['e'] = round(recale(m['e']), 3)
json.dump(mots, open(mots_out, 'w'), ensure_ascii=False, indent=0)
print(f'{len(coupes)} pauses raccourcies, {retire:.2f} s retirées ({duree:.2f} s -> {duree - retire:.2f} s)')
