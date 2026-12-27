"""Personnages de l'épisode 4, calculés à partir de outils/humain.py : yeux ouverts, expressions, vêtements longs.
python outils/perso4.py public/objets/p4 [heros-peur|heros-calme|heros-ouf|voisin|voisin-parle|heros-corps|voisin-corps|manches ...]
Le globe de l'oeil est une sphère à part (src/objets/Perso4.tsx) : centre (±3.2, -.15, -6.35), rayon 1.42."""
import os, sys
import numpy as np
import humain as H
from humain import A, ell, um, moins, arc, sym, chaine, cap, boite, plis
YX, YY, YZ = H.YX, H.YY, H.YZ

class Tete:
    """haut/bas : ouverture des paupières ; bouche : hauteur d'ouverture ; coin : commissures (+ sourire, - peur) ; front : sourcils levés ; dedans : bout intérieur levé."""
    fossette = True
    def __init__(s, haut=.62, bas=.60, bouche=0., large=2.6, coin=.085, front=0., dedans=0., vieux=False, joues=0., moustache=False):
        s.__dict__.update(locals()); s._t = []
    def lh(s, q): x = q[..., 0] - YX; return YY + s.haut * np.sqrt(np.clip(1 - (x / 1.62) ** 2, 0, 1)) ** .8 + .06 * x
    def lb(s, q): x = q[..., 0] - YX; return YY - s.bas * np.sqrt(np.clip(1 - (x / 1.62) ** 2, 0, 1)) + .06 * x
    def lbouche(s, q): return -6.75 + s.coin * q[..., 0] ** 2 - .10 * np.exp(-(q[..., 0] / .5) ** 2)
    def fente(s, q): return np.maximum(np.maximum(q[..., 1] - s.lh(q), s.lb(q) - q[..., 1]), np.abs(q[..., 0] - YX) - 1.58)
    def visage(s, p):
        q = sym(p); b = s.bouche
        d = um(ell(p, (0, 3.0, -1.6), (7.5, 8.7, 9.3)), ell(p, (0, -1.8, 1.6), (6.5, 8.2, 6.6)), 2.2)
        m = p + A((0, .55 * b, 0)) * np.clip((-6.2 - p[..., 1:2]) / 2.5, 0, 1)          # la mâchoire descend avec la bouche
        qm = sym(m)
        d = um(d, ell(m, (0, -6.8, 2.2), (5.2 + s.joues, 4.3, 5.4)), 2.2)
        d = um(d, chaine(qm, [((5.3, -4.2, -.8), 1.3), ((4.5, -8.0, 1.5), 1.2), ((1.6, -10.0, 5.6), 1.2)], .8), 1.8)
        d = um(d, ell(m, (0, -9.7, 6.5), (1.9, 1.5, 1.6)), 1.3)
        d = um(d, ell(q, (4.15, -2.6, 4.9), (2.2 + s.joues * .4, 1.7, 2.2)), 1.5)
        d = um(d, ell(q, (4.5, -5.4, 3.3), (1.9, 2.9, 2.6)), 2.0)                                                              # joue pleine
        d = um(d, ell(p, (0, 4.6, 4.6), (5.4, 3.8, 3.4)), 2.2)
        d = um(d, arc(q, [(.9, 1.75 + .5 * s.front, 7.45), (2.8, 2.55 + .5 * s.front, 7.05), (4.9, 1.95 + .4 * s.front, 5.4)], (.52, .58, .48)), 1.1)
        d = moins(d, ell(q, (YX - .05, 0, 9.1), (2.05, 1.45, 1.75)), .9)
        g = np.linalg.norm(q - A((YX, YY, YZ)), axis=-1); dx = np.abs(q[..., 0] - YX); av = np.clip((q[..., 2] - 5.6) / .8, 0, 1)
        d = um(d, g - 1.60, .34)
        y = q[..., 1]
        d = d + av * np.clip((2.0 - dx) / .6, 0, 1) * .11 * np.exp(-((y - s.lh(q) - .34) / .10) ** 2)                        # pli de la paupière
        d = d - av * np.clip((1.9 - dx) / .5, 0, 1) * .05 * (np.exp(-((y - s.lb(q) + .16) / .13) ** 2))                      # bourrelet du bas
        d = d + av * np.clip((1.9 - dx) / .8, 0, 1) * (.05 + .05 * s.vieux) * np.exp(-((y - s.lb(q) + .75 + .05 * dx) / .16) ** 2)
        d = np.where(av > 0, np.maximum(d, -np.maximum(np.maximum(s.fente(q), g - 1.95), -(q[..., 2] - YZ + .3))), d)          # ouverture
        if s.front > 0 or s.vieux:                                                                                             # rides du front
            for k in range(3): d = d + (.05 + .05 * s.front) * np.exp(-((p[..., 1] - 4.1 - .85 * k + .035 * p[..., 0] ** 2) / .12) ** 2) * np.clip((4.3 - np.abs(p[..., 0])) / 1.5, 0, 1) * (p[..., 2] > 3)
        for k in (0, 1, 2): d = d + (.03 + .035 * s.vieux) * np.exp(-((y - (.15 - .45 * k) - (.25 - .28 * k) * (q[..., 0] - 5.2)) / .08) ** 2) * np.exp(-((q[..., 0] - 5.75) / .55) ** 2)
        gn = .16 * s.vieux
        n = chaine(p, [((0, 1.2, 7.35), .80), ((0, -1.2, 8.55 + gn), .78 + gn * .5), ((0, -2.9, 9.55 + gn), .92 + gn)], .4)
        n = um(n, ell(p, (0, -3.15, 9.55 + gn), (1.05 + gn, .92 + gn, 1.0)), .4); n = um(n, ell(q, (1.18 + gn, -3.55, 8.35), (.72, .78, 1.05)), .42)
        n = moins(n, cap(q, (.62, -4.6, 8.8), (.72, -3.7, 8.65), .36, .22), .16); d = um(d, n, .75)
        d = moins(d, chaine(q, [((1.95, -3.0, 8.5), .12), ((2.75, -4.6, 8.35), .16), ((3.35, -6.2 - .3 * b, 7.45), .10)], .3), .55)
        d = um(d, ell(q, (3.5, -4.4, 6.3), (1.3, 1.3, 1.2)), 1.1)
        # bouche : lèvres écartées, dents, langue
        d = um(d, ell(p, (0, -6.6 - .25 * b, 6.6), (2.9, 2.0 + .3 * b, 1.7)), .9)
        d = moins(d, cap(p, (0, -4.7, 8.75), (0, -5.6, 8.75), .16, .22), .30)
        L = s.large; c = s.coin; h = lambda x, y: -6.75 + c * x * x + y
        lh = arc(q, [(0, h(0, .37 + .10 * b), 8.12), (.55, h(.55, .50 + .10 * b), 8.15), (L * .62, h(L * .62, .15 + .06 * b), 7.72), (L * 1.04, h(L, -.1 * b), 6.75)], (.40, .43, .36, .10), .2)
        lb = arc(q, [(0, h(0, -.57 - .95 * b), 7.95 - .12 * b), (L * .46, h(L * .46, -.52 - .85 * b), 7.72 - .1 * b), (L * .97, h(L, -.12 * b), 6.85)], (.56, .48, .10), .3)
        d = um(um(d, lh, .22), lb, .24)
        yb = q[..., 1] - s.lbouche(q)
        if b > .05:
            demi = .50 * b * np.sqrt(np.clip(1 - (q[..., 0] / L) ** 2, 0, 1)); cy = -.42 * b
            trou = np.maximum(np.maximum(np.abs(yb - cy) - demi, q[..., 0] - L), 4.6 - q[..., 2])
            d = moins(d, trou, .12)
            ar = 7.35 - .16 * q[..., 0] ** 2                                                                                 # arcade dentaire
            dent = np.maximum(np.maximum(np.abs(q[..., 2] - ar + .35) - .32, q[..., 0] - L * .86), np.abs(yb - .10 + .02 * b) - .52) + .05 * np.exp(-(((q[..., 0] % .82) - .41) / .05) ** 2) * 0 + .06 * np.exp(-((((q[..., 0] + .0) % .80)) / .05) ** 2)
            d = np.minimum(d, dent)
            if b > .8: d = np.minimum(d, ell(p, (0, h(0, -.95 * b - .1), 6.2), (1.7, .55, 1.5)))
        else: d = d + .30 * np.exp(-(yb / .085) ** 2) * np.clip((L + .4 - q[..., 0]) / .5, 0, 1) * np.clip((q[..., 2] - 5.5) / .8, 0, 1)
        if s.fossette: d = moins(d, ell(q, (L + .5, -6.75 + c * (L + .5) ** 2, 7.1), (.20, .28, .25)), .6)
        d = moins(d, cap(m, (-1., -8.45, 8.1), (1., -8.45, 8.1), .30, .30), .5)
        e = q - A((7.1, -1.2, -1.3)); co, si = np.cos(.42), np.sin(.42); e = np.stack([e[..., 0] * co + e[..., 2] * si, e[..., 1] - .12 * e[..., 2], -e[..., 0] * si + e[..., 2] * co], -1)
        o = ell(e, (.55, 0, 0), (.62, 3.0, 1.75)); o = moins(o, ell(e, (1.15, .25, .25), (.55, 2.2, 1.15)), .25)
        o = um(o, arc(e, [(.75, 1.2, -.5), (.8, -.1, -.55), (.75, -1.3, -.1)], (.24, .3, .24)), .2); o = um(o, ell(e, (.6, .0, 1.3), (.3, .55, .35)), .2)
        return um(d, o, .45)
    def sourcils(s, p):
        q = sym(p); x = q[..., 0]; y0 = 2.45 + .85 * s.front + .42 * np.exp(-((x - 4.0) / 1.5) ** 2) - .10 * np.clip(x - 4.6, 0, 9) ** 2 + s.dedans * np.clip((3.4 - x) / 2.3, 0, 1)
        l = (.46 + .12 * s.vieux) * np.clip((x - 1.05) / .5, 0, 1) * np.clip((5.75 - x) / 2.2, 0, 1) ** .6 + 1e-3
        return np.clip(1.25 - np.abs(q[..., 1] - y0) / l, 0, 1) * (q[..., 2] > 3) * (x > 1.05) * (x < 5.75)
    def cils(s, p):
        q = sym(p); d = None
        for i in range(15):
            x = YX - 1.42 + i * .205; X = np.array([[x, 0, 0]], float); y = float(s.lh(X)[0]) + .02; r = 1.62 ** 2 - (x - YX) ** 2 - (y - YY) ** 2; b = A((x, y, YZ + np.sqrt(max(.05, r))))
            c = cap(q, b, b + A(((x - YX) * .22, .26, .42)) * (.75 if s.vieux else 1), .06, .02); d = c if d is None else np.minimum(d, c)
        return d
    def poils_visage(s, p):
        if not s.moustache: return 9 + 0 * p[..., 0]
        q = sym(p); b = s.bouche
        d = arc(q, [(.15, -5.0, 9.15), (1.2, -5.45, 8.95), (2.5, -6.15 + .08 * b, 8.1), (3.5, -6.45, 7.0)], (.62, .66, .50, .14), .3)
        return d + .10 * np.sin(q[..., 0] * 9 + q[..., 1] * 4 + 1.2 * np.sin(q[..., 1] * 3)) + .05 * np.sin(q[..., 0] * 21 + q[..., 1] * 7)
    def chevelure(s, p):
        if not s.vieux: return H.chevelure(p)
        couronne = np.clip(p[..., 1] - 3.6 - .25 * np.clip(-p[..., 2], 0, 9) * .5, -9, 9)                                    # crâne dégarni
        return -um(-um(H.cheveux(p) + .45, H.touffes(p) + .35, .35), -couronne * .8, .6)
    def peau(s, p): f = s.sourcils(p); return um(s.visage(p), H.cou(p), 1.6) - (.10 + .08 * s.vieux) * f * (.4 + .6 * H.poils(p))
    def __call__(s, p): return np.minimum(np.minimum(np.minimum(s.peau(p), s.chevelure(p)), s.cils(p)), s.poils_visage(p))
    def couleur(s, P, N, peau, chev):
        q = sym(P); c = np.tile(peau, (len(P), 1)); b = s.bouche
        def t(o, r, col, k): nonlocal c; w = np.exp(-np.sum(((q - A(o)) / A(r)) ** 2, 1))[:, None] * k; c = c * (1 - w) + c * A(col) * w
        t((4.0, -3.0, 6.5), (2.3, 1.9, 3), (1.14, .72, .66), .65 + .2 * s.vieux); t((0, -3.2, 10), (1.5, 1.3, 2), (1.12, .72, .66), .55 + .3 * s.vieux); t((7.6, -1, -1), (1.2, 3.4, 3), (1.12, .68, .6), .7)
        t((YX, -.3, 7.6), (2.0, 1.3, 1.5), (.94, .76, .74), .45); t((YX, -1.6, 7.2), (1.6, .5, 1.5), (.82, .70, .72), .4); t((0, -9.8, 8), (1.8, 1.2, 2), (1.05, .8, .76), .4)
        f = s.fente(q); bord = np.exp(-(np.clip(f, 0, 9) / .09) ** 2) * (P[:, 2] > 5.4) * (np.abs(q[:, 0] - YX) < 1.75); c = c * (1 - bord[:, None] * A((.35, .58, .60)))
        x = q[:, 0]; yb = P[:, 1] - s.lbouche(q); L = s.large; k = x / L
        hh = np.where(yb > 0, .62 + .06 * b - .75 * k ** 2 + .10 * np.exp(-((x - .6) / .4) ** 2), .98 + .95 * b - (.95 + .95 * b) * k ** 2)
        lev = np.clip((hh - np.abs(yb)) / .16, 0, 1) * (P[:, 2] > 5.6) * (x < L + .1); c = c * (1 - lev[:, None]) + A((.46, .165, .135) if not s.vieux else (.40, .17, .14)) * lev[:, None]
        if b <= .05: c = c * (1 - .75 * (np.exp(-(yb / .07) ** 2) * (x < L + .1) * (P[:, 2] > 5.6)))[:, None]
        else:
            ar = 7.35 - .16 * x ** 2; dent = (np.abs(P[:, 2] - ar + .35) < .40) & (np.abs(yb - .10 + .02 * b) < .60) & (x < L * .86 + .06); prof = np.clip((ar - .6 - P[:, 2]) / .5, 0, 1)
            gum = np.clip((7.1 - .16 * x ** 2 - P[:, 2]) / .4, 0, 1) * (np.abs(yb + .42 * b) < .55 * b + .1) * (x < L); c = c * (1 - gum[:, None]) + A((.10, .018, .014)) * gum[:, None] * (1 - .6 * prof[:, None])
            c[dent] = A((.80, .76, .66)) * (1 - .30 * np.exp(-(((x[dent] % .80)) / .05) ** 2) - .15 * k[dent] ** 2)[:, None]
        bar = np.clip((-5.0 - P[:, 1]) / 1.6, 0, 1) * np.clip((P[:, 1] + 12.5) / 1.5, 0, 1) * np.clip((P[:, 2] + 1) / 3, 0, 1) * (1 - lev) * (np.clip((np.abs(yb + .4 * b) - .5 * b - .3) / .3, 0, 1)); c = c * (1 - bar[:, None] * A((.16, .12, .07)))
        so = (s.sourcils(P) * (.80 + .20 * H.poils(P)))[:, None]; c = c * (1 - so) + chev * 1.2 * so
        pe = s.peau(P); h = np.minimum(s.chevelure(P), s.poils_visage(P)) < pe + .02; tr = (.65 + .7 * (.5 + .5 * np.sin(P[:, 0] * 10.5 + 19 * np.sin(P[:, 2] * .05) + P[:, 1] * .8)) * (.5 + .5 * H.brut(P, 1.1)))
        c[h] = (chev * tr[:, None])[h]; ci = (s.cils(P) < .03) & ~h; c[ci] = A((.02, .012, .008))
        return np.where((h | ci)[:, None], c - 1.0, c)

