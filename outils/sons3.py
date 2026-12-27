"""Bande-son de l'épisode 3, entièrement synthétisée (aucun son externe), mixée sous la voix.
python outils/sons3.py videos/3/voix.mp3 public/mixage-3.wav (instants : videos/3/temps.json)
Version anglaise : 3e argument = JSON des instants, produit par outils/reperes-en.sh 3"""
import json, re, subprocess, sys
import numpy as np
Z = json.load(open(sys.argv[3] if len(sys.argv) > 3 else 'videos/3/temps.json'))
SR = 48000; D = Z.get('duree', 73.06); N = int(D * SR); rng = np.random.default_rng(23)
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

# ambiances : cuisine l'été (oiseaux, ventilateur), moteur du frigo, rue
ete = bande(N, 90, 900, -6) * .009; rum = bande(N, 90, 700, -6) * .018
for a, b in ((0, Z['clim']), (Z['ferme'], D)): mix += (ete * env(a, b, .15))[:, None]
for s in np.arange(.4, D - 1, 2.3): oiseau(s + rng.uniform(0, 1), .007, rng.uniform(-.9, .9))
mix += (rum * env(Z['clim'], Z['ferme'], .15))[:, None]
pal = bande(N, 120, 1300, -4) * (.75 + .25 * np.sin(2 * np.pi * 7 * t)); mix += (pal * (.013 * env(0, Z['froid'], .3) + .040 * env(Z['fin'], D, .25) + .034 * env(Z['clim'], Z['rue'], .2)))[:, None]
ron = np.sin(2 * np.pi * 50 * t) + .6 * np.sin(2 * np.pi * 100 * t + 1) + .25 * np.sin(2 * np.pi * 150 * t); ron = ron * (.85 + .15 * np.sin(2 * np.pi * 3.1 * t))
mix += (ron * (.005 * env(Z['froid'], Z['clim'], .3) + .020 * env(Z['moteur'], Z['grille'], .2) + .016 * env(Z['avec'], Z['clim'], .2)))[:, None]

# transitions
for s in Z['plans'][1:]: poser(souffle(), s - .1, .024, rng.uniform(-.3, .3))
def claque(s, g=.20): poser(choc(95, .35, 1, .9), s, g); poser(verre(1500, .4), s, g * .3)
def bulle(s, g=.03): f = rng.uniform(500, 1500); poser(glissando(f, f * 1.7, .06), s, g, rng.uniform(-.6, .6))
def ding(s, g=.05): poser(note(784, .5), s, g); poser(note(1174, .6), s + .11, g * .8)

# actions
poser(choc(75, .3, 1, .6), .02, .20); poser(bande(int(1.6 * SR), 1200, 7000, -2) * np.exp(-T(1.6) * 2.2), .05, .045)  # la porte s'ouvre, l'air froid
poser(bande(int(1.4 * SR), 1200, 6000, -3) * np.sin(np.pi * np.linspace(0, 1, int(1.4 * SR))), Z['air'], .022)
for i in range(4): poser(verre(2600 - 130 * i, .25), Z['puis'] + .15 + i * .23, .028, .3 - .2 * i)                      # le glaçon fond
poser(glissando(260, 620, 1.4), Z['chaude'], .026); ding(Z['chaude'] + .9, .05)
claque(Z['froid'] + .45, .12); poser(choc(120, .25, 1, 1.), Z['pasFroid'] + .12, .22); poser(note(277, .5), Z['pasFroid'] + .14, .05)
for i in range(16): poser(clic(700 + 40 * i, .05), Z['deplace'] + .1 + i * .11, .030, -.7 + i * .09)
poser(souffle(1.1), Z['parois'] + .1, .10); poser(choc(80, .4, 1, .6), Z['parois'] + 1.05, .16); poser(verre(1300, .5), Z['parois'] + 1.1, .06)
for s in np.arange(Z['yaourts'], Z['alcool'] - .1, .085): bulle(s + rng.uniform(0, .05), .016)                         # ébullition
for i in range(14): poser(clic(900 + rng.uniform(0, 500), .05), Z['vole'] + .2 + i * .17, .032, rng.uniform(-.5, .5))
poser(glissando(900, 300, .09), Z['alcool'] + .2, .10); poser(bande(int(1.5 * SR), 500, 4200, -3) * np.sin(np.pi * np.linspace(0, 1, int(1.5 * SR))) ** 1.5, Z['souffle'], .060)
for i in range(18): poser(clic(520 + 20 * i, .05), Z['plein'] + .1 + i * .09, .035, .5 - i * .05)
ding(Z['jeter'] + .9)
for i in range(7): poser(choc(210, .10, 1, .2), Z['jamais'] + .25 + i * .42, .055, rng.uniform(-.5, .5))               # elles butent
u = Z['ecrase'] - .1
while u < Z['ecrase2'] - .3: poser(choc(62, .16, 1, .35), u, .13); poser(bande(int(.25 * SR), 500, 3000, -3) * np.exp(-T(.25) * 14), u + .05, .030); u += 2 * np.pi / 4.2 / 2
ding(Z['comp'], .045); poser(glissando(120, 520, .75), Z['ecrase2'], .05); poser(choc(55, .5, 1, .6), Z['ecrase2'] + .75, .22)
poser(bande(int(2.4 * SR), 300, 2400, -3) * np.sin(np.pi * np.linspace(0, 1, int(2.4 * SR))), Z['grille'], .034)
for i in range(18): poser(clic(800 + 50 * i, .05), Z['grille'] + .15 + i * .13, .026, rng.uniform(-.7, .7))
poser(note(330, .6), Z['tiede'] + .3, .045); poser(note(277, .7), Z['tiede'] + .5, .04)
poser(glissando(300, 1500, 2.6), Z['force'] + .1, .018); poser(bande(int(2.7 * SR), 2500, 8000) * np.linspace(.2, 1, int(2.7 * SR)), Z['force'], .010)
poser(bande(int(1.2 * SR), 1500, 9000, -1) * np.exp(-T(1.2) * 3), Z['derriere'] + .2, .060)
for i in range(16): poser(verre(rng.uniform(2300, 4200), .22), Z['glace'] - .5 + i * .09, .020, rng.uniform(-.6, .6)) # le givre
ding(Z['reparti'] + .3, .05)
for i in range(30): poser(clic(700 + 25 * i, .05), Z['donc'] + .2 + i * .17, .026, -.8 + i * .055)
poser(choc(85, .3, 1, .5), Z['piece'], .12); poser(glissando(220, 440, 1.2), Z['avec'] + .1, .03)
s0 = Z['ferme'] + .95; poser(choc(70, .35, 1, .7), s0, .26); poser(bande(int(.3 * SR), 300, 1500, -3) * np.exp(-T(.3) * 14), s0, .05)  # la porte se ferme
for i, f in enumerate((523, 659, 784)): poser(note(f, 1., .03), Z['fin'] + .5 + i * .16, .035, -.3 + i * .3)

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
