"""Personnage de l'épisode 3, calculé (aucun modèle externe) : tête détaillée, corps, bras, jambes. Unités : cm ; il regarde vers -z.
python outils/humain.py public/objets/humain [tete|corps|membres]"""
import sys
import numpy as np
from mains import cap, boite, um, chaine, mailler
A = lambda v: np.array(v, float)
def ell(p, c, r):
    r = A(r); q = p - A(c); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / r ** 2, axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def moins(d, c, k): return -um(-d, c, k)          # soustraction adoucie
def arc(p, pts, r, k=.2): return chaine(p, [(A(q), a) for q, a in zip(pts, r)], k)
def sym(p): q = p.copy(); q[..., 0] = np.abs(q[..., 0]); return q
def brut(p, f, g=0.): return np.sin(p[..., 0] * f + g) * np.sin(p[..., 1] * f * 1.13 + 1.7 * np.sin(p[..., 2] * f * .6)) * np.sin(p[..., 2] * f * .93 + 2 + g)

# --- tête : repère du sculpteur, visage vers +z, yeux à y=0, menton à -11
YX, YY, YZ = 3.2, -.15, 6.35
def ligne_oeil(q): x = q[..., 0] - YX; return YY - .62 + .115 * x * x + .05 * x   # paupière fermée, courbe vers le bas
def ligne_bouche(q): return -6.75 + .085 * q[..., 0] ** 2 - .10 * np.exp(-(q[..., 0] / .5) ** 2)     # sourire
def visage(p):
    q = sym(p)
    d = um(ell(p, (0, 3.0, -1.6), (7.5, 8.7, 9.3)), ell(p, (0, -1.8, 1.6), (6.5, 8.2, 6.6)), 2.2)
    d = um(d, ell(p, (0, -6.8, 2.2), (5.2, 4.3, 5.4)), 2.2)                              # mâchoire
    d = um(d, chaine(q, [((5.3, -4.2, -.8), 1.3), ((4.5, -8.0, 1.5), 1.2), ((1.6, -10.0, 5.6), 1.2)], .8), 1.8)
    d = um(d, ell(p, (0, -9.7, 6.5), (1.9, 1.5, 1.6)), 1.3)                              # menton
    d = um(d, ell(q, (4.15, -2.6, 4.9), (2.2, 1.7, 2.2)), 1.5)                             # pommettes
    d = um(d, ell(p, (0, 4.6, 4.6), (5.4, 3.8, 3.4)), 2.2)                               # front
    d = um(d, arc(q, [(.9, 1.55, 7.6), (2.8, 2.35, 7.25), (4.9, 1.75, 5.5)], (.55, .62, .5)), 1.1)  # arcades
    d = moins(d, ell(q, (YX - .05, -.05, 9.1), (2.05, 1.35, 1.75)), .9)                    # orbites
    o = np.linalg.norm(q - A((YX, YY, YZ)), axis=-1) - 1.52                                 # globe sous la paupière
    d = um(d, o, .38)
    dx = np.abs(q[..., 0] - YX); m = np.clip((1.72 - dx) / .5, 0, 1); y = q[..., 1] - ligne_oeil(q)
    dv = np.clip((q[..., 2] - 5.6) / .8, 0, 1)
    d = d + dv * m * (.12 * np.exp(-(y / .085) ** 2) - .05 * np.exp(-((y - .22) / .16) ** 2))   # fente et bord de paupière
    d = d + dv * np.clip((2.0 - dx) / .6, 0, 1) * .10 * np.exp(-((q[..., 1] - 1.0 + .10 * (q[..., 0] - YX) ** 2) / .12) ** 2)  # pli du haut
    d = d + dv * np.clip((1.9 - dx) / .8, 0, 1) * .045 * np.exp(-((q[..., 1] + 1.75 - .10 * (q[..., 0] - YX) ** 2) / .16) ** 2)  # cerne
    for k in (0, 1, 2): d = d + .05 * np.exp(-((q[..., 1] - (.15 - .45 * k) - (.25 - .28 * k) * (q[..., 0] - 5.2)) / .08) ** 2) * np.exp(-((q[..., 0] - 5.75) / .55) ** 2)  # pattes d'oie
    # nez
    n = chaine(p, [((0, 1.2, 7.35), .80), ((0, -1.2, 8.55), .78), ((0, -2.9, 9.55), .92)], .4)
    n = um(n, ell(p, (0, -3.15, 9.55), (1.05, .92, 1.0)), .4); n = um(n, ell(q, (1.18, -3.55, 8.35), (.72, .78, 1.05)), .42)
    n = moins(n, cap(q, (.62, -4.6, 8.8), (.72, -3.7, 8.65), .36, .22), .16)
    d = um(d, n, .75)
    d = moins(d, chaine(q, [((1.95, -3.0, 8.5), .12), ((2.75, -4.6, 8.35), .16), ((3.35, -6.2, 7.45), .10)], .3), .55)   # sillon du sourire
    d = um(d, ell(q, (3.5, -4.4, 6.3), (1.3, 1.3, 1.2)), 1.1)                              # joues relevées
    # bouche
    d = um(d, ell(p, (0, -6.6, 6.6), (2.9, 2.0, 1.7)), .9)
    d = moins(d, cap(p, (0, -4.7, 8.75), (0, -5.6, 8.75), .16, .22), .30)
    lh = arc(q, [(0, -6.36, 8.12), (.55, -6.22, 8.15), (1.6, -6.38, 7.72), (2.7, -6.18, 6.75)], (.40, .43, .36, .10), .2)
    lb = arc(q, [(0, -7.32, 7.95), (1.2, -7.18, 7.72), (2.5, -6.40, 6.85)], (.56, .48, .10), .3)
    d = um(um(d, lh, .22), lb, .24)
    yb = q[..., 1] - ligne_bouche(q); d = d + .30 * np.exp(-(yb / .085) ** 2) * np.clip((3.0 - q[..., 0]) / .5, 0, 1) * np.clip((q[..., 2] - 5.5) / .8, 0, 1)
    d = moins(d, ell(q, (3.15, -6.0, 7.1), (.32, .42, .4)), .35)                          # commissures
    d = moins(d, cap(p, (-1., -8.45, 8.1), (1., -8.45, 8.1), .30, .30), .5)
    # oreilles
    e = q - A((7.1, -1.2, -1.3)); c, s = np.cos(.42), np.sin(.42); e = np.stack([e[..., 0] * c + e[..., 2] * s, e[..., 1] - .12 * e[..., 2], -e[..., 0] * s + e[..., 2] * c], -1)
    o = ell(e, (.55, 0, 0), (.62, 3.0, 1.75)); o = moins(o, ell(e, (1.15, .25, .25), (.55, 2.2, 1.15)), .25)
    o = um(o, arc(e, [(.75, 1.2, -.5), (.8, -.1, -.55), (.75, -1.3, -.1)], (.24, .3, .24)), .2); o = um(o, ell(e, (.6, .0, 1.3), (.3, .55, .35)), .2)
    d = um(d, o, .45)
    return d
