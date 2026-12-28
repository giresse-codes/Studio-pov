"""Épisode 8 : visages du voisin (le même qu'aux épisodes 4 et 5), sa main fermée, et la main qui pince une clé (manche bordeaux ou marine).
python outils/perso8.py public/objets/p8 [sur|fronce|surpris|gene|poing|pince-voisin|pince-toi ...]"""
import os, sys
import numpy as np
import humain as H, perso4 as Q, mains as M
from humain import A, um
PEAU8, CHEV8, BORDEAUX, MARINE = A((.64, .36, .26)), A((.42, .41, .39)), (.26, .035, .045), (.035, .075, .17)
def T(**o): t = Q.Tete(vieux=True, moustache=True, joues=.5, **o); t.fossette = False; return t
TETES = dict(
    sur=T(haut=.50, bas=.44, bouche=0, large=3.1, coin=.125, front=.55),
    fronce=T(haut=.36, bas=.40, bouche=0, large=2.5, coin=-.045, front=-.30, dedans=-.55),
    surpris=T(haut=.86, bas=.62, bouche=.75, large=1.9, coin=-.01, front=1.0, dedans=.2),
    gene=T(haut=.62, bas=.46, bouche=.38, large=3.2, coin=.095, front=.85, dedans=.55))
POUCE = [((-.2, -29.2, -2.9), 1.7), ((-1.5, -32.6, -4.75), 1.22), ((-2.7, -35.7, -5.25), 1.0), ((-3.3, -37.9, -5.12), .86)]
def pince(p):
    """La clé passe à (-3.2, -38.6, -4.05), tige vers -y, à plat entre le pouce et l'index."""
    d = H.chaine(p, [((0, -20, 0), 2.6), ((0, -26, 0), 2.45)], 1.); d = um(d, H.boite(p, (.6, -31.6, 0), (1.45, 4.3, 4.0), 1.4), 2.0)
    for i, z in enumerate((-3.0, -1.0, .95, 2.75)):
        r = (.93, .97, .92, .82)[i]; k = (0, .15, .1, -.35)[i]
        d = um(d, H.chaine(p, [((.45, -35.2 - k * .5, z), r * 1.08), ((-1.7, -38.15 - k, z), r * 1.04), ((-4.15, -37.5 - k * .6, z), r * .95), ((-4.15, -35.2, z), r * .86)], .2), .30)
    o = M.ongle(p, POUCE[2][0], POUCE[3][0], .86, (-.25, -.1, -1), .78, .62)
    return um(d, H.chaine(p, POUCE, .35), .55) - .04 * o + .06 * o * (1 - o)
def membre(main):
    return lambda p: np.minimum(Q.manche_avant(p), np.maximum(main(p), p[..., 1] + 23))
def coul(main, tissu, ongles=False):
    def f(P, N):
        c = np.tile(PEAU8 * A((1.02, .94, .92)), (len(P), 1))
        w = np.exp(-(((P - A((-3.4, -38.0, -4.8))) / A((1.6, 1.3, 2))) ** 2).sum(1))[:, None] * .5; c = c * (1 - w) + c * A((1.08, .78, .74)) * w
        for y0 in (-35.3, -35.6, -35.9): c *= (1 - .22 * (N[:, 2] < -.2) * (P[:, 2] < -4.6) * np.exp(-((P[:, 1] - y0) / .05) ** 2))[:, None]
        for x0, y0 in ((-1.9, -38.9), (-1.6, -39.1)): c *= (1 - .15 * np.exp(-((P[:, 0] - x0) / .06) ** 2) * (P[:, 1] < -38.3))[:, None]
        if ongles: n = M.ongle(P, POUCE[2][0], POUCE[3][0], .86, (-.25, -.1, -1), .78, .62) > .55; c[n] = PEAU8 * A((1.30, 1.42, 1.45))
        return np.where((Q.manche_avant(P) < np.maximum(main(P), P[:, 1] + 23))[:, None], A(tissu), c)
    return f
if __name__ == '__main__':
    o = sys.argv[1]
    for n in sys.argv[2:]:
        if n in TETES: s = TETES[n]; H.mailler(H.tourne(s), (-10.5, -19.5, -12.5), (10.5, 14.8, 14), .16, lambda P, N: s.couleur(P * A((-1, 1, -1)), N, PEAU8, CHEV8), f'{o}-{n}.bin')
        elif n == 'poing': H.mailler(membre(Q.main_fermee), (-9, -43, -9), (7, 7, 9), .24, coul(Q.main_fermee, BORDEAUX), f'{o}-poing.bin')
        else: H.mailler(membre(pince), (-9, -43, -9), (7, 7, 9), .17, coul(pince, BORDEAUX if n.endswith('voisin') else MARINE, True), f'{o}-{n}.bin')
