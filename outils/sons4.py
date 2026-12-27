"""Bande-son de l'épisode 4, entièrement synthétisée (aucun son externe), mixée sous la voix.
python outils/sons4.py videos/4/voix.mp3 mixage.wav (instants : videos/4/temps.json)
Version anglaise : 3e argument = JSON des instants, produit par outils/reperes-en.sh 4"""
import json, re, subprocess, sys
import numpy as np
Z = json.load(open(sys.argv[3] if len(sys.argv) > 3 else 'videos/4/temps.json'))
SR = 48000; D = Z.get('duree', 62.8); N = int(D * SR); rng = np.random.default_rng(41)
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

# ambiances : gaine d'immeuble, hall de 1854
gaine = bande(N, 60, 420, -5) * .010; vent = bande(N, 250, 2600, -4); foule = bande(N, 220, 1500, -4) * (.8 + .2 * np.sin(2 * np.pi * .7 * t) + .15 * np.sin(2 * np.pi * 3.3 * t))
mix += (gaine * (env(0, Z['otis'], .1) + env(Z['bas'], D, .1)))[:, None]
mix += (foule * (.014 * env(Z['otis'], Z['reste'], .15) + .034 * env(Z['reste'], Z['bas'], .2)))[:, None]
for a, b, g in ((Z['cassent'], Z['rails'], .050), (Z['rails'], Z['comment'], .016), (Z['roue'] + 1.7, Z['reliee'], .018), (Z['tire'], Z['serrent'] + .4, .020), (Z['propre'], Z['declenche'] + .1, .055)):
    mix += (vent * g * env(a, b, .12) * np.clip((t - a) / (b - a), .25, 1))[:, None]
for s in Z['plans'][1:]: poser(souffle(), s - .1, .022, rng.uniform(-.3, .3))
def claque(s, g=.20): poser(choc(95, .35, 1, .9), s, g); poser(verre(1500, .4), s, g * .3)
def acier(s, f=620, d=.6, g=.06, pan=0.):  # pièce de métal frappée
    x = T(d); poser(sum(a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * k / d) for r, a, k in ((1, 1, 5), (2.76, .6, 7), (5.4, .35, 10), (8.9, .2, 14))), s, g, pan)
def fil(s, g=.03): f = rng.uniform(1500, 3200); poser(glissando(f, f * .5, .07), s, g, rng.uniform(-.5, .5)); poser(clic(f * 1.4, .05), s, g)
def craque(s, d, g): n = int(d * SR); poser(bande(n, 180, 1400, -3) * (rng.random(n) < .02) * 6 * np.linspace(.4, 1, n), s, g)
def ding(s, g=.05): poser(note(784, .5), s, g); poser(note(1174, .6), s + .11, g * .8)
def frein(s, d, g):  # métal qui mord et crisse
    x = T(d); poser((bande(len(x), 1800, 7500, -1) + .8 * np.sign(np.sin(2 * np.pi * (1250 - 500 * x / d) * x)) * .4) * np.exp(-x * 3.2 / d), s, g)

