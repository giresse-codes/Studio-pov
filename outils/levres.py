"""Réutilise des poses déjà calculées (série de sos-01) pour une autre phrase : choisit à 12 poses/s la bouche qui
correspond au mot, sans saut de tête ni de main. python3 outils/levres.py videos/sos-02/mots.json sortie.json O:9-25:6.97-9.06 ..."""
import sys, json, re, os; sys.path.insert(0, 'blender'); import anim_sos01 as A
VOIX1 = A.MOTS   # avant l'import de sos-02, qui le remplace
# séries de sos-02 (Inès) : même format, bouches tirées de la voix de sos-02
S2 = {}
if any(a.startswith('I:') for a in sys.argv[3:]):
    import anim_sos02 as B; S2 = {k: (v, json.load(open('videos/sos-02/mots.json'))) for k, v in B.SER2.items()}
new = json.load(open(sys.argv[1])); old = VOIX1; R = {}
def b(mots, t): A.MOTS = mots; q = A.bouche(t); return {n: f for n, f in q}
K = ('parle_a', 'parle_e', 'parle_o', 'parle_m')
def dm(p, q):
    ouv = lambda z: z.get('parle_a', 0)+.7*z.get('parle_o', 0)+.6*z.get('parle_e', 0)
    return 1.6*abs(ouv(p)-ouv(q))+.35*sum(abs(p.get(k, 0)-q.get(k, 0)) for k in K)
def plat(v): return sum((plat(x) for x in v), []) if isinstance(v, (tuple, list)) else [float(v)]
for a in sys.argv[3:]:
    s, r, t = a.split(':'); i0, i1 = map(int, r.split('-')); t0, t1 = map(float, t.split('-')); (P, _, ts, n, qui, C), anciens = S2[s] if s in S2 else (A.SER[s], old); I = list(range(i0, i1+1)); E = {}
    for i in I:
        d = A.entre(C[qui], i); g = [plat(A.Q.GESTES[d[k]] if isinstance(d[k], str) else d[k])[:3] for k in ('gauche', 'droite') if k in d]
        E[i] = (b(anciens, ts+i/12), list(d['tete'])+[.5*x for x in d['regard']], sum(g, []), d['clignement'])
    dd = lambda i, j: 0 if i == j else 5*sum(abs(x-y) for x, y in zip(E[i][1], E[j][1]))+14*sum(abs(x-y) for x, y in zip(E[i][2], E[j][2]))+.05
    N = round((t1-t0)*12)+1; c = {i: .3*(i-i0) for i in I}; H = []   # part du début de la série, pour garder le geste
    for k in range(N):
        q = b(new, t0+k/12); e = {i: dm(E[i][0], q)+1.2*E[i][3] for i in I}; m = {i: min(I, key=lambda j: c[j]+dd(i, j)) for i in I} if k else {i: i for i in I}
        c = {i: (c[m[i]]+dd(i, m[i]) if k else c[i])+e[i] for i in I}; H.append(m)
    i = min(c, key=c.get); tot = c[i]; L = [i]
    for m in H[:0:-1]: i = m[i]; L.append(i)
    L = L[::-1]; R[f'{s}{t0}'] = [f'{s}{x:02d}' for x in L]; print(a, round(tot/N, 2), L)
json.dump(R, open(sys.argv[2], 'w'))