HEROS = dict()
TETES = {
    'heros-peur': (Tete(haut=.80, bas=.62, bouche=1.25, large=2.55, coin=-.035, front=1.0, dedans=.45), H.PEAU, A((.085, .040, .018))),
    'heros-calme': (Tete(haut=.36, bas=.52, bouche=0, large=2.5, coin=-.012, front=.45, dedans=.25), H.PEAU, A((.085, .040, .018))),
    'heros-ouf': (Tete(haut=.52, bas=.55, bouche=.62, large=1.45, coin=.0, front=.35, dedans=.3), H.PEAU, A((.085, .040, .018))),
    'voisin': (Tete(haut=.56, bas=.50, bouche=0, large=2.9, coin=.10, front=.45, vieux=True, joues=.5, moustache=True), A((.64, .36, .26)), A((.42, .41, .39))),
    'voisin-parle': (Tete(haut=.60, bas=.50, bouche=1.05, large=2.7, coin=.08, front=.75, vieux=True, joues=.5, moustache=True), A((.64, .36, .26)), A((.42, .41, .39))),
}
# --- corps habillés. Couleurs : R < .7 partout (le motif rayé de l'épisode 3 ne s'applique pas)
def haut(ventre, col):
    def f(p):
        d = um(boite(p, (0, 112, 0), (17.4, 30, 11.2), 8.5), ell(p, (0, 128, -2), (17.8, 13, 11.4)), 5.); d = um(d, cap(sym(p), (3, 141.5, 1.5), (16.5, 138.5, .5), 6.6, 6.8), 5.)
        d = d + (0 if ventre else 2.0) * np.clip((124 - p[..., 1]) / 22, 0, 1) * np.clip((np.abs(p[..., 0]) - 4) / 8, 0, 1)
        if ventre: d = um(d, ell(p, (0, 104, -5.5), (15.5, 17, 12.5)), 6.)
        q = sym(p); d = um(d, cap(q, (15, 138, .5), (19.5, 135.5, .5), 7.0, 6.6), 3.)
        d = d + plis(p, .30, .42) * np.clip((134 - p[..., 1]) / 22, .1, 1) + .35 * np.sin((q[..., 0] * .9 + p[..., 1] * .75) * .8) * np.exp(-(((q[..., 0] - 15) / 5) ** 2 + ((p[..., 1] - 127) / 9) ** 2))
        b = np.exp(-((p[..., 1] - 90) / 2.6) ** 2); d = d + .55 * np.exp(-((p[..., 1] - 93.2) / .5) ** 2) - .25 * b + .10 * b * np.sin(np.arctan2(p[..., 2], p[..., 0]) * 90)   # bord-côte
        d = -um(-d, p[..., 1] - 86.8, 1.5); enc = ell(p, (0, 148.5, -2.6), (8.0, 7.6, 9.2)); d = moins(d, enc, .5)
        d = um(d, -um(1.05 - np.abs(enc), .5 - H.tshirt0(p), .7), .6)
        if col == 'gilet':                                                                                                    # gilet ouvert sur la chemise, boutons
            v = np.abs(p[..., 0]) - np.clip((p[..., 1] - 110) * .20, .22, 5.2); d = moins(d, np.maximum(v, p[..., 2] + 3), .5)
        return d
    return f
