"""Bande-son de l'épisode 6, entièrement synthétisée (aucun son externe), mixée sous la voix.
python outils/sons6.py videos/6/voix.mp3 mixage.wav (instants : videos/5/temps.json)"""
import re, subprocess, sys
import numpy as np
SR = 48000; D = 71.5; N = int(D * SR); rng = np.random.default_rng(61)
t = np.arange(N) / SR

def bande(n, bas, haut, pente=0.0):
    """Bruit filtré entre deux fréquences (Hz) ; pente en dB/octave négative = plus sourd."""
    f = np.fft.rfftfreq(n, 1 / SR); S = np.fft.rfft(rng.standard_normal(n))
    g = 1 / (1 + (bas / np.maximum(f, 1)) ** 4) / (1 + (f / haut) ** 4) * np.maximum(f, 20) ** (pente / 6)
    x = np.fft.irfft(S * g, n); return x / (np.std(x) + 1e-9)
def env(a, b, fondu=.12):
    return np.clip((t - a) / fondu, 0, 1) * np.clip((b - t) / fondu, 0, 1)
mix = np.zeros((N, 2))
def poser(x, s, g, pan=0.0):
    i = int(s * SR); n = min(len(x), N - i)
    if n > 0: mix[i:i + n, 0] += x[:n] * g * (1 - max(0, pan)); mix[i:i + n, 1] += x[:n] * g * (1 + min(0, pan))
T = lambda d: np.arange(int(d * SR)) / SR
def choc(f, d, corps=1., claque=.5):  # impact mat
    x = T(d); return corps * np.sin(2 * np.pi * f * x * (1 + .6 * np.exp(-x * 60))) * np.exp(-x * 9 / d) + claque * bande(len(x), 600, 5000, -3) * np.exp(-x * 90) * .4
def verre(f=2300, d=.35):
    x = T(d); return sum(a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * k) for r, a, k in ((1, 1, 26), (2.32, .5, 38), (3.9, .25, 60)))
def clic(f=1500, d=.05):
    x = T(d); return np.sin(2 * np.pi * f * x) * np.exp(-x * 110)
def note(f, d, a=.004):
    x = T(d); return (np.sin(2 * np.pi * f * x) + .25 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 5 / d) * np.clip(x / a, 0, 1)
def souffle(d=.34):
    n = int(d * SR); x = np.linspace(0, 1, n); return bande(n, 250, 2600, -3) * np.sin(np.pi * x) ** 2

def glissando(f0, f1, d):
    x = T(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) ** .7
def onde(g, s, pan=0.):  # une onde radio : petit souffle rond qui s'ouvre
    x = T(.45); poser(np.sin(2 * np.pi * 520 * x) * np.exp(-x * 9) * np.clip(x / .03, 0, 1) + .25 * souffle(.45)[:len(x)], s, g, pan)
def tic(s, g=.05, f=2100): poser(clic(f, .04), s, g); poser(clic(f * .52, .04), s, g * .6)
def oiseau(s, g, pan):
    for k in range(rng.integers(2, 5)): f = rng.uniform(2700, 3900); poser(glissando(f, f * rng.uniform(.8, 1.25), .09), s + k * .13, g * rng.uniform(.6, 1), pan)

# ambiance : cuisine le soir (frigo, ville au loin)
import json
Z = json.load(open('videos/6/temps.json'))
mix += (bande(N, 45, 160, -3) * .010 + bande(N, 200, 1400, -5) * .004)[:, None]
for s in Z['plans'][1:]: poser(souffle(), s - .1, .022, rng.uniform(-.3, .3))
def claque(s, g=.20): poser(choc(95, .35, 1, .9), s, g); poser(verre(1500, .4), s, g * .3)
def acier(s, f=620, d=.6, g=.06, pan=0.):  # pièce de métal frappée
    x = T(d); poser(sum(a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * k / d) for r, a, k in ((1, 1, 5), (2.76, .6, 7), (5.4, .35, 10), (8.9, .2, 14))), s, g, pan)
def fil(s, g=.03): f = rng.uniform(1500, 3200); poser(glissando(f, f * .5, .07), s, g, rng.uniform(-.5, .5)); poser(clic(f * 1.4, .05), s, g)
def craque(s, d, g): n = int(d * SR); poser(bande(n, 180, 1400, -3) * (rng.random(n) < .02) * 6 * np.linspace(.4, 1, n), s, g)
def ding(s, g=.05): poser(note(784, .5), s, g); poser(note(1174, .6), s + .11, g * .8)
def siffle(s, d, g, f=2600):  # air qui file par un petit trou
    n = int(d * SR); poser(bande(n, f * .75, f * 1.3, 0) * np.sin(np.pi * np.linspace(0, 1, n)) ** .5, s, g)
