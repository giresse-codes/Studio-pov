"""Modèles 3D de la main et du gant de laine, calculés (aucune image, aucun modèle externe).
python outils/mains.py public/objets/main.bin public/objets/gant.bin   (unités : cm)
python outils/mains.py tel - public/objets/main-tel.bin                    (main qui tient le téléphone)"""
import json, sys
import numpy as np
from skimage.measure import marching_cubes

def cap(p, a, b, ra, rb):
    a, b = np.array(a, float), np.array(b, float); d = b - a
    t = np.clip(((p - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def boite(p, c, h, r):
    q = np.abs(p - np.array(c)) - (np.array(h) - r)
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def um(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)
def chaine(p, pts, k=.25):
    d = None
    for (a, ra), (b, rb) in zip(pts, pts[1:]):
        c = cap(p, a, b, ra, rb); d = c if d is None else um(d, c, k)
    return d

def index(p):
    q = p.copy(); q[..., 2] *= 1.08
    d = chaine(q, [((0, .78, 0), .74), ((0, 2.7, .05), .80), ((0, 5.1, .12), .90), ((0, 9.4, 0), 1.08)])
    # articulations un peu marquées
    d = um(d, np.linalg.norm(p - np.array([0, 5.1, .22]), axis=-1) - .92, .3)
    return d
def ongle(p):
    q = (p - np.array([0, .82, .56])) / np.array([.56, .80, .26])
    return (np.linalg.norm(q, axis=-1) - 1) * .26
def main(p):
    d = boite(p, (2.75, 13.0, .05), (3.9, 4.7, 1.45), 1.35)
    d = um(d, index(p), .7)
    for x, y0, r in ((2.15, 9.2, .98), (4.15, 9.6, .93), (5.95, 10.5, .80)):
        f = chaine(p, [((x, y0, 0), r + .08), ((x, y0 - 3.4, -1.5), r), ((x, y0 - 2.2, -3.6), r * .9), ((x, y0 + .2, -3.7), r * .84)])
        d = um(d, f, .22)
    d = um(d, chaine(p, [((.2, 15.6, -.8), 1.5), ((-1.7, 12.2, -1.9), 1.12), ((-1.0, 9.0, -3.0), .92), ((.9, 7.4, -3.8), .82)]), .55)
    q = p.copy(); q[..., 2] *= 1.3
    d = um(d, chaine(q, [((2.8, 16.5, 0), 2.7), ((2.8, 21, 0), 2.6), ((2.8, 46, 0), 4.0)]), 1.6)
    return np.minimum(d, ongle(p))

R0 = 1.42  # rayon de la saucisse tenue
def gant(p):
    d = None
    for x, r in ((-3.1, 1.0), (-1.05, 1.08), (1.05, 1.08), (3.1, .98)):
        pts = [((x, (R0 + r) * np.cos(a), (R0 + r) * np.sin(a)), r) for a in np.radians([60, 20, -25, -70, -115, -155])]
        f = chaine(p, pts); d = f if d is None else um(d, f, .28)
    d = um(d, boite(p, (0, 3.2, 3.0), (4.2, 1.9, 3.6), 1.7), .9)
    d = um(d, chaine(p, [((3.4, 1.6, 4.2), 1.5), ((4.6, -.9, 2.4), 1.2), ((3.0, -2.5, .6), 1.1), ((1.0, -2.9, -.3), 1.0)]), .6)
    manchette = cap(p, (0, 4.6, 6.4), (0, 7.4, 10.6), 3.1, 3.3)
    d = um(d, manchette, .5)
    manche = cap(p, (0, 8.0, 11.4), (0, 26, 38), 4.4, 6.2)
    manche += .22 * np.sin((p[..., 1] * .55 + p[..., 2] * .83) * 1.35)  # doudoune matelassée
    d = np.minimum(d, manche)
    return np.maximum(d, -(cap(p, (-20, 0, 0), (20, 0, 0), R0 - .04, R0 - .04)))

# --- main gauche qui tient le téléphone (repère : x largeur, y longueur vers le haut, z vers l'avant ; centre du téléphone à l'origine)
TEL = (3.75, 7.5, .62)
DOIGTS = ((2.9, 1.0), (.75, 1.05), (-1.4, 1.0), (-3.4, .86))
BOUTS = []
def doigt_tel(y, k):
    return [((.2, y - .9, -2.35), 1.08 * k), ((3.35, y - .15, -2.25), .94 * k), ((4.72, y + .1, -.72), .82 * k), ((4.36, y + .22, .92), .68 * k)]
POUCE = [((-1.9, -6.0, -2.5), 1.75), ((-4.0, -3.5, -1.7), 1.24), ((-4.85, -.9, -.25), .95), ((-4.42, 1.35, .72), .74)]
def bord_manche(p):
    """Distance au plan qui termine la manche, perpendiculaire à l'avant-bras."""
    a = np.array([5.1, 21.8, 8.4]); a /= np.linalg.norm(a); return (p - np.array([-2.1, -11.4, -4.1])) @ a
def ongle(p, bas, bout, r, dehors, long, larg):
    """Masque 0→1 de l'ongle, posé sur le côté `dehors` de la dernière phalange."""
    bas, bout, n = (np.array(v, float) for v in (bas, bout, dehors)); a = bout - bas; a /= np.linalg.norm(a)
    n -= a * (n @ a); n /= np.linalg.norm(n); l = np.cross(a, n); q = p - bout; u, v, h = q @ a, q @ l, q @ n
    f = ((np.abs(u + long * .45) / long) ** 3 + (np.abs(v) / larg) ** 3) ** (1 / 3)
    m = np.clip((1.12 - f) / .26, 0, 1) * np.clip(h / (r * .25), 0, 1) * (h < r * 2); return m * m * (3 - 2 * m)
def ongles_tel(p):
    d = ongle(p, POUCE[2][0], POUCE[3][0], .74, (-.5, 0, .87), .70, .52)
    for y, k in DOIGTS: c = doigt_tel(y, k); d = np.maximum(d, ongle(p, c[2][0], c[3][0], .68 * k, (1, .05, .1), .62 * k, .50 * k))
    return d
def main_tel(p):
    d = boite(p, (-.9, -2.0, -2.75), (3.0, 5.0, 1.45), 1.4)
    for y, k in DOIGTS: d = um(d, chaine(p, doigt_tel(y, k), .22), .32)
    d = um(d, chaine(p, POUCE, .3), .6)
    q = p.copy(); q[..., 2] = (q[..., 2] + 3.2) * 1.3 - 3.2
    d = um(d, chaine(q, [((-1.0, -6.4, -3.0), 2.6), ((-1.7, -10.5, -3.6), 2.45), ((-4.5, -24, -8), 3.2)]), 1.4)
    o = ongles_tel(p); d = d - .045 * o + .07 * o * (1 - o)
    manche = cap(p, (-2.1, -12.2, -4.1), (-7.2, -34, -12.5), 3.75, 5.6)
    s = -(p[..., 1] + 12.2)
    manche = manche + .10 * np.sin(p[..., 1] * 1.9 + 1.3 * np.sin(p[..., 0] * .7) + p[..., 2] * .5) * np.clip(s / 3, 0, 1) + .07 * np.sin(p[..., 1] * .8 - p[..., 0] * 1.1)
    b = bord_manche(p)
    manche = um(manche, np.maximum(cap(p, (-2.1, -12.2, -4.1), (-7.2, -34, -12.5), 3.93, 5.8), np.abs(b + .55) - .5), .12)  # ourlet
    manche = -um(-manche, -b, .22)  # bord franc et arrondi
    d = np.minimum(d, np.maximum(manche, -cap(p, (-1.4, -9.2, -2.95), (-3.0, -16, -5.6), 3.32, 3.4)))
    return np.maximum(d, -boite(p, (0, 0, 0), (TEL[0] + .01, TEL[1] + .01, TEL[2] + .01), .35))
def peau_tel(P, N):
    c = np.ones((len(P), 3))
    def tache(o, r, col, k):
        w = np.exp(-np.sum((P - np.array(o)) ** 2, 1) / r ** 2)[:, None] * k; return c * (1 - w) + c * np.array(col) * w
    for y, k in DOIGTS:
        c = tache((4.4, y + .2, .9), .9, (1.10, .80, .76), .75); c = tache((4.9, y + .1, -.8), .7, (1.0, .78, .72), .7)
        # plis de la dernière phalange, sur le dos du doigt
        for z0 in (-.62, -.42, -.22): c *= (1 - .20 * np.clip(N[:, 0], 0, 1) * (np.abs(P[:, 1] - y - .1) < .8) * np.exp(-((P[:, 2] - z0) / .05) ** 2))[:, None]
    c = tache((-4.5, 1.3, .7), 1.0, (1.10, .80, .76), .75); c = tache((-4.95, -.9, -.2), .9, (1.0, .78, .72), .7)
    for y0 in (-1.2, -.95, -.7, -.45): c *= (1 - .20 * (P[:, 0] < -3.9) * np.exp(-((P[:, 1] - y0 - .1 * np.sin(P[:, 2] * 4)) / .05) ** 2))[:, None]
    n = ongles_tel(P) > .6
    c[n] = np.array([1.50, 1.52, 1.62])
    m = (cap(P, (-2.1, -12.2, -4.1), (-7.2, -34, -12.5), 3.75, 5.6) > -.75) & (bord_manche(P) < .15)
    c[m] = np.array([-1, 0, 0])  # tissu : repéré par le rouge négatif
    return c

def mailler(f, bas, haut, pas, couleur, nom):
    ax = [np.arange(a, b, pas) for a, b in zip(bas, haut)]
    v = np.empty([len(a) for a in ax], np.float32)
    for i, x in enumerate(ax[0]):
        Y, Z = np.meshgrid(ax[1], ax[2], indexing='ij'); v[i] = f(np.stack([np.full_like(Y, x), Y, Z], -1))
    P, F, _, _ = marching_cubes(v, 0, spacing=(pas,) * 3); P = P + np.array(bas)
    e = .02
    N = np.stack([f(P + e * u) - f(P - e * u) for u in np.eye(3)], -1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    P = P - f(P)[:, None] * N * .8
    occ = sum(np.clip(f(P + N * d) / d, 0, 1) for d in (.3, .8, 1.8)) / 3
    C = couleur(P, N); C = np.where(C[:, :1] < 0, -1., C) * (.35 + .65 * np.clip(occ * 1.1, 0, 1) ** 1.2)[:, None]
    # sens des faces vers l'extérieur
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    if (fn * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
    t = json.dumps({'nv': len(P), 'ni': int(F.size)}).ljust(128).encode()
    open(nom, 'wb').write(t + P.astype('<f4').tobytes() + C.astype('<f4').tobytes() + F.astype('<u4').tobytes() + np.clip(np.round(N * 127), -127, 127).astype('i1').tobytes())
    print(nom, len(P), 'sommets', len(F), 'faces')

def peau(P, N):
    c = np.ones((len(P), 3))
    def tache(o, r, col, k):
        w = np.exp(-np.sum((P - np.array(o)) ** 2, 1) / r ** 2)[:, None] * k; return c * (1 - w) + c * np.array(col) * w
    c = tache((0, .3, -.3), 1.0, (1.12, .82, .78), .8)
    for o in ((0, 2.7, .9), (0, 5.1, 1.1), (0, 9.3, 1.2), (2.1, 6, -1.8), (4.1, 6.3, -1.8), (5.9, 7.2, -1.8)): c = tache(o, .75, (1.02, .78, .74), .7)
    # plis des articulations
    dos = np.clip(N[:, 2], 0, 1)
    for y0 in (2.7, 5.1):
        for k in (-.28, 0, .26): c *= (1 - .22 * dos * (np.abs(P[:, 0]) < .7) * np.exp(-((P[:, 1] - y0 - k - .06 * np.cos(P[:, 0] * 3)) / .035) ** 2))[:, None]
    for y0 in (2.35, 4.75): c *= (1 - .3 * np.clip(-N[:, 2], 0, 1) * (np.abs(P[:, 0]) < .9) * np.exp(-((P[:, 1] - y0) / .05) ** 2))[:, None]
    n = np.abs(ongle(P)) < .05
    c[n] = np.array([1.38, 1.22, 1.2]); c[n & (P[:, 1] < .2)] = np.array([1.6, 1.7, 1.7])
    return c
def laine(P, N):
    s = P[:, 1] * .55 + P[:, 2] * .83
    c = np.tile(np.array([.62, .055, .05]), (len(P), 1)); c[(s > 8.6) & (s < 12.6)] = np.array([.80, .76, .68])
    c[s > 13.1] = np.array([.035, .06, .11]); return c

if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1] == 'tel':
        mailler(main_tel, (-11.5, -25, -14), (6.2, 5.0, 2.2), .115, peau_tel, sys.argv[3]); sys.exit()
    mailler(main, (-4, -.4, -6), (8, 46.5, 4.2), .17, peau, sys.argv[1])
    mailler(gant, (-6.8, -5, -4.2), (6.8, 30, 42), .2, laine, sys.argv[2])
