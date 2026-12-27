"""Pâtes de l'épisode 6 : 290 penne qui tombent dans l'assiette, puis une fourchette creuse le trou et remue (calcul de contacts entre capsules).
python outils/pates6.py public/objets/p6-pates.bin  ->  en-tête JSON (512 octets), puis float32 [image][penne][2 bouts][xyz], puis fourchette [image][xyz]"""
import json, os, sys
import numpy as np
from scipy.spatial import cKDTree
MONT = 'MONTAGNE' in os.environ                                                     # MONTAGNE=1 : gros tas en dôme, une seule image
R, L, N = .52, 3.1, 640 if MONT else 290; g = np.random.default_rng(6)
def sol(r): return .55 + 1.9 * np.clip((r - 8.2) / 4.3, 0, 1.3) ** 2                # creux de l'assiette
def proches(a, b, c, d):                                                            # points les plus proches de deux segments
    u, v, w = b - a, d - c, a - c; A, B, C, D, E = (u * u).sum(1), (u * v).sum(1), (v * v).sum(1), (u * w).sum(1), (v * w).sum(1); q = A * C - B * B
    s = np.where(q > 1e-6, np.clip((B * E - C * D) / np.maximum(q, 1e-6), 0, 1), .5); t = np.clip((B * s + E) / C, 0, 1); s = np.clip((B * t - D) / A, 0, 1); return s, t
n = 0; P = np.zeros((N, 2, 3)); V = np.zeros_like(P)
for i in range(N):
    a = g.uniform(0, 6.283); r = 4.4 * np.sqrt(g.uniform()); c = np.array([r * np.cos(a), 2.5 + i * (.07 if MONT else .11), r * np.sin(a)]); u = g.normal(size=3) * (1, .35, 1); u /= np.linalg.norm(u); P[i] = c - u * L / 2, c + u * L / 2
def pas(P, V, dt, fourche=None, frein=.90):
    V = V * frein; V[..., 1] -= 300 * dt; O = P.copy(); P = P + V * dt
    m = P.mean(1); I = cKDTree(m).query_pairs(L + 2 * R, output_type='ndarray'); i, j = I[:, 0], I[:, 1]
    for _ in range(7):
        if len(i):
            s, t = proches(P[i, 0], P[i, 1], P[j, 0], P[j, 1]); s, t = s[:, None], t[:, None]
            x = P[i, 0] * (1 - s) + P[i, 1] * s; y = P[j, 0] * (1 - t) + P[j, 1] * t; e = x - y; l = np.linalg.norm(e, axis=1, keepdims=True) + 1e-6; k = np.clip(2 * R - l, 0, .4) / l * .28 * e
            for q, w, sg in ((i, s, 1), (j, t, -1)): np.add.at(P, (q, 0), sg * k * (1 - w) * 1.3); np.add.at(P, (q, 1), sg * k * w * 1.3)
        if fourche is not None:
            for (f, rf), w in ((q, w) for q in fourche for w in (0, .5, 1)):
                x = P[:, 0] * (1 - w) + P[:, 1] * w; e = x[:, [0, 2]] - f[[0, 2]]; l = np.linalg.norm(e, axis=1, keepdims=True) + 1e-6; k = np.clip(rf + R - l, 0, .5) / l * e
                P[:, 0][:, [0, 2]] += 0; P[:, 0, 0] += k[:, 0] * (1.2 - w); P[:, 0, 2] += k[:, 1] * (1.2 - w); P[:, 1, 0] += k[:, 0] * (.2 + w); P[:, 1, 2] += k[:, 1] * (.2 + w)
        r = np.linalg.norm(P[..., [0, 2]], axis=-1); P[..., 1] = np.maximum(P[..., 1], sol(r) + R); h = np.clip((10.6 * np.sqrt(np.clip(1 - (P[..., 1] / 14.0) ** 2, .02, 1)) if MONT else 11.2) / np.maximum(r, 1e-6), 0, 1); P[..., 0] *= h; P[..., 2] *= h
        u = P[:, 1] - P[:, 0]; l = np.linalg.norm(u, axis=1, keepdims=True); k = u * (1 - L / l) / 2; P[:, 0] += k; P[:, 1] -= k
    return P, np.clip((P - O) / dt, -60, 60)
for k in range(600 if MONT else 900): P, V = pas(P, V, .008, frein=.90 if k < 500 else .76)
F, T = [P.copy()], [np.array([0, 9., 0])]
def joue(images, chemin, rf, centre=0):
    global P, V
    for k in range(images):
        for q in range(6):
            u = (k + (q + 1) / 6) / images; f = np.array(chemin(u)); P, V = pas(P, V, .0055, [(f, rf(u))] + ([(np.zeros(3), centre)] if centre else []), .72)
        F.append(P.copy()); T.append(f)
if MONT: open(sys.argv[1], 'wb').write(json.dumps(dict(n=N, images=1, trou=0, rayon=R, long=L)).ljust(512).encode() + np.array(F, '<f4').tobytes() + np.array(T, '<f4').tobytes()); print('sommet', F[0][..., 1].max()); sys.exit()
joue(54, lambda u: (4.1 * min(1, u * 1.25) ** .8 * np.cos(u * 19), 1.4, 4.1 * min(1, u * 1.25) ** .8 * np.sin(u * 19)), lambda u: 1.3)          # la spirale qui écarte
for _ in range(1): joue(8, lambda u: (0, 1.4, 0), lambda u: 4.0 + .3 * u)
joue(34, lambda u: (7.6 * np.cos(u * 8.5), 1.6, 7.6 * np.sin(u * 8.5)), lambda u: 1.0, 3.9)                                                              # on remue l'anneau
F, T = np.array(F, '<f4'), np.array(T, '<f4'); print(F.shape, 'hauteur du tas', F[0][..., 1].max(), 'trou', np.sort(np.linalg.norm(F[62].mean(1)[:, [0, 2]], axis=1))[:4], 'fin', np.sort(np.linalg.norm(F[-1].mean(1)[:, [0, 2]], axis=1))[:4])
open(sys.argv[1], 'wb').write(json.dumps(dict(n=N, images=len(F), trou=62, rayon=R, long=L)).ljust(512).encode() + F.tobytes() + T.tobytes())
