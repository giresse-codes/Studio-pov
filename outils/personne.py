"""Passant en 3D, calculé (aucun modèle externe) : corps, bras et avant-bras séparés pour l'animer. Unités : cm, pieds à y=0, dos vers +z.
python outils/personne.py public/objets/personne"""
import sys
import numpy as np
from mains import cap, boite, um, chaine, mailler
A = lambda v: np.array(v, float)
def ell(p, c, r): q = (p - A(c)) / A(r); k = np.linalg.norm(q, axis=-1); return (k - 1) * min(r)
def plis(p, f, a): return a * np.sin(p[..., 1] * f + 2.2 * np.sin(p[..., 0] * .22 + p[..., 2] * .17)) * (.6 + .4 * np.sin(p[..., 0] * .4 + 1))
def jambes(p):
    d = None
    for s, dz in ((-1, -3), (1, 5)):
        j = chaine(p, [((s * 9, 92, 0), 10.2), ((s * 10.5, 50, dz - 2), 7.4), ((s * 12, 9, dz), 6.0)], 1.)
        d = j if d is None else um(d, j, 3.)
    return np.maximum(d + plis(p, .42, .16) + .12 * np.sin(p[..., 1] * 1.1 + p[..., 0] * .8) * np.exp(-((p[..., 1] - 14) / 9) ** 2), -(p[..., 1] - 7))
def chaussures(p):
    d = None
    for s, dz in ((-1, -3), (1, 5)):
        c = um(cap(p, (s * 12, 6, dz + 2), (s * 14, 4.2, dz - 14), 5.4, 4.6), ell(p, (s * 12, 9, dz), (5.6, 5, 6)), 2.)
        d = c if d is None else np.minimum(d, c)
    return np.maximum(d, .2 - p[..., 1])
def veste(p):
    d = boite(p, (0, 116, 0), (17, 25, 10), 8.)
    d = um(d, cap(p, (-17, 139, 0), (17, 139, 0), 7.6, 7.6), 6.); d = um(d, ell(p, (0, 127, 3), (18, 16, 11)), 5.)
    d = d + plis(p, .33, .55) * np.clip((140 - p[..., 1]) / 20, 0, 1)
    return um(d, np.maximum(cap(p, (0, 141, 2), (0, 151, 1), 8.4, 7.6), -cap(p, (0, 146, 1), (0, 158, 0), 6.2, 6.4)), 2.)
def tete(p):
    d = um(ell(p, (0, 166, 0), (7.6, 10.4, 9.2)), cap(p, (0, 142, 1), (0, 158, 1), 5.6, 5.2), 2.)
    d = um(d, ell(p, (0, 159, -4), (5.4, 5, 5.2)), 2.); d = um(d, cap(p, (0, 166, -9), (0, 162.5, -10.4), .9, 1.4), 1.2)
    for s in (-1, 1): d = um(d, ell(p, (s * 7.8, 164, 1), (1.2, 3.2, 2.)), .5)
    return d
def cheveux(p):
    d = ell(p, (0, 168.6, 1.2), (8.9, 10., 10.2)) + .45 * np.sin(p[..., 0] * 1.9 + 1.5 * np.sin(p[..., 1] * .5)) * np.sin(p[..., 2] * .8 + p[..., 1] * .6)
    return np.maximum(d, -np.minimum(np.minimum(p[..., 1] - 158, 30), (p[..., 2] + 5.5) + (p[..., 1] - 172) * .5 + 3))
PARTS = [(jambes, (.045, .075, .16)), (chaussures, (.72, .70, .66)), (veste, (.58, .25, .035)), (tete, (.56, .31, .205)), (cheveux, (.035, .02, .013))]
def corps(p): return np.minimum.reduce([f(p) for f, _ in PARTS])
def coul(parts):
    def c(P, N): k = np.argmin(np.stack([f(P) for f, _ in parts]), 0); return A([q for _, q in parts])[k] * (.92 + .16 * np.random.default_rng(1).random(len(P)))[:, None]
    return c
# bras : épaule ou coude à l'origine, vers le bas
def manche(l, r0, r1): return lambda p: cap(p, (0, 0, 0), (0, -l, 0), r0, r1) + plis(p, .7, .3)
def main(p):
    d = um(cap(p, (0, -22, 0), (0, -28, 0), 3.0, 2.9), boite(p, (0, -34, 0), (4.2, 5., 1.6), 1.5), 1.5)
    for i, x in enumerate((-3.3, -1.1, 1.1, 3.3)): d = um(d, cap(p, (x, -37, 0), (x * 1.55, -45 + abs(i - 1.4) * 1.1, .4), 1.05, .85), .5)
    return um(d, cap(p, (-3.6, -31, 0), (-8.2, -37, -.6), 1.35, 1.), .8)
AB = [(manche(23, 5.2, 4.3), PARTS[2][1]), (main, PARTS[3][1])]
if __name__ == '__main__':
    o = sys.argv[1]
    mailler(corps, (-30, -1, -24), (30, 182, 22), .7, coul(PARTS), o + '-corps.bin')
    mailler(manche(27, 6.6, 5.4), (-9, -35, -9), (9, 9, 9), .8, coul([(manche(27, 6.6, 5.4), PARTS[2][1])]), o + '-bras.bin')
    mailler(lambda p: np.minimum(AB[0][0](p), main(p)), (-11, -49, -7), (9, 7, 7), .5, coul(AB), o + '-avantbras.bin')