def gel(s, d, g):  # la glace qui avance : petits craquements clairs
    for k in range(int(d * 26)): f = rng.uniform(2600, 5600); poser(clic(f, .03), s + rng.uniform(0, d), g * rng.uniform(.3, 1), rng.uniform(-.7, .7))
def ronron(a, b, g=.030):  # micro-ondes en marche : bourdon 100 Hz et ventilateur
    x = np.sin(2 * np.pi * 100 * t) + .5 * np.sin(2 * np.pi * 200 * t + 1) + .25 * np.sin(2 * np.pi * 300 * t + 2)
    mix[:] += ((x * .55 + bande(N, 180, 1100, -3) * .5) * g * (1 + .08 * np.sin(2 * np.pi * 1.1 * t)) * env(a, b, .10))[:, None]
def bip(s, g=.075, d=.16): x = T(d); poser(np.sin(2 * np.pi * 2050 * x) * np.clip(x / .004, 0, 1) * np.clip((d - x) / .01, 0, 1), s, g)
def gresille(s, d, g):
    n = int(d * SR); poser(bande(n, 2200, 8000, -1) * (.35 + (rng.random(n) < .0009).astype(float).cumsum() % 2 * .3) * np.sin(np.pi * np.linspace(0, 1, n)) ** .4, s, g)
def fourchette(s, g=.05): poser(verre(3100, .3), s, g); poser(verre(4650, .22), s + .012, g * .6)
def porte(s): poser(choc(105, .3, 1, .9), s, .26); poser(clic(900, .05), s + .05, .10)
def ondule(s, d, g=.030):  # une onde : sifflement doux qui vibre
    x = T(d); poser(np.sin(2 * np.pi * (430 * x + 6 * np.sin(2 * np.pi * 5 * x))) * np.sin(np.pi * x / d) ** .8, s, g, rng.uniform(-.5, .5))
