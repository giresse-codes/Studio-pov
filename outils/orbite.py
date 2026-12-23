"""Textures calculées pour l'orbite : isolant doré froissé (relief) et nuages de la Terre.
python outils/orbite.py public/orbite"""
import sys, numpy as np
from PIL import Image
D = sys.argv[1]; r = np.random.default_rng(11)

def froisse(n=1024):
    # une feuille froissée : beaucoup de plis droits de toutes tailles, chacun borné à une zone
    y, x = np.mgrid[0:n, 0:n] / n; h = np.zeros((n, n))
    for L, nb, a in ((.5, 26, 1.), (.24, 120, .5), (.1, 520, .21)):
        for _ in range(nb):
            cx, cy = r.random(2); th = r.random() * np.pi
            dx = (x - cx + .5) % 1 - .5; dy = (y - cy + .5) % 1 - .5  # raccord sans couture
            d = dx * np.cos(th) + dy * np.sin(th); m = np.clip(1 - (dx * dx + dy * dy) / (L * .5) ** 2, 0, 1) ** 1.5
            h += r.choice([-1, 1]) * a * L * m * (np.abs(d) / L * 2 if r.random() < .6 else np.clip(d / L * 6, -1, 1) * .35)
    g = 62.
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * g; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * g
    N = np.dstack([-gx, gy, np.ones_like(h)]); print('pente moyenne', np.hypot(gx, gy).mean()); N /= np.linalg.norm(N, axis=2, keepdims=True)
    Image.fromarray(((N * .5 + .5) * 255).astype('u1')).save(f'{D}/froisse.jpg', quality=93)

def h3(i):
    i = i.astype(np.int64); v = (i[..., 0] * 73856093) ^ (i[..., 1] * 19349663) ^ (i[..., 2] * 83492791)
    v = (v ^ (v >> 13)) * 1274126177 & 0x7fffffff; return ((v ^ (v >> 16)) & 0xffff) / 65535.
def b3(p):
    i = np.floor(p); f = (p - i).astype('f4'); f = f * f * (3 - 2 * f); s = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
                s = s + w * h3(i + np.array([a, b, c]))
    return s.astype('f4')
def fb(p, n):
    s = 0; a = .5
    for k in range(n): s = s + a * b3(p + 7.3 * k); p = p * 2.03; a *= .52
    return s
def nuages(W=4096):
    H = W // 2; la = (np.arange(H) + .5) / H * np.pi - np.pi / 2; lo = (np.arange(W) + .5) / W * 2 * np.pi - np.pi
    lo, la = np.meshgrid(lo, -la); P = np.stack([np.cos(la) * np.cos(lo), np.sin(la), np.cos(la) * np.sin(lo)], -1)
    # tourbillons (dépressions) : on tord l'espace autour de quelques centres
    for _ in range(26):
        z = r.choice([-1, 1]) * r.uniform(.45, .85); f = r.random() * 6.283; c = np.array([np.sqrt(1 - z * z) * np.cos(f), z, np.sqrt(1 - z * z) * np.sin(f)])
        d = np.arccos(np.clip(P @ c, -1, 1)); a = (np.sign(z) * 4.6 * np.exp(-(d / r.uniform(.08, .2)) ** 1.3))[..., None]
        P = P * np.cos(a) + np.cross(c, P) * np.sin(a) + c * (P @ c)[..., None] * (1 - np.cos(a))
    q = P * np.array([2.6, 4.6, 2.6]); w = np.stack([fb(q + k, 4) for k in (1.7, 8.3, 15.1)], -1) - .48
    base = fb(q * 1.15 + 1.9 * w, 7); fin = fb(P * 26 + 3 * w, 5)
    zone = .5 + .10 * np.cos(6 * la) - .06 * np.exp(-((np.abs(la) - .42) / .16) ** 2)
    v = np.clip((base + .22 * (fin - .5) + zone - 1.0) / .26, 0, 1) ** 1.25
    # petits cumulus épars
    v = np.maximum(v, .75 * np.clip((fin - .60) / .12, 0, 1) * np.clip((base - .40) / .12, 0, 1))
    Image.fromarray((v * 255).astype('u1')).save(f'{D}/nuages.jpg', quality=90); print('couverture', v.mean())
froisse() if 'nuages' not in sys.argv else None
nuages() if 'froisse' not in sys.argv else None