def cou(p):
    d = um(cap(p, (0, -6, -2.6), (0, -21, -4.2), 4.6, 5.3), cap(p, (0, -7.5, .2), (0, -17, -1.6), 3.5, 3.6), 2.)
    q = sym(p); return um(d, cap(q, (4.9, -5, -2.4), (1.2, -18.6, 1.2), 1.0, .85), 1.4)
def naissance(p):  # ligne d'implantation : > 0 sous les cheveux
    x = np.abs(p[..., 0]); av = p[..., 1] - 6.7 + .055 * x * x - .55 * np.sin(p[..., 0] * 1.3 + 1)
    cote = (-p[..., 2] + 2.9) + .22 * (p[..., 1] - 2)
    rouf = p[..., 1] + .9 + np.clip(-p[..., 2] - .2, 0, 9) * 1.5 - np.clip(p[..., 2] - 2.2, 0, 9) * .8
    return np.minimum(np.maximum(cote, av), np.minimum(rouf, p[..., 1] + 7.5 + .15 * p[..., 2]))
def cheveux(p):
    fl = p[..., 0] * .95 + 2.0 * np.sin(p[..., 2] * .30 + p[..., 1] * .22); v = np.clip((p[..., 1] + 1) / 7, .25, 1)
    ep = .30 + 1.15 * v + .30 * v * np.sin(fl * 1.15 + 1.2 * np.sin(p[..., 1] * .5 + p[..., 2] * .35)) + .20 * np.sin(fl * 3.7 + p[..., 2] * .5) + .07 * np.sin(fl * 11 + p[..., 2] * .9 + 2 * np.sin(p[..., 1]))
    d = um(ell(p, (0, 3.0, -1.6), (7.5, 8.7, 9.3)), ell(p, (0, -1.8, 1.0), (6.7, 8.2, 6.0)), 2.2) - ep
    return um(np.maximum(d, -naissance(p) * .55 - .1), 99 + 0 * d, .1)
