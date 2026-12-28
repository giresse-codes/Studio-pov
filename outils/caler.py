"""Cale le texte exact du script sur les mots entendus par whisper. Usage : caler.py script.md mots.json sortie.json [corrections.json]"""
import sys, re, json, difflib, unicodedata
def norme(m): return re.sub(r"[^a-z0-9]", '', unicodedata.normalize('NFD', m.lower().replace('œ', 'oe')).encode('ascii', 'ignore').decode())
def texte(md):
    t = open(md).read().split('## Voix off')[1].split('## ')[0]; t = re.sub(r'(?m)^Style :.*$', '', t); t = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', t)); return (t.replace(' :', '\u00a0:').replace(' ?', '\u00a0?').replace(' !', '\u00a0!').replace('« ', '«\u00a0').replace(' »', '\u00a0»').strip()).split(' ')
def caler(mots, W, forces):
    E = []
    for w in W:   # recolle l' + écoute, c' + est
        if E and (w['m'][0] in "'’-" ): E[-1] = dict(m=E[-1]['m']+w['m'], d=E[-1]['d'], f=w['f'])
        else: E.append(dict(w))
    a, b = [norme(m) for m in mots], [norme(e['m']) for e in E]; T = [None]*len(mots)
    for i, j, n in difflib.SequenceMatcher(None, a, b, False).get_matching_blocks():
        for k in range(n): T[i+k] = [E[j+k]['d'], E[j+k]['f']]
    for i, d, f in forces: T[i] = [d, f]
    i = 0
    while i < len(T):
        if T[i] is None:
            j = i
            while j < len(T) and T[j] is None: j += 1
            d = T[i-1][1] if i else 0; f = T[j][0] if j < len(T) else d+.4*(j-i); p = [len(mots[k])+1 for k in range(i, j)]; s = sum(p); x = d
            for k, q in zip(range(i, j), p): T[k] = [x, x+(f-d)*q/s]; x += (f-d)*q/s
            print('interpolé :', mots[i:j], round(d, 2), round(f, 2)); i = j
        else: i += 1
    return [dict(m=m, d=round(t[0], 3), f=round(t[1], 3)) for m, t in zip(mots, T)]
if __name__ == '__main__':
    mots = texte(sys.argv[1]); W = json.load(open(sys.argv[2])); fo = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else []
    json.dump(caler(mots, W, fo), open(sys.argv[3], 'w'), ensure_ascii=False, indent=0); print(len(mots), 'mots')