def boutons(p):
    d = None
    for y in (94, 100.5, 107): z = -17.6 if y > 100 else -16.6; c = ell(p, (1.7, y, z), (.75, .75, .5)); d = c if d is None else np.minimum(d, c)
    return d
def pantalon(p):
    d = boite(p, (0, 88, 0), (15.2, 10, 9.6), 8)
    for s in (-1, 1): d = um(d, chaine(p, [((s * 7.6, 84, 0), 8.9), ((s * 9.8, 52, -.6), 8.2), ((s * 10.8, 26, .6), 7.0), ((s * 11.2, 9, .8), 6.6)], 2.), 2.5)
    d = d + plis(p, .4, .30) + .45 * np.sin(p[..., 1] * .75 + 1.3 * np.sin(p[..., 0] * .5)) * np.exp(-((p[..., 1] - 13) / 7) ** 2) + .3 * np.sin(p[..., 1] * .9 + p[..., 0] * .3) * np.exp(-((p[..., 1] - 50) / 7) ** 2)
    return np.maximum(np.maximum(d, 5.2 - p[..., 1]), -np.minimum(*[cap(p, (s * 11.2, 0, .8), (s * 11.2, 7, .8), 5.6, 5.6) for s in (-1, 1)]))
def chaussures(p):
    d = None
    for s in (-1, 1):
        j = um(cap(p, (s * 11.2, 5.4, 3.2), (s * 11.8, 4.6, -7), 4.5, 4.3), ell(p, (s * 12.3, 4.2, -13.5), (5.0, 3.9, 6.8)), 2.5); j = um(j, cap(p, (s * 11.2, 5, 2), (s * 11.2, 10, 1.6), 4.4, 4.2), 1.5); d = j if d is None else np.minimum(d, j)
    return np.maximum(d, 1.9 - p[..., 1])