def _touffes():
    g = np.random.default_rng(12); C, R = A((0, 3.0, -1.6)), A((7.5, 8.7, 9.3)); L = []
    def pose(q, h): n = q / np.linalg.norm(q); return C + n * R + n * h
    for i in range(130):
        y = g.uniform(-.05, 1); a = g.uniform(0, 2 * np.pi); s_ = np.sqrt(max(0, 1 - y * y)); q = A((s_ * np.cos(a), y, s_ * np.sin(a)))
        if naissance(pose(q, 0)[None])[0] < .5: continue
        part = A((-.30, .75, .45)); f = q - part; f[2] -= .45; f = f - q * (f @ q); f /= np.linalg.norm(f) + 1e-6; b = np.cross(q, f); w = g.uniform(-.5, .5); l = g.uniform(.42, .72) * (.6 + .4 * y); h = .6 + 1.1 * max(0, y)
        pts = [pose(q + f * l * k + b * w * np.sin(k * 2.6) * .35 - A((0, 1, 0)) * .10 * k * k, z) for k, z in ((0, h * .35), (.33, h * 1.15), (.66, h * 1.25), (1, h * (.8 + g.uniform(0, .7))))]
        L.append((pts, (.75 * h ** .3, 1.0 * h ** .3, .72, .10)))
    return L
_T = []
def touffes(p):
    if not _T: _T.extend(_touffes())
    d = np.full(p.shape[:-1], 9.)
    for pts, r in _T:
        Q = A(pts); k = np.all((p > Q.min(0) - 2.2) & (p < Q.max(0) + 2.2), -1)
        if k.any(): d[k] = np.minimum(d[k], arc(p[k], pts, r, .3))
    return d + .06 * np.sin(p[..., 0] * 8 + 3 * np.sin(p[..., 2] * .8)) + .05 * np.sin(p[..., 1] * 9 + p[..., 2] * 5)
MECHES = [[(-3.2, 9.4, 6.4), (-2.4, 7.4, 8.3), (-2.9, 5.2, 8.35)], [(-.6, 9.8, 6.8), (.3, 7.8, 8.75), (.0, 5.9, 8.75)], [(2.4, 9.5, 6.5), (3.5, 7.2, 8.0), (3.3, 5.0, 7.9)], [(-4.6, 8.6, 5.2), (-5.0, 6.2, 6.6), (-5.3, 4.3, 6.35)], [(4.6, 8.8, 5.0), (5.2, 6.8, 6.2), (5.9, 4.6, 5.4)], [(1.1, 9.9, 6.6), (1.7, 8.2, 8.4), (1.5, 6.9, 8.6)]]
def meches(p):
    d = None
    for m in MECHES: c = arc(p, m, (.95, .52, .07), .3); d = c if d is None else np.minimum(d, c)
    return d + .05 * np.sin(p[..., 0] * 9 + p[..., 1])
def chevelure(p): return um(um(cheveux(p), touffes(p), .35), meches(p), .4)
def sourcils(p):  # relief et couleur ; > 0 dans le sourcil
    q = sym(p); x = q[..., 0]; y0 = 2.35 + .42 * np.exp(-((x - 4.0) / 1.5) ** 2) - .10 * np.clip(x - 4.6, 0, 9) ** 2
    l = .46 * np.clip((x - 1.05) / .5, 0, 1) * np.clip((5.75 - x) / 2.2, 0, 1) ** .6 + 1e-3
    return np.clip(1.25 - np.abs(q[..., 1] - y0) / l, 0, 1) * (q[..., 2] > 3) * (x > 1.05) * (x < 5.75)
