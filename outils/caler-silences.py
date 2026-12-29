"""Recale les mots que whisper fait commencer dans un silence. python3 outils/caler-silences.py videos/sos-02"""
import json, re, subprocess, sys
d = sys.argv[1]; M = json.load(open(d+'/mots.json'))
x = subprocess.run(['ffmpeg', '-hide_banner', '-i', d+'/voix.mp3', '-af', 'silencedetect=n=-38dB:d=0.15', '-f', 'null', '-'], capture_output=True, text=True).stderr
S = [(float(a), float(b)) for a, b in zip(re.findall(r'silence_start: ([\d.]+)', x), re.findall(r'silence_end: ([\d.]+)', x)) if float(b)-float(a) > .15]
for a, b in S:
    for m in M:
        if a-.06 < m['s'] < b-.04 and m['e'] > a+.15: print(m['w'], m['s'], '->', round(b, 2)); m['s'] = round(b, 2); m['e'] = max(m['e'], round(b+.12, 2)); break
for p, q in zip(M, M[1:]): q['s'] = max(q['s'], p['s']+.04); p['e'] = min(max(p['e'], p['s']+.05), max(q['s'], p['s']+.05))
json.dump(M, open(d+'/mots.json', 'w'), ensure_ascii=False, indent=0)
