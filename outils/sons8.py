"""Bande-son de l'épisode 8, entièrement synthétisée (aucun son externe), mixée sous la voix.
python outils/sons8.py videos/8/voix.mp3 mixage.wav (instants : videos/8/temps.json)"""
import re, subprocess, sys
import numpy as np
SR = 48000; D = 72.2; N = int(D * SR); rng = np.random.default_rng(61)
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

# ambiance : palier d'immeuble, un peu de résonance
import json
Z = json.load(open('videos/8/temps.json'))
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
def eau(a, b, g=.030, grave=0.):  # eau qui coule : souffle clair et petites bulles
    n = int((b - a) * SR); x = np.linspace(0, 1, n); e = np.clip(x * n / (.12 * SR), 0, 1) * np.clip((1 - x) * n / (.18 * SR), 0, 1)
    poser((bande(n, 700, 6500, -3) * .8 + bande(n, 160, 700, -3) * (.35 + grave)) * e, a, g)
    for k in range(int((b - a) * 16)): f = rng.uniform(420, 1300); poser(glissando(f, f * rng.uniform(1.2, 1.7), .05), a + rng.uniform(0, max(.01, b - a - .05)), g * rng.uniform(.2, .8), rng.uniform(-.4, .4))
def bulle(s, g=.07, f=260): poser(glissando(f, f * 2.3, .11), s, g, rng.uniform(-.3, .3)); poser(glissando(f * 1.5, f * 3, .06), s + .07, g * .5)
def goutte(s, g=.06): poser(glissando(900, 1700, .05), s, g); poser(verre(1500, .2), s + .03, g * .25)
def brume(s, d, g=.045):  # l'odeur : souffle grave et louche
    n = int(d * SR); poser(bande(n, 110, 480, -3) * np.sin(np.pi * np.linspace(0, 1, n)) ** .6 * (1 + .4 * np.sin(2 * np.pi * 2.3 * np.arange(n) / SR)), s, g)
def vent(s, d, g=.035): n = int(d * SR); poser(bande(n, 380, 1900, -3) * np.sin(np.pi * np.linspace(0, 1, n)) ** .8, s, g)
def slurp(s, d=.9, g=.10):
    n = int(d * SR); x = np.linspace(0, 1, n); poser(bande(n, 300, 2600, -3) * (.3 + .7 * (np.sin(2 * np.pi * (9 + 16 * x) * x * d) > 0)) * x ** .8 * np.clip((1 - x) / .06, 0, 1), s, g); poser(glissando(170, 720, d), s, g * .5)
def rentre(s, d=.6, g=.05):  # la clé glisse dans la serrure : grattement et petits crans
    n = int(d * SR); poser(bande(n, 1400, 6500, -2) * (.4 + .6 * rng.random(n)) * np.sin(np.pi * np.linspace(0, 1, n)) ** .6, s, g * .55)
    for k in range(5): poser(clic(rng.uniform(1800, 3000), .04), s + d * (.2 + .16 * k), g * 1.3)