def poils(p): return .5 + .5 * np.sin(np.abs(p[..., 0]) * 13 - p[..., 1] * 8 + 1.5 * np.sin(p[..., 1] * 5))
def cils(p):
    q = sym(p); y = ligne_oeil(q) - .05; d = None
    for i in range(13):
        x = YX - 1.35 + i * .225; b = A((x, YY - .62 + .115 * (x - YX) ** 2 + .05 * (x - YX) - .02, YZ + np.sqrt(max(.1, 1.56 ** 2 - (x - YX) ** 2 - .4))))
        c = cap(q, b, b + A(((x - YX) * .22, -.30, .42)), .055, .02); d = c if d is None else np.minimum(d, c)
    return d
def peau_tete(p): s = sourcils(p); return um(visage(p), cou(p), 1.6) - .10 * s * (.4 + .6 * poils(p))
def tete(p): return np.minimum(np.minimum(peau_tete(p), chevelure(p)), cils(p))
PEAU, CHEV = A((.60, .335, .225)), A((.030, .017, .010))
def coul_tete(P, N):
    q = sym(P); c = np.tile(PEAU, (len(P), 1))
    def t(o, r, col, k): nonlocal c; w = np.exp(-np.sum(((q - A(o)) / A(r)) ** 2, 1))[:, None] * k; c = c * (1 - w) + c * A(col) * w
    t((4.0, -3.0, 6.5), (2.3, 1.9, 3), (1.14, .70, .64), .75); t((0, -3.2, 10), (1.5, 1.3, 2), (1.12, .70, .64), .65); t((7.6, -1, -1), (1.2, 3.4, 3), (1.12, .68, .6), .7)
    t((YX, -.5, 7.6), (1.9, 1.1, 1.5), (.92, .72, .70), .55); t((YX, -1.6, 7.2), (1.6, .5, 1.5), (.82, .68, .70), .45); t((0, -9.8, 8), (1.8, 1.2, 2), (1.05, .8, .76), .4); t((0, 5, 8), (4, 2.4, 3), (1.05, .90, .86), .5)
    x = q[:, 0]; yb = P[:, 1] - ligne_bouche(q); hh = np.where(yb > 0, .62 - .11 * x ** 2 + .10 * np.exp(-((x - .6) / .4) ** 2), .98 - .135 * x ** 2)
    lev = np.clip((hh - np.abs(yb)) / .16, 0, 1) * (P[:, 2] > 5.6) * (x < 2.85); c = c * (1 - lev[:, None]) + A((.50, .165, .135)) * lev[:, None]
    c = c * (1 - .75 * (np.exp(-(yb / .07) ** 2) * (x < 2.9) * (P[:, 2] > 5.6)))[:, None]
    y = P[:, 1] - ligne_oeil(q); f = np.exp(-(y / .10) ** 2) * (np.abs(x - YX) < 1.65) * (P[:, 2] > 5.4); c = c * (1 - .88 * f)[:, None]
    bar = np.clip((-5.0 - P[:, 1]) / 1.6, 0, 1) * np.clip((P[:, 1] + 12.5) / 1.5, 0, 1) * np.clip((P[:, 2] + 1) / 3, 0, 1) * (1 - lev); bar = np.maximum(bar, .8 * np.exp(-((P[:, 1] + 5.2) / .55) ** 2) * (x < 2.6) * (P[:, 2] > 6) * (1 - lev)); c = c * (1 - bar[:, None] * A((.22, .17, .10)))
    s = (sourcils(P) * (.86 + .14 * poils(P)))[:, None]; c = c * (1 - s) + CHEV * 1.4 * s
    h = chevelure(P) < peau_tete(P) + .02; tr = (.65 + .7 * (.5 + .5 * np.sin(P[:, 0] * 10.5 + 19 * np.sin(P[:, 2] * .05) + P[:, 1] * .8)) * (.5 + .5 * brut(P, 1.1)))
    c[h] = (CHEV * tr[:, None])[h]; k = cils(P) < .03; c[k] = CHEV * .5
    c[h | k] *= -1  # poils : repérés par une couleur négative, matière à part
    return np.where((h | k)[:, None], c - 1.0, c)