def semelles(p):
    d = None
    for s in (-1, 1): j = um(cap(p, (s * 11.2, 1.2, 3.4), (s * 11.8, 1.2, -7), 4.9, 4.8), ell(p, (s * 12.3, 1.2, -13.5), (5.4, 9, 7.3)), 2.5); d = j if d is None else np.minimum(d, j)
    return np.maximum(np.maximum(d, .1 - p[..., 1]), p[..., 1] - 2.3)
def chemise(p):
    d = um(boite(p, (0, 124, .2), (14, 21, 9.8), 7), ell(p, (0, 104, -4.9), (14.6, 16, 12.0)), 5.)
    return np.maximum(d, np.abs(p[..., 0]) - np.clip((p[..., 1] - 110) * .20, .22, 5.2) - .5)                               # rien ne dépasse du gilet
def col(p):
    q = sym(p); e = ell(p, (0, 146.0, -1.0), (7.4, 4.6, 7.6)); a = np.maximum(np.abs(e) - .35, np.abs(p[..., 1] - 144.6) - 1.7)
    return um(a, ell(q, (3.5, 142.3, -9.0), (2.5, 1.5, .75)), .5)                                                          # pointes du col
def noeud(p): q = sym(p); return um(ell(q, (2.3, 142.9, -9.9), (2.1, 1.5, .9)), ell(p, (0, 142.9, -10.2), (.9, .95, 1.0)), .25)
OCRE, JEAN = (.62, .30, .045), (.060, .115, .215)
CORPS = {
    'heros-corps': [(haut(0, ''), OCRE), (H.buste, H.PEAU), (pantalon, JEAN), (chaussures, (.62, .60, .56)), (semelles, (.66, .65, .62))],
    'voisin-corps': [(haut(1, 'gilet'), (.26, .035, .045)), (H.buste, A((.64, .36, .26))), (chemise, (.50, .57, .66)), (col, (.50, .57, .66)), (noeud, (.03, .10, .085)), (boutons, (.10, .05, .02)), (pantalon, (.20, .165, .12)), (chaussures, (.10, .045, .02)), (semelles, (.03, .02, .015))],
}
def manche(p): return um(chaine(p, [((0, 1.5, 0), 6.2), ((.2, -10, -.2), 5.4), ((0, -20, 0), 5.0), ((0, -28.5, 0), 4.95)], 2.5), ell(p, (0, -2, 0), (6.3, 6, 6.3)), 2.) + plis(p, .6, .28)
def manche_avant(p):
    d = chaine(p, [((0, .3, 0), 4.7), ((0, -7, 0), 4.7), ((0, -17, 0), 3.9), ((0, -24, 0), 3.5)], 2.) + .30 * np.sin(p[..., 1] * 1.1 + 1.4 * np.sin(p[..., 2] * .5)) * np.exp(-((p[..., 1] + 7) / 5) ** 2) + .30 * np.sin(p[..., 1] * 1.3 + p[..., 0] * .5) * np.exp(-((p[..., 1] + 19) / 3) ** 2)
    d = d + .06 * np.sin(np.arctan2(p[..., 2], p[..., 0]) * 40) * (p[..., 1] < -22.5)
    return np.maximum(d, -27.0 - p[..., 1])