def bute(s, g=.16): poser(choc(170, .16, 1, 1.0), s, g); acier(s, 540, .18, g * .22)
def cran(s, f=1900, g=.16): poser(clic(f, .06), s, g); poser(clic(f * .47, .06), s + .004, g * .7); acier(s, f * .9, .16, g * .16)
def pene(s, g=.24): poser(choc(140, .28, 1, 1.1), s, g); acier(s + .01, 420, .35, g * .25)
# 1 : la clé du voisin entre, et bloque
rentre(Z['macro'] + .1, .65, .07); bute(Z['tourne0'] + .17); bute(Z['tourne0'] + .45, .12); bute(Z['fronce'] + .35, .08); poser(glissando(300, 210, .4), Z['fronce'] + .5, .030)
# 2 : un simple trou
poser(note(262, .5), Z['trou'] + .2, .025); acier(Z['verrou'] + .15, 420, .4, .035); acier(Z['metal'] + .5, 1500, .35, .045); pene(Z['metal'] + .85, .20)
acier(Z['tournevis'] + .3, 900, .3, .05); pene(Z['tournevis'] + .55, .22); poser(choc(82, .35, 1, .8), Z['tournevis'] + .74, .24); poser(note(185, .6), Z['tournevis'] + .76, .05)
# 3 : cylindre et bloc
poser(souffle(.4), Z['cylindre'] + .05, .05); poser(choc(120, .3, 1, .8), Z['cylindre'] + .35, .20); acier(Z['cylindre'] + .36, 480, .5, .045); poser(souffle(.6), Z['cylindre'] + .75, .05); poser(choc(105, .28, 1, .6), Z['tourne1'] + .02, .12)
ding(Z['tourne1'] + .15, .035); ding(Z['bloc'], .035)
for k in range(5): cran(Z['cloue'] + .45 + k * .33 + .10, 1250 + 90 * k, .15); poser(choc(200, .12, 1, .6), Z['cloue'] + .55 + k * .33, .12)
ding(Z['goupilles'] + .3, .045); poser(glissando(420, 700, .4), Z['traversent'] + .1, .020); bute(Z['rien'] + .05); bute(Z['rien'] + .40, .11)
# même la bonne clé
rentre(Z['tacle'] + .1, .8, .06); bute(Z['tacle'] + 1.1, .18); bute(Z['tacle'] + 1.45, .13); poser(note(147, .8), Z['tacle'] + 1.3, .045)
# 4 : on coupe en deux
for k in range(5): u = Z['coupe2'] + .05 + k * .17; acier(u, 1500 + 130 * k, .25, .075, (-1) ** k * .25); poser(bande(int(.05 * SR), 3000, 9000, 0) * np.linspace(1, 0, int(.05 * SR)) ** 2, u, .06)
poser(glissando(380, 760, .35), Z['deux'], .035); poser(glissando(260, 520, 1.2), Z['arrive'] + .8, .022); cran(Z['limite'], 1900, .16); ding(Z['limite'] + .03, .05); poser(note(784, .5), Z['libre'] + .4, .030)
bute(Z['alignent'] - .6, .13); poser(note(165, .8), Z['alignent'] - .55, .040); bute(Z['alignent'] - .2, .11)
# 5 : les dents, puis cinq clics
acier(Z['dents'] + .25, 2100, .5, .030); rentre(Z['creux'], Z['clics'] - .45 - Z['creux'], .05)
for k, d in enumerate((.12, .64, 1.26, 1.82, 2.19)): cran(Z['clics'] + d, 1700 + 110 * k, .24); poser(note((523, 587, 659, 784, 880)[k], .35), Z['clics'] + d + .01, .040)
# 6 : ça tourne
poser(bande(int(.5 * SR), 500, 3000, -3) * np.sin(np.pi * np.linspace(0, 1, int(.5 * SR))), Z['tourne2'], .04); pene(Z['tourne2'] + .72, .30)
for k, f in enumerate((523, 659, 784)): poser(note(f, .6), Z['tourne2'] + .75 + k * .09, .034)
# 7 : la clé du voisin
rentre(Z['voisin'] + .05, .95, .06)
for k in range(4): cran(Z['quatre'] + k * .18, 1700 + 110 * k, .15); poser(note((523, 587, 659, 784)[k], .3), Z['quatre'] + k * .18, .026)
poser(note(233, .7), Z['haute'], .055); poser(note(247, .7), Z['haute'], .045); bute(Z['bloque'] + .1, .19); bute(Z['bloque'] + .50, .14); bute(Z['bute'] + .35, .20); poser(choc(82, .3, 1, .6), Z['bute'] + .5, .14); bute(Z['pene'] + .1, .13); bute(Z['pene'] + .5, .09)
# 8 : toutes les combinaisons
for k in range(5): cran(Z['goup5'] + .1 + k * .12, 1700 + 110 * k, .11)
for k in range(8): cran(Z['six'] + k * .15, 1300 + 140 * (k * 5 % 6), .10)
for k in range(46): acier(Z['mur'] + .05 + k * .042 + rng.uniform(0, .03), rng.uniform(1900, 4200), .22, .009, rng.uniform(-.8, .8))
poser(souffle(1.0), Z['mille'] - .15, .06); poser(choc(62, .6, 1, .3), Z['mille'] + .1, .22); ding(Z['mille'] + .05, .05)
for k in range(2): poser(souffle(.25), Z['cotes'] + .02 + .4 * k, .04); cran(Z['cotes'] + .25 + .4 * k, 1500 + 200 * k, .19)
# 9 : on retire la clé, les ressorts repoussent, la porte claque
rentre(Z['retire2'] - .1, .7, .07)
for k in range(5): u = Z['poussent'] + k * .13; poser(glissando(700 - 40 * k, 330, .10), u, .035); cran(u + .09, 1250 - 60 * k, .20); poser(choc(190, .12, 1, .6), u + .09, .12)
porte(Z['claque'] + .30); poser(choc(62, .7, 1, .5), Z['claque'] + .30, .34); poser(bande(int(.9 * SR), 90, 700, -3) * np.exp(-np.linspace(0, 6, int(.9 * SR))), Z['claque'] + .32, .05)
poser(note(262, .35), Z['palier'] + .15, .030); poser(note(247, .35), Z['palier'] + .60, .030); poser(note(196, .9), Z['lui'] + .45, .040); poser(note(233, .9), Z['lui'] + .45, .024)

# musique : nappe très discrète, quatre accords
acc = [(196, 246.9, 293.7), (164.8, 196, 246.9), (174.6, 220, 261.6), (196, 246.9, 293.7)]
for k in range(16):
    a = k * 4.92; e_ = np.clip((t - a) / 1.2, 0, 1) * np.clip((a + 6.1 - t) / 1.4, 0, 1)
    for n, f in enumerate(acc[k % 4]):
        for d in (-.4, .4): s_ = np.sin(2 * np.pi * (f + d) * t + n) * e_ * .0042; mix[:, 0 if d < 0 else 1] += s_
    if a < D: poser(note(acc[k % 4][0] / 2, 2.4, .02), a, .018)

v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], stdout=subprocess.PIPE, check=True).stdout, np.float32)
v = np.pad(v, (0, max(0, N - len(v))))[:N]
rms = np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)); v = v * (.16 / rms)
# les effets s'effacent un peu quand la voix parle
e = np.sqrt(np.convolve(v ** 2, np.ones(4800) / 4800, 'same')); duc = 1 - .35 * np.clip(e / .1, 0, 1)
out = mix * duc[:, None] * .92 + v[:, None]
out *= np.clip((D - t) / .12, 0, 1)[:, None]
out = np.tanh(out / .92) * .92
print('voix rms %.3f  effets rms %.4f  crête %.2f' % (np.std(v), np.std(mix), np.abs(out).max()))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11,volume=1.4dB,alimiter=limit=0.86:level=0', '-ar', str(SR), sys.argv[2]], input=out.astype('<f4').tobytes(), check=True)