# 1 : le câble casse et fouette
for s in (.02, .14, .24, .33): fil(s, .045)
poser(choc(60, .5, 1, 1.4), .42, .30); acier(.42, 330, 1.1, .10); poser(glissando(1500, 180, .5), .44, .05)
for s in (.62, .95, 1.4): poser(bande(int(.3 * SR), 500, 4500, -2) * np.sin(np.pi * np.linspace(0, 1, int(.3 * SR))) ** 2, s, .055, .4 - s * .5)
# 2 : un seul câble
for k in range(4): craque(Z['fil'] + .3 + k * .75, .4, .05)
for s in np.arange(Z['lache'], Z['fini'], .17): fil(s, .035)
poser(choc(80, .4, 1, .5), Z['fini'], .20); poser(note(196, .5), Z['fini'], .05); poser(note(185, .6), Z['fini'] + .1, .05)
# 3 à 5 : les câbles se posent, s'écartent, la pince
for o in range(5): s = Z['plusieurs'] + .61 + o * .30; claque(s, .17); acier(s, 520 + 55 * o, .5, .05, -.4 + .2 * o)
ding(Z['quatre'] + .68, .045)
poser(souffle(.6), Z['suffit'] + .15, .07); ding(Z['suffit'] + .9)
poser(glissando(500, 900, .8), Z['controle'] + .1, .016)
for k in range(4): tic(Z['controle'] + .15 + k * .22, .035)
poser(souffle(.4), Z['change'] + .3, .06); claque(Z['change'] + 1.05, .14)
poser(clic(500, .1), Z['tous'] + .5, .06); poser(choc(140, .25, 1, 1.4), Z['cassent'] - .03, .28); acier(Z['cassent'], 420, .8, .09); poser(glissando(700, 160, .8), Z['cassent'] + .1, .035)
# 6 : rails et mâchoires
poser(glissando(260, 340, 2.2), Z['rails'] + .2, .012)
for s in (Z['rails'] + .55, Z['machoires'] + .95): tic(s)
for k in range(3): acier(Z['pretes'] + .3 + k * .628, 900, .2, .040)
# 7 : la roue accélère puis se bloque
s, v = Z['roue'], 9.
while s < Z['reliee'] + 1.0: tic(s, .022, 1300); s += .145
s = Z['trop']
while s < Z['bloque']: tic(s, .040, 1300 + 260 * (s - Z['trop'])); s += .16 / (1 + 3.4 * (s - Z['trop']))
poser(glissando(180, 520, Z['bloque'] - Z['trop']), Z['trop'], .030)
claque(Z['bloque'], .30); acier(Z['bloque'], 300, .9, .10)
# 8 : la cordelette tire, les mâchoires serrent
poser(glissando(180, 420, .5), Z['tire'] + .1, .05); acier(Z['tire'] + .68, 700, .3, .05)
frein(Z['serrent'] + .3, 1.5, .075); poser(choc(58, .5, 1, .8), Z['stop'] - .02, .34); acier(Z['stop'], 240, 1.0, .08)
frein(Z['declenche'] + .08, .6, .085); poser(choc(62, .45, 1, .8), Z['declenche'] + .14, .28)
# 9 : 1854
craque(Z['monte'], 1.6, .05)
for k in range(7): acier(Z['monte'] + .1 + k * .23, 760, .12, .022, .3 * (-1) ** k)
h = Z['corde'] - .08; poser(souffle(.3), h - .24, .08); poser(choc(120, .3, 1, 1.6), h, .32); poser(choc(75, .4, 1, .8), h + .13, .24); acier(h + .13, 380, .6, .06)
for k in range(26): f = rng.uniform(320, 900); poser(glissando(f, f * rng.uniform(1.15, 1.5), rng.uniform(.25, .5)), Z['reste'] + rng.uniform(0, .9), .009, rng.uniform(-.9, .9))   # hourra
for k in range(70): poser(clic(rng.uniform(900, 1900), .04), Z['reste'] + rng.uniform(.1, 1.2), .016, rng.uniform(-.9, .9))
# 10 : amortisseurs
poser(glissando(150, 95, 2.4), Z['bas'], .030); ding(Z['amort'] + .75, .035)
c = Z['amort'] + 1.25; poser(choc(52, .6, 1, .25), c, .24); poser(glissando(230, 120, 1.4), c, .035); craque(c, 1.0, .04)
# 11 : coincés
poser(choc(70, .3, 1, .4), Z['donc'] + .1, .12); poser(bande(int(.9 * SR), 350, 2200, -3) * np.sin(np.pi * np.linspace(0, 1, int(.9 * SR))) ** 1.4, Z['coince'] + .5, .045)
tic(Z['danger'] + .4, .03); poser(note(392, .5), Z['voisin'], .04); poser(note(370, .6), Z['voisin'] + .16, .04)

# musique : nappe très discrète, quatre accords
acc = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 196, 246.9)]
for k in range(13):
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