def main_fermee(p):
    """Main qui serre une barre horizontale (axe z) : la barre passe à (-2.2, -35.5), rayon 1.9."""
    d = chaine(p, [((0, -20, 0), 2.6), ((0, -26, 0), 2.45)], 1.); d = um(d, boite(p, (.7, -31.8, 0), (1.5, 4.4, 4.2), 1.4), 2.0)
    for i, z in enumerate((-3.0, -1.0, 1.0, 2.85)):
        r = (.95, .99, .94, .84)[i]; R = 1.9 + r - .08; c = (-2.2, -35.5)
        d = um(d, chaine(p, [((c[0] + R * np.cos(a), c[1] + R * np.sin(a), z), r * k) for a, k in ((.55, 1.06), (-.5, 1.03), (-1.45, 1.), (-2.35, .95), (-3.2, .85))], .2), .35)
    return um(d, chaine(p, [((-.2, -29.2, -3.0), 1.7), ((-2.6, -31.4, -4.0), 1.25), ((-4.6, -33.2, -3.4), 1.0), ((-5.3, -35.0, -2.5), .85)], .4), .8)
# --- foule de 1854 : manteau, robe, tête, bras levés ; couleurs claires, teintées ensuite une par une
def bras_foule(p, leve):
    d = None
    for s in (-1, 1): c = chaine(p, [((s * 19, 136, 0), 6.2), ((s * 27, 156, -3), 5.2), ((s * 23, 180, -6), 4.4)] if leve else [((s * 19, 136, 0), 6.2), ((s * 23, 110, 1), 5.4), ((s * 21.5, 86, -5), 4.4)], 2.); d = c if d is None else np.minimum(d, c)
    return d