# 1 : la bouchée, l'assiette vue de dessus
fourchette(.28); gresille(.35, 1.6, .016); poser(note(196, .7), Z['bord'], .045); poser(note(277, .7), Z['bord'] + .85, .035)
poser(note(392, .6), Z['faim'] + .1, .030); poser(glissando(95, 62, .7) + .5 * glissando(140, 90, .7), Z['faim'] + .55, .060)                     # le ventre gargouille
poser(verre(1900, .4), Z['met'] + .5, .06); poser(choc(140, .15, 1, .3), Z['met'] + .5, .10); porte(Z['met'] + 1.0)
ronron(Z['met'] + 1.08, Z['bip'], .034)
for k in range(3): bip(Z['bip'] + k * .28)
# brûlé, puis glacé
fourchette(Z['b1'] + .5); gresille(Z['langue'] - .05, .9, .045); poser(glissando(420, 980, .35), Z['langue'], .040)
gel(Z['b2'] + .1, .9, .022)
for k in range(3): poser(verre(rng.uniform(2400, 3800), .12), Z['glacon'] + .02 + k * .18, .07); craque(Z['glacon'] + k * .18, .14, .16)
poser(choc(90, .3, 1, .4), Z['indigne'], .15); poser(note(196, .5), Z['serieux'] + .1, .045); poser(note(185, .7), Z['serieux'] + .32, .045)
# 2 : les ondes
ronron(Z['quoi'], Z['six'], .022)
ondule(Z['envoie'] + .1, .9)
for k in range(9): ondule(Z['rebond'] + .15 + k * .27, .30, .020); poser(clic(1300 + 170 * k, .06), Z['rebond'] + .15 + k * .27, .045, (-1) ** k * .5)
for k in range(2): ondule(Z['croise'] + .1 + k * .25, 1.1, .024)
poser(glissando(260, 780, .5), Z['boost'] - .25, .045); gresille(Z['crame'], 1.15, .050); poser(choc(80, .3, 1, .3), Z['crame'], .14)
tic(Z['six'] + .25, .05); ding(Z['six'] + .5, .040)
poser(glissando(620, 170, .8), Z['rien'] - .1, .035)
# 3 : le plateau
ronron(Z['tourne'], Z['epais'], .020)
for k in range(24): tic(Z['tourne'] + .15 + k * .45, .010, 1500)
for k in range(4): poser(note(523 + 60 * k, .3), Z['chaque'] + .3 + k * .45, .028)
poser(note(330, .7), Z['centre'] + .5, .035); poser(note(247, .8), Z['avance'] + .1, .035); poser(glissando(420, 300, .5), Z['miskine'] + .1, .030)
# 4 : la montagne
for k in range(4): ondule(Z['epais'] + .2 + k * .3, .8, .018)
poser(glissando(500, 160, .5), Z['rentrent'] + .1, .038); poser(choc(62, .6, 1, .5), Z['montagne'] + .05, .24); poser(choc(90, .4, 1, 1.2), Z['chance'], .24); poser(note(185, .6), Z['chance'] + .1, .05)
# 5 : le trou
poser(note(523, .4), Z['alors'] + .2, .030)
n = int(1.8 * SR); poser(bande(n, 300, 2200, -3) * (.5 + .5 * np.sin(2 * np.pi * 3.1 * np.arange(n) / SR)) * np.sin(np.pi * np.linspace(0, 1, n)) ** .4, Z['trou'] + .35, .032)
for k in range(5): fourchette(Z['trou'] + .4 + k * .36, .022)
ding(Z['anneau'] + .05, .055)
for k in range(3): ondule(Z['plus'] + .1 + k * .2, .7, .020)
# 6 : congelé
poser(choc(75, .5, 1, .8), Z['congele'] + .05, .22); gel(Z['congele'] + .1, 1.6, .030)
for k in range(3): ondule(Z['glace'] + .1 + k * .3, 1.0, .020)
poser(glissando(700, 420, .5), Z['glace'] + 1.5, .020); gresille(Z['coin'] + .1, 1.9, .034); poser(glissando(240, 720, .5), Z['tout'] - .2, .040)
ronron(Z['decong'], Z['arret1'], .040); ronron(Z['repart'], Z['arret2'], .040)
for s in (Z['arret1'], Z['repart'], Z['arret2']): poser(choc(170, .12, 1, .6), s, .16)
poser(glissando(260, 390, 1.3), Z['balade'] + .1, .020)
# 7 : la minute d'attente, puis la bonne bouchée
fourchette(Z['donc'] + .2, .02)
n = int(1.1 * SR); poser(bande(n, 300, 2200, -3) * (.5 + .5 * np.sin(2 * np.pi * 2.6 * np.arange(n) / SR)) * np.sin(np.pi * np.linspace(0, 1, n)) ** .4, Z['remue'] + .05, .030)
for k in range(4): tic(Z['attends'] + .15 + k * .32, .045)
for k in range(7): tic(Z['pile'] + .02 + k * .12, .035)
ding(Z['pile'] + .88, .060); fourchette(Z['carre'] + .32, .05); poser(note(523, .6), Z['carre'] + .65, .035); poser(note(659, .6), Z['carre'] + .80, .035); poser(note(784, .5), Z['bon'], .040)

# musique : nappe très discrète, quatre accords
acc = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 196, 246.9)]
for k in range(15):
    a = k * 4.92; e_ = np.clip((t - a) / 1.2, 0, 1) * np.clip((a + 6.1 - t) / 1.4, 0, 1)
    for n, f in enumerate(acc[k % 4]):
        for d in (-.4, .4): s_ = np.sin(2 * np.pi * (f + d) * t + n) * e_ * .0042; mix[:, 0 if d < 0 else 1] += s_
    if a < D: poser(note(acc[k % 4][0] / 2, 2.4, .02), a, .018)

v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], stdout=subprocess.PIPE, check=True).stdout, np.float32)
v = np.pad(v, (0, max(0, N - len(v))))[:N]
rms = np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)); v = v * (.16 / rms)
# les effets s'effacent un peu quand la voix parle
e = np.sqrt(np.convolve(v ** 2, np.ones(4800) / 4800, 'same')); duc = 1 - .35 * np.clip(e / .1, 0, 1)
out = mix * duc[:, None] * 1.15 + v[:, None]
out *= np.clip((D - t) / .12, 0, 1)[:, None]
out = np.tanh(out / .92) * .92
print('voix rms %.3f  effets rms %.4f  crête %.2f' % (np.std(v), np.std(mix), np.abs(out).max()))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11', '-ar', str(SR), sys.argv[2]], input=out.astype('<f4').tobytes(), check=True)