# --- corps (pieds à y=0, visage vers -z)
def plis(p, f, a): return a * np.sin(p[..., 1] * f + 2.2 * np.sin(p[..., 0] * .22 + p[..., 2] * .17)) * (.6 + .4 * np.sin(p[..., 0] * .4 + 1))
def tshirt(p):
    d = um(boite(p, (0, 112, 0), (17.0, 30, 10.9), 8.5), ell(p, (0, 128, -2), (17.5, 13, 11.2)), 5.); d = um(d, cap(sym(p), (3, 141.5, 1.5), (16.5, 138.5, .5), 6.4, 6.6), 5.)
    q = sym(p); m = -um(-cap(q, (16, 138, .5), (25.5, 127, .5), 7.4, 7.9), -(q[..., 0] * .67 - (p[..., 1] - 128) * .74 - 16.2), 1.6); d = um(d, m, 3.)
    d = d + plis(p, .30, .45) * np.clip((136 - p[..., 1]) / 22, .1, 1) + .28 * np.sin(p[..., 0] * .5 + p[..., 1] * .35) * np.exp(-((p[..., 1] - 97) / 9) ** 2) + .35 * np.sin((q[..., 0] * .9 + p[..., 1] * .75) * .8) * np.exp(-(((q[..., 0] - 15) / 5) ** 2 + ((p[..., 1] - 129) / 9) ** 2))
    d = d - 1.9 * np.clip((106 - p[..., 1]) / 16, 0, 1); d = -um(-d, p[..., 1] - 86.5 - .5 * np.sin(p[..., 0] * .25), 1.5); enc = ell(p, (0, 148.5, -2.6), (8.0, 7.6, 9.2)); d = moins(d, enc, .5)
    return um(d, -um(.85 - np.abs(enc), .5 - tshirt0(p), .7), .6)
def tshirt0(p): return um(boite(p, (0, 117, 0), (16.5, 25, 10.2), 8.5), um(ell(p, (0, 128, -2), (17.5, 13, 11.2)), cap(sym(p), (3, 141.5, 1.5), (16.5, 138.5, .5), 6.4, 6.6), 5.), 5.)
def buste(p):
    d = um(ell(p, (0, 130, .5), (15.5, 13, 8.8)), cap(p, (0, 137, 1.4), (0, 142.5, 2.0), 6.4, 4.4), 4.5); q = sym(p)
    d = um(d, cap(q, (1.6, 141.2, -5.6), (13, 143.2, -1.6), .95, .8), 1.6); return moins(d, ell(p, (0, 142.4, -8.2), (1.3, 1.4, 1.6)), 1.)
def short(p):
    d = boite(p, (0, 92, 0), (16, 9, 10.2), 8)
    for s in (-1, 1): d = um(d, cap(p, (s * 8.2, 90, 0), (s * 10.2, 56, -.5), 10.2, 10.6), 2.5)
    return np.maximum(d + plis(p, .4, .35), 53 - p[..., 1])
def jambes(p):
    d = None
    for s in (-1, 1):
        j = chaine(p, [((s * 9.5, 62, -.3), 7.6), ((s * 10.2, 49, -1), 5.9), ((s * 10.6, 45, -.8), 5.6), ((s * 11, 32, 1.2), 5.7), ((s * 11.2, 9, 1), 3.6)], 2.)
        j = um(j, chaine(p, [((s * 11.2, 5, 2.5), 3.3), ((s * 11.8, 3.6, -6), 3.2), ((s * 12.4, 2.2, -14), 2.6)], 1.5), 2.)
        for i, x in enumerate((-2.6, -1, .4, 1.7, 2.8)): j = um(j, cap(p, (s * (12.4 + x * .9), 1.7, -14), (s * (12.4 + x * 1.0), 1.4, -18.5 + i * .75), 1.25 - .1 * i, 1.05 - .09 * i), .35)
        d = j if d is None else np.minimum(d, j)
    return np.maximum(d, .1 - p[..., 1])
CORPS = [(tshirt, (.80, .77, .70)), (buste, PEAU), (short, (.055, .085, .13)), (jambes, PEAU)]
def corps(p): return np.minimum.reduce([f(p) for f, _ in CORPS])
def coul(parts):
    def c(P, N):
        k = np.argmin(np.stack([f(P) for f, _ in parts]), 0); return A([q for _, q in parts])[k]
    return c