def mains_foule(p, leve):
    d = None
    for s in (-1, 1): c = ell(p, (s * 22.5, 189, -7) if leve else (s * 21, 78, -7), (4.0, 7.5, 3.2)); d = c if d is None else np.minimum(d, c)
    return d
def manteau(leve):
    def f(p):
        d = um(boite(p, (0, 112, 0), (17, 30, 11), 8.5), cap(sym(p), (3, 141.5, 1.5), (16.5, 138.5, .5), 6.4, 6.6), 5.)
        h = np.clip((95 - p[..., 1]) / 45, 0, 1); j = ell(p * A((1, 0, 1)) , (0, 0, 0), (17.5, 1e3, 12.5)) - 5.5 * h - .9 * h * np.sin(np.arctan2(p[..., 2], p[..., 0]) * 9); d = um(d, np.maximum(j * .8, np.abs(p[..., 1] - 76) - 26), 2.5)
        d = um(d, bras_foule(p, leve), 2.5) + plis(p, .5, .25); v = np.abs(p[..., 0]) - np.clip((p[..., 1] - 108) * .20, .1, 5.5)
        return moins(moins(d, np.maximum(v, p[..., 2] + 3), .6), ell(p, (0, 148, -2), (7.6, 7.2, 8.4)), .5)
    return f
