"""Bande-son de l'épisode 2, entièrement synthétisée (aucun son externe), mixée sous la voix.
python outils/sons2.py videos/2/voix.mp3 public/mixage-2.wav
Version anglaise : 3e argument = JSON des repères, produit par outils/reperes-en.sh 2"""
import json, re, subprocess, sys
import numpy as np
EN = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else None
SR = 48000; D = EN['duree'] if EN else 86.64; N = int(D * SR); rng = np.random.default_rng(11)
t = np.arange(N) / SR

def bande(n, bas, haut, pente=0.0):
    """Bruit filtré entre deux fréquences (Hz) ; pente en dB/octave négative = plus sourd."""
    f = np.fft.rfftfreq(n, 1 / SR); S = np.fft.rfft(rng.standard_normal(n))
    g = 1 / (1 + (bas / np.maximum(f, 1)) ** 4) / (1 + (f / haut) ** 4) * np.maximum(f, 20) ** (pente / 6)
    x = np.fft.irfft(S * g, n); return x / (np.std(x) + 1e-9)
def env(a, b, fondu=.12):
    return np.clip((t - a) / fondu, 0, 1) * np.clip((b - t) / fondu, 0, 1)
mix = np.zeros((N, 2))
def W(s):  # instant français -> instant de la version rendue
    return float(np.interp(s, [b for _, b in EN['reperes']], [a for a, _ in EN['reperes']])) if EN else s
def poser(x, s, g, pan=0.0, reel=False):  # reel : s est déjà un instant de la vidéo ; la cuisine n'existe pas en anglais
    if EN and not reel:
        if s > 82.3: return
        s = W(s)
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

# ambiances : orbite (grave et feutrée), rue à l'aube, ville vue de haut (vent), cuisine
ORBITE = ((0, 4.0), (11.72, 26.74), (60.58, 71.06)); RUE = ((4.98, 11.72), (27.5, 39.96), (50.42, 54.62), (58.38, 59.28), (74.6, 82.36))
HAUT = ((4.0, 4.98), (26.74, 27.5), (39.96, 50.42), (54.62, 58.38), (59.28, 60.58), (71.06, 74.6))
grave = bande(N, 35, 140, -3) * .020; rumeur = bande(N, 90, 700, -6) * .016
vent = bande(N, 180, 900, -3) * (.6 + .4 * np.sin(2 * np.pi * .31 * t)) * .026
for a, b in ORBITE: mix += (grave * env(W(a), W(b), .15))[:, None]
for a, b in RUE:
    mix += (rumeur * env(W(a), D + 1 if EN and b > 82 else W(b), .15))[:, None]
    for s in np.arange(a + .3, b - .6, 1.7): oiseau(s + rng.uniform(0, .8), .011, rng.uniform(-.8, .8))
for a, b in HAUT: h = env(W(a), W(b), .15); mix += np.stack([vent * h, np.roll(vent, 900) * h], 1)
cuisine = ((bande(N, 60, 500, -6) * .010 + .006 * np.sin(2 * np.pi * 100 * t) + .003 * np.sin(2 * np.pi * 200 * t)) * env(82.3, D, .2))[:, None]
if not EN: mix += cuisine

# transitions
plans = [float(x) for x in re.findall(r'^\tplan\(([\d.]+),', open('src/episodes/ep2/scenes.ts').read(), re.M)]
if EN: plans = EN['plans']
for s in plans[1:]: poser(souffle(), s - .06, .022, rng.uniform(-.3, .3), True)

# actions
if EN:  # accroche : la rue, le point se pose
    mix += (rumeur * env(0, W(0), .15))[:, None]
    poser(choc(190, .12), EN['point'], .14, 0, True); poser(note(784, .5), EN['point'] + .02, .07, 0, True); poser(note(1174, .6), EN['point'] + .14, .06, 0, True)
