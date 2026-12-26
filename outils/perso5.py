"""Passager de l'épisode 5 (assis, sweat rouge brique) et voisin assis, à partir de outils/perso4.py.
python outils/perso5.py public/objets/p5 [ecarquille|calme|sourire|dort|heros-corps|voisin-corps|manches ...]
Corps assis : assise à y = 78, sol à y = 41 (cm)."""
import os, sys
import numpy as np
import humain as H, perso4 as Q
from humain import A, ell, um, cap, boite, chaine, plis, sym
PEAU5, CHEV5, ROUGE, TOILE = A((.265, .125, .068)), A((.014, .010, .008)), (.43, .062, .040), (.23, .19, .135)

class Tete5(Q.Tete):
    ferme = False
    def chevelure(s, p):                                                        # cheveux courts et crépus
        b = np.sin(p[..., 0] * 5.2 + 2 * np.sin(p[..., 1] * 1.9)) * np.sin(p[..., 1] * 5.0 + 2 * np.sin(p[..., 2] * 2.1)) * np.sin(p[..., 2] * 5.1 + 1.7 * np.sin(p[..., 0] * 2.3))
        d = um(ell(p, (0, 3.0, -1.6), (7.5, 8.7, 9.3)), ell(p, (0, -1.8, 1.0), (6.7, 8.2, 6.0)), 2.2)
        v = np.clip((p[..., 1] + 1) / 7, .2, 1); return np.maximum(d - .35 - 1.05 * v - .16 * b, -H.naissance(p) * .55 - .1)
    def cils(s, p):
        if not s.ferme: return super().cils(p)
        q = sym(p); d = None                                                    # paupières closes : cils tournés vers le bas
        for i in range(15):
            x = Q.YX - 1.42 + i * .205; X = np.array([[x, 0, 0]], float); y = float(s.lh(X)[0]); r = 1.62 ** 2 - (x - Q.YX) ** 2 - (y - Q.YY) ** 2; b = A((x, y, Q.YZ + np.sqrt(max(.05, r))))
            c = cap(q, b, b + A(((x - Q.YX) * .2, -.30, .40)), .06, .02); d = c if d is None else np.minimum(d, c)
        return d
TETES = {
    'ecarquille': Tete5(haut=.90, bas=.68, bouche=.85, large=1.7, coin=.0, front=1.05, dedans=.1),
    'calme': Tete5(haut=.52, bas=.52, bouche=0, large=2.6, coin=.045, front=.15),
    'sourire': Tete5(haut=.56, bas=.44, bouche=.42, large=3.0, coin=.135, front=.35, joues=.35),
    'dort': Tete5(haut=-.50, bas=.52, bouche=.34, large=1.7, coin=-.01, front=.0),
}
TETES['dort'].ferme = True
def pantalon(p):
    d = boite(p, (0, 89, 1), (15.4, 10, 10), 8); q = sym(p)
    d = um(d, chaine(q, [((8.2, 87, -2), 9.0), ((9.4, 87, -26), 8.6), ((10.2, 86, -45), 7.6)], 2.), 3.)
    d = um(d, chaine(q, [((10.2, 85, -46.5), 7.3), ((10.6, 66, -45), 6.8), ((11, 50, -43.5), 6.6)], 2.), 2.)
    return np.maximum(d + plis(p, .4, .28) + .4 * np.sin(p[..., 2] * .8 + p[..., 0] * .3) * np.exp(-((p[..., 2] + 8) / 7) ** 2), 46.5 - p[..., 1])
bas = lambda f: lambda p: f(p - A((0, 41, -44)))
def capuche(p): q = sym(p); return um(chaine(q, [((0, 143.5, 9.5), 3.6), ((6.5, 144.5, 5.5), 3.4), ((7.6, 143, -2.5), 2.5), ((4.2, 138.5, -9.5), 1.8)], 1.5), 99 + 0 * q[..., 0], .1) + plis(p, .5, .2)
CORPS = {
    'heros-corps': [(Q.haut(0, ''), ROUGE), (capuche, ROUGE), (H.buste, PEAU5), (pantalon, TOILE), (bas(Q.chaussures), (.60, .58, .55)), (bas(Q.semelles), (.66, .65, .62))],
    'voisin-corps': [x for x in Q.CORPS['voisin-corps'] if x[0] not in (Q.pantalon, Q.chaussures)] + [(pantalon, (.20, .165, .12)), (bas(Q.chaussures), (.10, .045, .02))],
}
if __name__ == '__main__':
    o = sys.argv[1]; pt = float(os.environ.get('PAS', .16))
    for n in sys.argv[2:]:
        if n in TETES:
            s = TETES[n]; H.mailler(H.tourne(s), (-10.5, -19.5, -11.5), (10.5, 14.8, 14), pt, lambda P, N: s.couleur(P * A((-1, 1, -1)), N, PEAU5, CHEV5), f'{o}-{n}.bin')
        elif n in CORPS: H.mailler(lambda p, L=CORPS[n]: np.minimum.reduce([f(p) for f, _ in L]), (-28, 40, -66), (28, 152, 17), .5, H.coul(CORPS[n]), f'{o}-{n}.bin')
        elif n == 'manches':
            H.mailler(Q.manche, (-9, -36, -9), (9, 11, 9), .5, lambda P, N: np.tile(A(ROUGE), (len(P), 1)), f'{o}-heros-bras.bin')
            H.mailler(lambda p: np.minimum(Q.manche_avant(p), np.maximum(H.avant(p), p[..., 1] + 23)), (-8, -47, -10), (7, 7, 8), .32, lambda P, N: np.where((Q.manche_avant(P) < np.maximum(H.avant(P), P[:, 1] + 23))[:, None], A(ROUGE), H.coul_membre(P, N) * PEAU5 / H.PEAU), f'{o}-heros-avant.bin')