def plastron(p): return np.maximum(np.maximum(boite(p, (0, 122, .4), (13, 20, 10.2), 7), np.abs(p[..., 0]) - 6.5), p[..., 2] + 2)
def cravate(p): return um(ell(p, (0, 141.5, -9.6), (3.4, 1.8, 1.4)), ell(p, (0, 137, -10.2), (1.9, 4.5, 1.0)), .6)
def jambes(p): return np.minimum.reduce([cap(p, (s * 8.5, 82, 0), (s * 9.5, 8, 0), 8.2, 6.6) for s in (-1, 1)])
def bottes(p): return np.minimum.reduce([um(ell(p, (s * 10.5, 3.6, -5), (5, 4, 12.5)), cap(p, (s * 9.5, 4, 1), (s * 9.5, 13, 1), 5, 5), 2.) for s in (-1, 1)])
def robe(leve):
    def f(p):
        r = np.hypot(p[..., 0], p[..., 2]); a = np.arctan2(p[..., 2], p[..., 0]); u = np.clip((100 - p[..., 1]) / 98, 0, 1)
        j = (r - (12.5 + 27 * u ** .62) - (.4 + 1.5 * u) * np.sin(a * 17 + 2 * np.sin(a * 3)) * u) * .72; j = np.maximum(j, np.maximum(p[..., 1] - 102, 1.5 - p[..., 1]))
        b = um(boite(p, (0, 118, 0), (12.5, 22, 9.5), 7.5), cap(sym(p), (3, 139, 1), (15, 135.5, .5), 5.4, 5.6), 4.); b = um(b, ell(p, (0, 121, -4.5), (11.5, 9, 7.5)), 4.)
        return moins(um(um(j, b, 3.), bras_foule(p, leve), 2.), ell(p, (0, 148, -2), (7.2, 9., 8.4)), .5) + plis(p, .35, .25)
    return f
