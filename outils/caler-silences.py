"""Recale le début des mots qui suivent un silence : python3 outils/caler-silences.py videos/en/N (mots.json + voix.mp3)
La transcription fait parfois partir un mot pendant la pause qui le précède."""
import json, re, subprocess, sys
D = sys.argv[1]; F = f'{D}/mots.json'; mots = json.load(open(F))
s = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{D}/voix.mp3', '-af', 'silencedetect=-38dB:d=0.12', '-f', 'null', '-'], stderr=subprocess.PIPE, text=True).stderr
for fin, duree in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', s):
    fin, duree = float(fin), float(duree)
    for m in mots:
        if fin - duree - .1 <= m['t'] < fin - .08 and m['f'] > fin: print(m['m'], m['t'], '->', round(fin, 2)); m['t'] = round(fin, 2)
json.dump(mots, open(F, 'w'), ensure_ascii=False, indent=0)
