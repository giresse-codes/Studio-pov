"""Héros de l'épisode 7 (debout, chemise à fleurs de vacances, moustache), à partir de outils/perso4.py.
python outils/perso7.py public/objets/p7 [joie|tombe|degout|blase|calme|respire|malin|corps|manches ...]"""
import os, sys
import numpy as np
import humain as H, perso4 as Q
from humain import A, ell, um, sym
PEAU7, CHEV7, TOILE, CREME = A((.56, .315, .205)), A((.075, .034, .015)), (.42, .345, .23), A((.80, .70, .52))
CORAIL, FEUILLE = A((.62, .095, .045)), A((.05, .20, .13))
class Tete7(Q.Tete):
    ferme = False; fossette = False
    def poils_visage(s, p):                                                     # moustache fine, la bouche reste visible
        q = sym(p); b = s.bouche
        d = H.arc(q, [(.15, -4.85, 9.10), (1.2, -5.20, 8.90), (2.4, -5.62 + .06 * b, 8.0), (3.4, -5.75, 7.0)], (.40, .46, .36, .10), .3)
        return d + .07 * np.sin(q[..., 0] * 9 + q[..., 1] * 4 + 1.2 * np.sin(q[..., 1] * 3)) + .04 * np.sin(q[..., 0] * 21 + q[..., 1] * 7)
    def cils(s, p):
        if not s.ferme: return super().cils(p)
        q = sym(p); d = None                                                    # paupières closes
        for i in range(15):
            x = Q.YX - 1.42 + i * .205; X = A([[x, 0, 0]]); y = float(s.lh(X)[0]); r = 1.62 ** 2 - (x - Q.YX) ** 2 - (y - Q.YY) ** 2; b = A((x, y, Q.YZ + np.sqrt(max(.05, r))))
            c = Q.cap(q, b, b + A(((x - Q.YX) * .2, -.30, .40)), .06, .02); d = c if d is None else np.minimum(d, c)
        return d
def T(ferme=False, **o): t = Tete7(moustache=True, **o); t.ferme = ferme; return t
TETES = dict(
    joie=T(haut=.52, bas=.36, bouche=1.0, large=3.4, coin=.165, front=.55, joues=.45),
    tombe=T(haut=.88, bas=.62, bouche=.35, large=2.0, coin=-.02, front=.95, dedans=.25),
    degout=T(haut=.28, bas=.26, bouche=.42, large=2.7, coin=-.075, front=.10, dedans=-.15, joues=.35),
    blase=T(haut=.33, bas=.48, bouche=0, large=2.5, coin=-.028, front=.25),
    calme=T(haut=.54, bas=.52, bouche=0, large=2.6, coin=.045, front=.15),
    respire=T(True, haut=-.42, bas=.52, bouche=0, large=2.9, coin=.115, front=.35, joues=.2),
    malin=T(haut=.44, bas=.42, bouche=.30, large=2.9, coin=.120, front=.5, joues=.3))
def fondu(c, d, teinte, w=.35): k = np.clip(.5 - d / w, 0, 1)[:, None]; return c * (1 - k) + A(teinte) * k          # bord adouci : pas de marches d'escalier
def fleurs(P):
    """Couleur de la chemise : fleurs crème à cinq pétales et feuilles sur fond corail, posées sur un cylindre."""
    a = np.arctan2(P[:, 0], -P[:, 2]) * 13.5; u = np.stack([a, P[:, 1]], -1); c = np.tile(CORAIL, (len(P), 1)); g = np.random.default_rng(4)
    for i in range(-5, 6):
        for j in range(-6, 26):
            o = A((i * 10.5 + (j % 2) * 5.2, j * 9.0 - 20)) + g.uniform(-1.6, 1.6, 2); r0 = g.uniform(3.0, 3.9); th = g.uniform(0, 6.28); d = u - o; r = np.hypot(*d.T); k = np.arctan2(d[:, 1], d[:, 0]) + th
            z = r < 7.5; c[z] = fondu(fondu(fondu(c[z], np.maximum(np.abs(np.sin(k[z] + .6)) * r[z] - 1.0, r[z] - r0 * 1.55), FEUILLE), r[z] - r0 * (.62 + .38 * np.abs(np.cos(k[z] * 2.5))), CREME), r[z] - .85, (.80, .36, .03))
    return c
def col(p): e = ell(p, (0, 146.0, -1.0), (7.8, 4.6, 8.0)); return np.maximum(np.abs(e) - .35, np.abs(p[..., 1] - 144.2) - 1.6)
CORPS = [(Q.haut(0, ''), CORAIL), (col, CORAIL * 1.12), (H.buste, PEAU7), (Q.pantalon, TOILE), (Q.chaussures, (.62, .60, .56)), (Q.semelles, (.66, .65, .62))]
def bras(p): return np.minimum(np.maximum(Q.manche(p) - .25, -19.5 - p[..., 1]), H.bras(p))
def c_bras(P, N): f = fleurs(P * A((1, 1, 1)) + A((0, 60, 0))); return np.where((np.maximum(Q.manche(P) - .25, -19.5 - P[:, 1]) < H.bras(P))[:, None], f, PEAU7)
def poing(p): return np.minimum(np.maximum(H.avant(p), -24 - p[..., 1]), np.maximum(Q.main_fermee(p), p[..., 1] + 22))
if __name__ == '__main__':
    o = sys.argv[1]; pt = float(os.environ.get('PAS', .16)); cc = H.coul(CORPS)
    def coul(P, N): c = cc(P, N); k = np.all(np.isclose(c, CORAIL), -1); c = c.copy(); c[k] = fleurs(P[k]); return c
    for n in sys.argv[2:]:
        if n in TETES: s = TETES[n]; H.mailler(H.tourne(s), (-10.5, -19.5, -12.5), (10.5, 14.8, 14), pt, lambda P, N: s.couleur(P * A((-1, 1, -1)), N, PEAU7, CHEV7), f'{o}-{n}.bin')
        elif n == 'corps': H.mailler(lambda p: np.minimum.reduce([f(p) for f, _ in CORPS]), (-28, -1, -24), (28, 152, 17), .30, coul, f'{o}-corps.bin')
        elif n == 'manches':
            H.mailler(bras, (-9, -36, -9), (9, 11, 9), .28, c_bras, f'{o}-bras.bin'); H.mailler(H.avant, (-7, -47, -10), (7, 6, 8), .30, lambda P, N: H.coul_membre(P, N) * PEAU7 / H.PEAU, f'{o}-avant.bin')
            H.mailler(poing, (-9, -43, -9), (7, 7, 9), .30, lambda P, N: np.tile(PEAU7, (len(P), 1)) * A((1.03, .94, .92)), f'{o}-poing.bin')