# --- membres : articulation à l'origine, vers le bas, paume vers -x pour la main de droite
def bras(p): return um(chaine(p, [((0, 2, 0), 5.0), ((.3, -10, -.2), 4.7), ((0, -20, 0), 4.0), ((0, -28, 0), 3.9)], 2.5), ell(p, (0, -12, -1.6), (3.6, 8, 4.0)), 2.)
def avant(p):
    q = p.copy(); q[..., 2] *= .86; d = chaine(q, [((0, 0, 0), 3.9), ((0, -7, 0), 4.2), ((0, -17, 0), 3.1), ((0, -25, 0), 2.45)], 2.)
    d = um(d, boite(p, (0, -31, 0), (1.45, 5.2, 4.1), 1.35), 2.2)                          # paume (plan y-z)
    for i, z in enumerate((-3.1, -1.05, 1.0, 2.9)):
        l = (7.0, 7.9, 7.3, 5.7)[i]; r = (.93, .97, .92, .80)[i]; y0 = (-35.6, -36.1, -35.8, -34.9)[i]
        d = um(d, chaine(p, [((0, y0, z), r * 1.08), ((-.55, y0 - l * .48, z * 1.16), r), ((-1.5, y0 - l * .78, z * 1.24), r * .92), ((-2.4, y0 - l, z * 1.28), r * .82)], .2), .45)
    return um(d, chaine(p, [((-.4, -28.6, -2.8), 1.7), ((-1.4, -32, -5.0), 1.25), ((-2.0, -35.2, -6.2), .98), ((-2.5, -37.6, -6.5), .8)], .4), .9)
def coul_membre(P, N):
    c = np.tile(PEAU, (len(P), 1)); w = np.clip((-P[:, 1] - 34) / 9, 0, 1)[:, None]; c = c * (1 - .5 * w) + c * A((1.08, .80, .74)) * .5 * w
    for y0 in (-39.3, -42.0): c *= (1 - .16 * (N[:, 0] > .2) * np.exp(-((P[:, 1] - y0) / .12) ** 2))[:, None]
    return c
def tourne(f): return lambda p: f(p * A((-1, 1, -1)))
def gouttes():
    """Gouttes de sueur : points posés sur la peau (position, normale, taille)."""
    g = np.random.default_rng(5); r = []
    zones = [((0, 5.0), (4.2, 1.6), 34), ((4.9, 1.0), (1.0, 2.6), 9), ((-4.9, 1.0), (1.0, 2.6), 9), ((0, -5.3), (1.8, .4), 10), ((0, -.6), (.7, 1.6), 6), ((4.2, -4.8), (1.4, 2.0), 7), ((-4.2, -4.8), (1.4, 2.0), 7), ((0, -14.5), (3.6, 3.0), 14)]
    for c, e, n in zones:
        for _ in range(n):
            x, y = c[0] + g.normal() * e[0] * .6, c[1] + g.normal() * e[1] * .6; z = np.linspace(13, -4, 500); P = np.stack([np.full(500, x), np.full(500, y), z], -1); d = peau_tete(P); i = np.argmax(d < 0)
            if d[i] >= 0 or chevelure(P[i:i + 1])[0] < .25 or sourcils(P[i:i + 1])[0] > .1: continue
            n_ = A([(peau_tete(P[i:i + 1] + .05 * u) - peau_tete(P[i:i + 1] - .05 * u))[0] for u in np.eye(3)]); n_ /= np.linalg.norm(n_)
            r.append([*(P[i] * A((-1, 1, -1))), *(n_ * A((-1, 1, -1))), float(.10 + .16 * g.random() ** 2)])
    return r
if __name__ == '__main__':
    o = sys.argv[1]; q = sys.argv[2:] or ['tete', 'corps', 'membres']; pt = float(__import__('os').environ.get('PAS', .13))
    if 'tete' in q:
        mailler(tourne(tete), (-10.5, -19.5, -11.5), (10.5, 14.8, 14), pt, lambda P, N: coul_tete(P * A((-1, 1, -1)), N), o + '-tete.bin')
        import json; json.dump([[round(float(v), 3) for v in g] for g in gouttes()], open(o + '-gouttes.json', 'w'))
    if 'corps' in q: mailler(corps, (-34, -1, -22), (34, 152, 17), .42, coul(CORPS), o + '-corps.bin')
    if 'membres' in q:
        mailler(bras, (-8, -34, -8), (8, 9, 8), .5, lambda P, N: np.tile(PEAU, (len(P), 1)), o + '-bras.bin'); mailler(avant, (-7, -47, -10), (7, 6, 8), .3, coul_membre, o + '-avant.bin')
