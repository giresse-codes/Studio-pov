"""Épisode 5 : mer de nuages (relief + lumière cuite, raccordable), givre et étoile de glace. python outils/ciel5.py nuages|givre public/vol"""
import sys, os
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from PIL import Image, ImageDraw
rng = np.random.default_rng(5); O = sys.argv[2]; os.makedirs(O, exist_ok=True)
def lisse_(g, n, s): a = g(rng.standard_normal((n, n)), s); return (a - a.min()) / np.ptp(a)
def nuages(n=1536):
    y, x = np.mgrid[0:n, 0:n] / n; P = np.stack([x.ravel(), y.ravel()], 1); g = lambda a, s: gaussian_filter(a, s, mode='wrap')
    wx, wy = ((lisse_(g, n, 45) - .5) * .04 for _ in 'xy')
    P = np.stack([(x + wx).ravel() % 1, (y + wy).ravel() % 1], 1)                 # contours irréguliers
    def bosses(k):                                                              # bulles rondes fondues entre elles
        c = rng.random((k * k, 2)); r = rng.uniform(.6, 1.2, k * k); d, i = cKDTree(c, boxsize=1).query(P, k=5, workers=4)
        h = np.sqrt(np.clip(1 - (d * k / (1.15 * r[i])) ** 2, 0, 1)); return (np.log(np.exp(9 * h).sum(1)) / 9 - .18).reshape(n, n)
    my = lisse_(g, n, 60); f = lisse_(g, n, 110); h = .35 * f
    for k, a in ((7, .42), (15, .30), (33, .17), (72, .085), (150, .036)): h = h + a * bosses(k) * (.55 + .9 * my)
    h = g(h, 1.7); h = (h - np.percentile(h, .5)) / (h.max() - np.percentile(h, .5)); h = np.clip(h, 0, 1); H = h * n * .125
    gx, gy = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / 2, (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / 2; L = np.array((.62, -.55, .56)); L /= np.linalg.norm(L)  # x, z monde, haut
    nz = 1 / np.sqrt(1 + gx ** 2 + gy ** 2); dif = np.clip(((-gx * L[0] - gy * L[1] + L[2]) * nz + .25) / 1.25, 0, 1)   # la lumière traverse un peu
    om = np.ones_like(H)
    for i in range(1, 60): s = i * 2.4; q = np.roll(H, (-int(round(L[1] / L[2] * .8 * s)), -int(round(L[0] / L[2] * .8 * s))), (0, 1)); om = np.minimum(om, 1 - np.clip((q - H - s * .8) / 16, 0, 1))
    om = g(om, 5.); ao = np.clip(1 + sum((H - g(H, s)) / (s * 1.2) for s in (10, 28, 70)) * .42, .1, 1.3)
    jour = .30 + .70 * dif * om; c = np.array((1., .965, .90)) * (jour * .86)[..., None] + np.array((.40, .52, .72)) * (.40 * ao)[..., None]; c = c * (.55 + .45 * np.clip(ao, 0, 1.1))[..., None]; c = np.stack([g(c[..., i], 1.3) for i in range(3)], -1)
    Image.fromarray((np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype('u1')).save(f'{O}/nuages.jpg', quality=93)
    Image.fromarray((h * 255).astype('u1')).save(f'{O}/nuages-h.png')
def givre(nom, W, H, germes, l0, sur=2, vit=1.):
    """R : instant où la glace arrive ; V : épaisseur."""
    im = Image.new('L', (W * sur, H * sur), 255); ep = Image.new('L', im.size, 0); d, e = ImageDraw.Draw(im), ImageDraw.Draw(ep); L = []
    def pousse(x, y, a, l, t, r, niv):
        m = max(3, int(l / 7)); c = rng.uniform(-.55, .55) / m * (1 if niv else .7)
        for i in range(m):
            nx, ny = x + np.cos(a) * l / m, y + np.sin(a) * l / m; k = 1 - i / m; L.append((t, x, y, nx, ny, max(1, r * (.35 + .65 * k)), 255 - 45 * niv)); x, y, a, t = nx, ny, a + c, t + l / m / vit
            if niv < 3 and i and l * k > 9:
                for s in (-1, 1):
                    if rng.random() < .93: pousse(x, y, a + s * rng.uniform(.85, 1.1), l * k * rng.uniform(.30, .46), t, r * .55, niv + 1)
    for x, y, a, t in germes: pousse(x * sur, y * sur, a, l0 * sur * rng.uniform(.75, 1.2), t, 2.6 * sur, 0)
    tm = max(q[0] for q in L); L.sort(key=lambda q: -q[0])
    for t, x, y, nx, ny, r, v in L: f = int(2 + 245 * (t / tm)); d.line((x, y, nx, ny), fill=f, width=max(1, int(r))); e.line((x, y, nx, ny), fill=v, width=max(1, int(r)))
    T, E = (np.asarray(q.resize((W, H), Image.LANCZOS), float) / 255 for q in (im, ep)); return T, E
if sys.argv[1] == 'nuages': nuages()
else:
    W, H = 832, 1216; G = []
    for i in range(150):                                                       # le givre part du bord arrondi de la vitre
        a = rng.uniform(0, 2 * np.pi); x, y = W / 2 + (W / 2 - 14) * np.sign(np.cos(a)) * abs(np.cos(a)) ** .62, H / 2 + (H / 2 - 14) * np.sign(np.sin(a)) * abs(np.sin(a)) ** .62
        G.append((x, y, np.arctan2(H / 2 - y, W / 2 - x) + rng.uniform(-.75, .75), rng.uniform(0, 260)))
    for i in range(70): x, y = rng.uniform(.14, .86) * W, rng.uniform(.10, .90) * H; G.append((x, y, rng.uniform(0, 6.28), 420 + 900 * min(x / W, 1 - x / W, y / H, 1 - y / H)))
    T, E = givre('g', W, H, G, 250); Image.fromarray((np.stack([T, E, E * 0], -1) * 255).astype('u1')).save(f'{O}/givre.png')
    n = 768; G = [(n / 2 + 46 * np.cos(a), n / 2 + 46 * np.sin(a), a, 0) for a in np.arange(12) * np.pi / 6 + rng.uniform(-.12, .12, 12)]
    T, E = givre('e', n, n, G, 235); Image.fromarray((np.stack([T, E, E * 0], -1) * 255).astype('u1')).save(f'{O}/etoile.png')
