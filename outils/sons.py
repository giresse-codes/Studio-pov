"""Bande-son de l'épisode 1, entièrement synthétisée (aucun son externe), mixée sous la voix.
python outils/sons.py videos/1/voix.mp3 public/mixage-1.wav
Version anglaise : 3e argument = JSON des repères, produit par outils/reperes-en.sh 1"""
import json, re, subprocess, sys
import numpy as np
EN = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else None
SR = 48000; D = EN['duree'] if EN else 78.74; N = int(D * SR); rng = np.random.default_rng(7)
t = np.arange(N) / SR

def bande(n, bas, haut, pente=0.0):
    """Bruit filtré entre deux fréquences (Hz) ; pente en dB/octave négative = plus sourd."""
    f = np.fft.rfftfreq(n, 1 / SR); S = np.fft.rfft(rng.standard_normal(n))
    g = 1 / (1 + (bas / np.maximum(f, 1)) ** 4) / (1 + (f / haut) ** 4) * np.maximum(f, 20) ** (pente / 6)
    x = np.fft.irfft(S * g, n); return x / (np.std(x) + 1e-9)
def env(a, b, fondu=.12):
    return np.clip((t - a) / fondu, 0, 1) * np.clip((b - t) / fondu, 0, 1)
mix = np.zeros((N, 2))
def W(s):  # instant français -> instant de la version rendue ; None = action absente
    if not EN: return s
    if s > 72 or 61.4 < s < 63.7: return None
    return float(np.interp(s, [b for _, b in EN['reperes']], [a for a, _ in EN['reperes']]))
def poser(x, s, g, pan=0.0, reel=False):  # reel : s est déjà un instant de la vidéo
    s = s if reel else W(s)
    if s is None: return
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

# ambiances
piece = bande(N, 60, 500, -6) * .010
for a, b in ((0, W(5.84)), (W(12.62), W(63.82)), (W(67.84), D + 1 if EN else 76.36)): mix += (piece * env(a, b))[:, None]
h = env(W(5.75), W(12.7), .2); vent = bande(N, 180, 900, -3) * (.6 + .4 * np.sin(2 * np.pi * .31 * t)) * .034
mix += np.stack([vent * h, np.roll(vent, 900) * h], 1)
p = env(W(63.72), W(67.9), .12)
mix += np.stack([bande(N, 700, 9000, -2) * .030 * p, bande(N, 700, 9000, -2) * .030 * p], 1)
for s in rng.uniform(63.9, 67.7, 90): poser(clic(rng.uniform(1800, 4200), .03), s, rng.uniform(.01, .04), rng.uniform(-.8, .8))
orbite = bande(N, 30, 160, -3)
if not EN: mix += (orbite * .03 * env(76.95, 78.74, .25))[:, None]

# transitions
plans = [float(x) for x in re.findall(r'^\tplan\(([\d.]+),', open('src/episodes/ep1/scenes.ts').read(), re.M)]
if EN: plans = EN['plans']
for s in plans[1:]: poser(souffle(), s - .06, .022, rng.uniform(-.3, .3), True)
poser(souffle(.95), 76.1, .07)

# actions
for s, g in ((1.2, .16), (2.48, .13)): poser(verre(2500, .2), s, g); poser(choc(420, .09, .5, .8), s, g)
def saucisse(s, g=.22, reel=False): poser(choc(120, .2, 1, .5), s, g, 0, reel)
if EN:  # accroche : la saucisse déverrouille, le stylo ne fait rien
    saucisse(EN['saucisse'], .22, True)
    for f, d in ((880, .1), (1318, .19)): poser(note(f, .4), EN['saucisse'] + d, .07, 0, True)
    for s in EN['stylo']: poser(verre(2500, .2), s, .15, 0, True); poser(choc(420, .09, .5, .8), s, .13, 0, True)
saucisse(4.30); saucisse(4.92, .10)
for f, d in ((880, 0), (1318, .09)): poser(note(f, .4), 4.98 + d, .07)
saucisse(8.75, .16)
for s in (9.45, 10.66, 11.87): poser(souffle(.3), s, .018)
for s in (16.0, 16.35, 16.65, 16.9, 17.15): poser(souffle(.3), s, .03); poser(clic(900, .07), s + .3, .08)
for i in range(21): poser(clic(1100 + i * 28), 19.12 + i * .036, .055, -.5 + i * .05)
for j in range(10): poser(clic(700 + j * 40, .07), 20.42 + j * .062, .07, .5 - j * .1)
poser(verre(1700, .4), 21.45, .10); poser(choc(200, .15), 21.45, .10)
poser(note(660, .5), 23.9, .05); poser(note(990, .9), 24.75, .04)
poser(choc(140, .16, 1, .3), 30.62, .12); poser(note(330, .9, .1), 30.7, .05)
poser(verre(2500, .2), 33.4, .15); poser(choc(420, .09, .5, .8), 33.4, .12)
saucisse(35.28, .2); poser(note(330, .9, .1), 35.35, .05)
for k in range(8): poser(clic(1250), 43.9 + (k - 1) * .2 if k else 42.7, .07)
for s in (45.4, 46.4): poser(note(784, .28), s + .3, .06)
poser(note(370, .5), 47.62, .09); poser(note(277, .6), 47.76, .09)
poser(choc(120, .16, 1, .4), 50.1, .16)
poser(souffle(.7), 53.2, .03)
poser(verre(1900, .4), 55.42, .10); poser(note(1046, .5), 55.44, .06)
ph0 = 0
for k in range(int(7.4 * 200)):  # un tic par balayage, de plus en plus serré
    u = k / 200; ph = u * 1.2 + .55 * u * u; nb = min(4, 1 + int(u / 1.4)); q = int(ph * nb)
    if q != ph0: poser(clic(1700, .03), 56.34 + u, .038); ph0 = q
for k in range(6): poser(clic(520 + 70 * (k % 3), .08), 64.75 + k * .32, .07)
for s in (67.95, 68.1, 68.22, 68.36, 68.5): poser(clic(700, .08), s + .15, .09)
poser(choc(120, .16, 1, .4), 69.5, .15); poser(note(523, .6), 69.55, .05)
poser(choc(190, .12), 74.26, .14); poser(note(784, .5), 74.28, .07); poser(note(1174, .6), 74.4, .06)

# musique : nappe très discrète, quatre accords
acc = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 196, 246.9)]
for k in range(16):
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
