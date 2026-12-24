"""Cale les mots exacts du script sur la transcription : python3 outils/cale.py N transcription.json (après mots_provisoires.py N)"""
import json, re, difflib, sys
F = f'videos/{sys.argv[1]}/mots.json'; ref = [x['m'] for x in json.load(open(F))]; o = []
for x in json.load(open(sys.argv[2])):
    m = x['m'].strip()
    if o and (m.startswith("'") or m in '?!:'): o[-1]['m'] += m; o[-1]['f'] = x['f']
    else: o.append(dict(t=x['t'], f=x['f'], m=m))
n = lambda s: re.sub(r'[^\wà-ÿ]', '', s.lower()); r = [None] * len(ref)
for op, a, b, c, d in difflib.SequenceMatcher(None, [n(x) for x in ref], [n(x['m']) for x in o], autojunk=False).get_opcodes():
    if op != 'equal': print(op, ref[a:b], [(x['m'], x['t'], x['f']) for x in o[c:d]])
    if b - a == d - c:
        for i in range(b - a): r[a + i] = dict(t=o[c + i]['t'], f=o[c + i]['f'], m=ref[a + i])
    elif b > a:
        t0 = o[c]['t'] if d > c else o[c - 1]['f']; t1 = o[d - 1]['f'] if d > c else o[d]['t']
        for i in range(b - a): r[a + i] = dict(t=round(t0 + (t1 - t0) * i / (b - a), 2), f=round(t0 + (t1 - t0) * (i + 1) / (b - a), 2), m=ref[a + i])
json.dump(r, open(F, 'w'), ensure_ascii=False, indent=0); print(len(r), r[-1])