poser(souffle(1.5), 2.6, .11, -.2); poser(choc(60, .6, 1, .1), 3.2, .10)              # le satellite frôle
poser(souffle(.9), 4.0, .09)                                                          # plongée
poser(choc(190, .12), 7.72, .14); poser(note(784, .5), 7.74, .07); poser(note(1174, .6), 7.86, .06)  # point bleu
for i in range(6): poser(clic(900 + 90 * i, .07), 11.9 + i * .06, .08, -.5 + i * .2)  # panneaux
poser(choc(110, .3, 1, .5), 11.95, .15); poser(souffle(.8), 12.0, .05)
for k in range(5): tic(14.4 + k * .22, .035)
poser(glissando(220, 660, 1.0), 18.3, .022); poser(verre(1900, .4), 19.3, .07)        # mesure
for s in np.arange(21.2, 26.6, .612): onde(.05, s, .15 * np.sin(s * 3))
poser(souffle(.8), 26.7, .07)
for s in np.arange(27.55, 28.7, .43): onde(.035, s)
for s in (28.86, 29.34): poser(choc(170, .16, 1, .4), s + .1, .13)                    # deux horloges
for k in range(6): tic(29.0 + k * .5, .045, 2300); tic(29.57 + k * .5, .045, 1700)
poser(note(660, .5), 32.2, .05)
poser(glissando(180, 720, 1.2), 34.45, .030); poser(souffle(1.2), 34.4, .05); poser(choc(210, .16, 1, .5), 35.68, .15)  # la règle
poser(glissando(300, 180, 2.0), 37.0, .014)
def claque(s, g=.20): poser(choc(95, .35, 1, .9), s, g); poser(verre(1500, .4), s, g * .3)
poser(glissando(260, 520, .95), 40.35, .022); claque(41.25, .17)                      # cercles
for i in range(26): poser(clic(1000 + i * 26), 41.3 + i * .045, .045, .8 * np.sin(i * .5))
claque(46.1); poser(note(523, .5), 46.25, .05)
claque(47.88, .22); poser(note(784, .5), 48.05, .06); poser(note(1046, .7), 48.17, .05)
for k in range(17): tic(52.3 + k * .135 + rng.uniform(-.03, .03), .055, rng.uniform(1500, 2600))  # elle tremble
poser(note(370, .5), 53.2, .06); poser(note(277, .6), 53.34, .06)
poser(glissando(700, 260, 1.2), 55.9, .030); poser(choc(140, .16, 1, .3), 57.08, .12)
for k in range(4): tic(58.4 + k * .1, .05, rng.uniform(1500, 2600))
claque(58.94, .13); poser(note(988, .4), 58.96, .05)                                  # elle se cale
poser(glissando(260, 700, .43), 59.42, .03); poser(choc(190, .12), 59.98, .14); poser(note(784, .5), 60.0, .07); poser(note(1174, .7), 60.12, .06)
u = 62.2; v_ = 62.2
while u < 69.0: tic(u, .034, 2500); u += .40                                          # en haut, plus vite
while v_ < 69.0: tic(v_, .030, 1500); v_ += .5
poser(note(880, .5), 66.6, .05)
poser(glissando(240, 900, 2.0), 71.5, .026); poser(souffle(1.9), 71.6, .07)           # la fuite, puis l'eau
poser(bande(int(.7 * SR), 300, 3500, -3) * np.exp(-T(.7) * 6), 73.55, .06); poser(glissando(500, 170, .25), 73.6, .08)
for i, s in enumerate((77.0, 77.5, 78.0, 78.5)): poser(note((523, 659, 784, 1046)[i], .9, .05), s, .022, -.5 + i * .33)
poser(choc(100, .2, 1, .4), 84.75, .15); poser(bande(int(1.7 * SR), 300, 1800, -3) * np.sin(np.pi * np.linspace(0, 1, int(1.7 * SR))) ** 2, 84.8, .025)
poser(verre(2100, .3), 85.5, .03)

# musique : nappe très discrète, quatre accords
acc = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 196, 246.9)]
for k in range(18):
    a = k * 4.92; e_ = np.clip((t - a) / 1.2, 0, 1) * np.clip((a + 6.1 - t) / 1.4, 0, 1)
    for n, f in enumerate(acc[k % 4]):
        for d in (-.4, .4): s_ = np.sin(2 * np.pi * (f + d) * t + n) * e_ * .0042; mix[:, 0 if d < 0 else 1] += s_
    if a < D: poser(note(acc[k % 4][0] / 2, 2.4, .02), a, .018, 0, True)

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
