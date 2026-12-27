"""Héros de l'épisode 6 (assis, jogging gris, dégradé bouclé), à partir de outils/perso5.py.
python outils/perso6.py public/objets/p6 [mange|brule|croque|blase|indigne|calme|malin|sourire|corps|manches ...]"""
import os, sys
import numpy as np
import humain as H, perso4 as Q, perso5 as C
from humain import A, ell, um, sym
PEAU6, CHEV6, GRIS, BAS = A((.47, .25, .150)), A((.016, .011, .009)), (.255, .262, .275), (.20, .206, .218)
class Tete6(Q.Tete):
    def chevelure(s, p):                                                        # boucles serrées dessus, côtés rasés de près
        b = np.sin(p[..., 0] * 3.3 + 2.2 * np.sin(p[..., 2] * 1.5)) * np.sin(p[..., 2] * 3.1 + 2 * np.sin(p[..., 0] * 1.4)) + .5 * np.sin(p[..., 0] * 6.5 + p[..., 1] * 3) * np.sin(p[..., 2] * 6.1)
        d = um(ell(p, (0, 3.0, -1.6), (7.5, 8.7, 9.3)), ell(p, (0, -1.8, 1.0), (6.7, 8.2, 6.0)), 2.2)
        v = np.clip((p[..., 1] - 4.2) / 3.6, 0, 1); v = v * v * (3 - 2 * v)
        return np.maximum(d - .16 - (1.75 + .42 * b) * v, -H.naissance(p) * .55 - .1)
E6 = dict(
    mange=dict(haut=.50, bas=.52, bouche=1.2, large=2.2, coin=.0, front=.35),
    brule=dict(haut=.92, bas=.66, bouche=1.40, large=2.5, coin=-.03, front=1.15, dedans=.5),
    croque=dict(haut=.26, bas=.40, bouche=.40, large=2.6, coin=-.045, front=.2, dedans=.35, joues=.35),
    blase=dict(haut=.33, bas=.48, bouche=0, large=2.5, coin=-.028, front=.25),
    indigne=dict(haut=.76, bas=.56, bouche=.85, large=2.4, coin=-.02, front=1.0, dedans=.3),
    calme=dict(haut=.52, bas=.52, bouche=0, large=2.6, coin=.045, front=.15),
    malin=dict(haut=.40, bas=.44, bouche=0, large=2.9, coin=.115, front=.55, joues=.2),
    sourire=dict(haut=.46, bas=.40, bouche=.42, large=3.0, coin=.135, front=.35, joues=.4))
CORPS = [(Q.haut(0, ''), GRIS), (C.capuche, GRIS), (H.buste, PEAU6), (C.pantalon, BAS), (C.bas(Q.chaussures), (.60, .58, .55)), (C.bas(Q.semelles), (.66, .65, .62))]
if __name__ == '__main__':
    o = sys.argv[1]; pt = float(os.environ.get('PAS', .16))
    for n in sys.argv[2:]:
        if n in E6:
            s = Tete6(**E6[n]); H.mailler(H.tourne(s), (-10.5, -19.5, -12.5), (10.5, 15.6, 14), pt, lambda P, N: s.couleur(P * A((-1, 1, -1)), N, PEAU6, CHEV6), f'{o}-{n}.bin')
        elif n == 'corps': H.mailler(lambda p: np.minimum.reduce([f(p) for f, _ in CORPS]), (-28, 40, -66), (28, 152, 17), .5, H.coul(CORPS), f'{o}-corps.bin')
        elif n == 'manches':
            H.mailler(Q.manche, (-9, -36, -9), (9, 11, 9), .5, lambda P, N: np.tile(A(GRIS), (len(P), 1)), f'{o}-bras.bin')
            for k, m in (('avant', H.avant), ('poing', Q.main_fermee)):
                H.mailler(lambda p: np.minimum(Q.manche_avant(p), np.maximum(m(p), p[..., 1] + 23)), (-9, -47, -10), (7, 7, 9), .30, lambda P, N: np.where((Q.manche_avant(P) < np.maximum(m(P), P[:, 1] + 23))[:, None], A(GRIS), H.coul_membre(P, N) * PEAU6 / H.PEAU), f'{o}-{k}.bin')
