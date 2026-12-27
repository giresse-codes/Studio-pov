"""Bande-son de l'épisode 7, entièrement synthétisée (aucun son externe), mixée sous la voix.
python outils/sons7.py videos/7/voix.mp3 mixage.wav (instants : videos/7/temps.json)"""
import re, subprocess, sys
import numpy as np
SR = 48000; D = 65.3; N = int(D * SR); rng = np.random.default_rng(61)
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

# ambiance : salle de bain claire, jardin derrière les volets
import json
Z = json.load(open('videos/7/temps.json'))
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
for k in range(26):
    s = .3 + k * 2.55 + rng.uniform(-.6, .6)
    if s < D - 1: oiseau(s, .008, rng.uniform(-.8, .8))
# 1 : la porte s'ouvre, l'odeur arrive
porte(.02); poser(glissando(330, 390, .35), .10, .02); brume(.25, 1.3, .05); poser(note(392, .4), .30, .03); poser(glissando(430, 170, .55), Z['nez'] + .42, .055); poser(note(147, .9), Z['nez'] + .95, .05); brume(Z['nez'] + .3, 1.6, .05)
# 2 : le tuyau tout droit
poser(choc(120, .3, 1, .8), Z['droit'] + .30, .22); acier(Z['droit'] + .32, 420, .5, .05); acier(Z['pose'], 640, .3, .03)
eau(Z['descend'], Z['remonte'] + .15, .040); brume(Z['remonte'], 1.6, .075); poser(glissando(140, 330, .9), Z['remonte'] + .05, .035); brume(Z['nez2'], 1.9, .070)
poser(choc(82, .35, 1, .8), Z['croix'], .24); poser(note(185, .6), Z['croix'] + .02, .05)
# 3 : on plie
for k in range(7): acier(Z['plie2'] + .05 + k * .12, 300 + 55 * k, .22, .022, (-1) ** k * .3)
poser(glissando(210, 520, .9), Z['plie2'] + .05, .045); ding(Z['plie2'] + 1.05, .045)
eau(Z['coule'] + .05, Z['reste1'] + .1, .040); goutte(Z['reste1'] + .35); goutte(Z['reste1'] + .75, .04)
# 4 : le bouchon
ding(Z['bouchon'] + .1, .035); eau(Z['bouchon'] + .6, Z['gaz'] + .1, .036)
brume(Z['gaz'], 1.9, .055)
for k in range(3): poser(choc(115 - 8 * k, .25, 1, .2), Z['gaz'] + .42 + k * .604, .20 - .03 * k)
ding(Z['siphon'], .055)
poser(note(262, .5), Z['coude'] + .3, .028); poser(note(330, .4), Z['erreur'] + .1, .035); poser(note(415, .5), Z['erreur'] + .28, .035)
# 5 : la chasse d'eau
poser(clic(700, .06), Z['grosse'] + .02, .12); eau(Z['grosse'] + .1, Z['aspire'] + .3, .080, .8); poser(choc(55, .9, 1, .3), Z['coup'] + .15, .25)
vent(Z['aspire'] + .05, 1.5, .060); poser(glissando(300, 620, 1.0), Z['aspire'] + .2, .025); slurp(Z['slurp'] - .30, .95, .12); bulle(Z['slurp'] + .7, .08, 190); brume(Z['slurp'] + .8, 1.0, .06)
# 6 : jusqu'au toit
for k in range(3): u = Z['ajoute'] + .15 + k * .45 + .13; poser(choc(150 - 14 * k, .25, 1, .8), u, .20); poser(note(330 * 1.189 ** (k * 2), .3), u, .03)
vent(Z['toit'], 1.5, .050); acier(Z['toit'] + .12, 520, .4, .035); vent(Z['air'], 1.2, .060); ding(Z['ventil'] + .15, .050); vent(Z['ventil'], .9, .040)
# 7 : glouglou
for k, d in enumerate((-.75, -.45, -.24, -.08, .10, .26)): bulle(Z['bulle'] + d + .24, .10, 210 + 35 * (k % 3))
for k in range(6): bulle(Z['manque'] + .15 + k * .24, .055, 300 + 40 * (k % 3))
# 8 : l'évaporation
poser(note(147, 1.2), Z['ennemi'] + .1, .050); poser(note(139, 1.4), Z['ennemi'] + .7, .045); siffle(Z['evap'], 1.4, .010, 3200)
for k in range(13): poser(bande(int(.09 * SR), 1200, 7000, -2) * np.linspace(1, 0, int(.09 * SR)) ** 2, Z['pars'] + .02 + k * .095, .050, rng.uniform(-.5, .5))
for k in range(5): tic(Z['personne'] + .05 + k * .16, .018, 3400)
poser(glissando(420, 210, 1.5), Z['disparait'] + .1, .022); goutte(Z['goutte'], .07); goutte(Z['goutte2'], .09)
# 9 : la porte est grande ouverte
porte(Z['porte'] + .28); brume(Z['porte'] + .3, 1.5, .085); brume(Z['bienvenue'], 1.6, .095); poser(note(131, 1.1), Z['bienvenue'] + .1, .055); poser(note(185, 1.0), Z['bienvenue'] + .1, .030)
# 10 : une minute d'eau
poser(note(262, .4), Z['rentrant'] + .1, .030); acier(Z['demonter'] + .30, 700, .4, .05); poser(choc(140, .2, 1, .5), Z['demonter'] + .30, .10)
poser(clic(1100, .05), Z['couler'] + .42, .10); eau(Z['couler'] + .5, Z['minute'] + .1, .044); eau(Z['minute'] + .05, Z['lavabo'] - .2, .018)
for k in range(9): tic(Z['minute'] + .08 + k * .14, .045)
ding(Z['lavabo'] - .42, .035); eau(Z['lavabo'] - .3, Z['douche'] - .1, .046); eau(Z['douche'] - .2, Z['evier'] + .1, .060); poser(clic(900, .05), Z['evier'] + .3, .09); eau(Z['evier'] + .35, Z['revient'] + .05, .050)
# 11 : ça marche
eau(Z['revient'], Z['va'] + .1, .036); ding(Z['revient'] + 1.0, .055)
vent(Z['va'] + .05, 1.0, .028); poser(choc(105, .3, 1, .8), Z['valise'] + .36, .22)
for k, f in enumerate((523, 659, 784)): poser(note(f, .6), Z['va'] + .25 + k * .12, .030)
poser(glissando(340, 260, .4), Z['reste'] + .3, .030); poser(clic(1700, .04), Z['appelle'] + .1, .05); poser(note(440, .35), Z['appelle'] + .25, .022); poser(note(523, .6), Z['fuite'] + .1, .032); poser(note(784, .5), Z['fuite'] + .24, .030)

# musique : nappe très discrète, quatre accords
acc = [(196, 246.9, 293.7), (164.8, 196, 246.9), (174.6, 220, 261.6), (196, 246.9, 293.7)]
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
out = mix * duc[:, None] * .92 + v[:, None]
out *= np.clip((D - t) / .12, 0, 1)[:, None]
out = np.tanh(out / .92) * .92
print('voix rms %.3f  effets rms %.4f  crête %.2f' % (np.std(v), np.std(mix), np.abs(out).max()))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11,volume=1.4dB,alimiter=limit=0.86:level=0', '-ar', str(SR), sys.argv[2]], input=out.astype('<f4').tobytes(), check=True)