FOULE = {f'f-{n}{"-leve" if l else ""}': [(f(l), (.85, .85, .85)), (lambda p, l=l: mains_foule(p, l), (.95, .60, .46))] + x for l in (0, 1) for n, f, x in (('manteau', manteau, [(plastron, (1.05, .93, .88)), (cravate, (.10, .09, .12)), (jambes, (.42, .40, .38)), (bottes, (.07, .05, .04))]), ('robe', robe, []))}
TETES['f-tete'] = (Tete(haut=.80, bas=.58, bouche=1.0, large=2.4, coin=.03, front=.8), H.PEAU, A((.085, .040, .018)))
if __name__ == '__main__':
    o = sys.argv[1]; pt = float(os.environ.get('PAS', .16)); T = lambda f: H.tourne(f)
    for n in sys.argv[2:]:
        if n in TETES:
            s, pe, ch = TETES[n]; H.mailler(T(s), (-10.5, -19.5, -11.5), (10.5, 14.8, 14), pt, lambda P, N: s.couleur(P * A((-1, 1, -1)), N, pe, ch), f'{o}-{n}.bin')
        elif n in FOULE: H.mailler(lambda p, L=FOULE[n]: np.minimum.reduce([f(p) for f, _ in L]), (-44, -1, -44), (44, 200, 44), 1.15, H.coul(FOULE[n]), f'{o}-{n}.bin')
        elif n == 'o-poing': H.mailler(lambda p: np.minimum(manche_avant(p), np.maximum(main_fermee(p), p[..., 1] + 23)), (-9, -43, -9), (7, 7, 9), .30, lambda P, N: np.where((manche_avant(P) < np.maximum(main_fermee(P), P[:, 1] + 23))[:, None], A((.62, .58, .50)), H.PEAU * A((1.03, .92, .88))), f'{o}-{n}.bin')
        elif n in CORPS: H.mailler(lambda p, L=CORPS[n]: np.minimum.reduce([f(p) for f, _ in L]), (-28, -1, -24), (28, 152, 17), .45, H.coul(CORPS[n]), f'{o}-{n}.bin')
        elif n == 'manches':
            for k, c, pe in (('heros', OCRE, H.PEAU), ('voisin', (.26, .035, .045), A((.64, .36, .26)))):
                H.mailler(manche, (-9, -36, -9), (9, 11, 9), .5, lambda P, N: np.tile(A(c), (len(P), 1)), f'{o}-{k}-bras.bin')
                H.mailler(lambda p: np.minimum(manche_avant(p), np.maximum(H.avant(p), p[..., 1] + 23)), (-8, -47, -10), (7, 7, 8), .32, lambda P, N, c=c, pe=pe: np.where((manche_avant(P) < np.maximum(H.avant(P), P[:, 1] + 23))[:, None], A(c), H.coul_membre(P, N) * pe / H.PEAU), f'{o}-{k}-avant.bin')
            H.mailler(lambda p: np.minimum(manche_avant(p), np.maximum(main_fermee(p), p[..., 1] + 23)), (-9, -43, -9), (7, 7, 9), .30, lambda P, N: np.where((manche_avant(P) < np.maximum(main_fermee(P), P[:, 1] + 23))[:, None], A(OCRE), H.PEAU * A((1.03, .92, .88))), f'{o}-heros-poing.bin')
