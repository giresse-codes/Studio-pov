"""Bande-son de l'épisode 5, entièrement synthétisée (aucun son externe), mixée sous la voix.
python outils/sons5.py videos/5/voix.mp3 mixage.wav (instants : videos/5/temps.json)
Version anglaise : 3e argument = JSON des instants, produit par outils/reperes-en.sh 5"""
import json, re, subprocess, sys
import numpy as np
Z = json.load(open(sys.argv[3] if len(sys.argv) > 3 else 'videos/5/temps.json'))
SR = 48000; D = Z.get('duree', 76.1); N = int(D * SR); rng = np.random.default_rng(51)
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

# ambiance : souffle de cabine, vent du dehors
cab = bande(N, 50, 380, -4) * .012 + bande(N, 300, 1800, -5) * .004; vent = bande(N, 250, 2600, -4); moteur = bande(N, 40, 220, -3)
mix += cab[:, None]
for a, b, g in ((Z['haut'], Z['gonfle'], .030), (Z['metres'], Z.get('metresFin', Z['pousse']), .030), (Z['vol'], Z['bas'], .030)): mix += ((vent + moteur) * g * env(a, b, .15))[:, None]
for a, b, g in ((Z['sortir'], Z['fissure'], .014), (Z['rien'], Z['trois'], .055), (Z['casse'], Z['oui'], .030), (Z['relais'], Z['souci'], .012), (Z['souci'], Z['humidite'], .026)): mix += (vent * g * env(a, b, .12))[:, None]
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
# 1 : le trou, puis le recul
poser(note(196, .9), 0, .06); poser(glissando(300, 620, .5), .75, .035); poser(choc(80, .35, 1, .5), 1.26, .16)
# 2 : la pression
for k in range(5): poser(choc(120 + 12 * k, .16, 1, .3), Z['simple'] + 1.35 + k * .07, .09)
siffle(Z['gonfle'], 1.4, .020, 700); poser(glissando(120, 210, 1.2), Z['gonfle'] + .1, .030)
for k in range(4): poser(glissando(260 + 40 * k, 420 + 60 * k, .22), Z['ballon'] + .05 + k * .24, .040); craque(Z['ballon'] + .05 + k * .24, .2, .035)
ding(Z['metres'] + .35, .035)
for k in range(5): poser(choc(70, .3, 1, .2), Z['pousse'] + .1 + k * .45, .12)
craque(Z['sortir'], 1.4, .05)
# 3 : la fissure
for k in range(9): poser(verre(rng.uniform(2400, 4200), .2), Z['fissure'] + .15 + k * .09, .05, rng.uniform(-.5, .5))
poser(choc(95, .4, 1, 1.4), Z['rien'], .28)
for k in range(24): poser(verre(rng.uniform(1700, 5200), .4), Z['rien'] + rng.uniform(0, .8), .035, rng.uniform(-.8, .8))
poser(note(196, .5), Z['rien'] + .35, .05); poser(note(185, .6), Z['rien'] + .45, .05)
# 4 : les trois vitres
for d, f in ((.10, 1300), (.40, 1600), (.70, 2000)): poser(souffle(.3), Z['trois'] + d, .05); poser(choc(110, .28, 1, .7), Z['trois'] + d + .34, .20); poser(verre(f, .5), Z['trois'] + d + .34, .08); tic(Z['trois'] + d + .40, .03)
for k in range(7): poser(choc(130, .12, 1, .3), Z['dehors'] + .1 + k * .07, .06)
ding(Z['milieu'] + .45, .035)
for k in range(3): poser(verre(900, .15), Z['touches'] + .42 + k * .314 * 2, .07); poser(choc(210, .08, 1, .4), Z['touches'] + .42 + k * .314 * 2, .07)
# 5 : le front
poser(choc(150, .2, 1, .3), Z['front'] + .25, .10); poser(glissando(900, 520, .5), Z['front'] + .95, .018); poser(bande(int(.8 * SR), 200, 900, -4) * np.sin(np.pi * np.linspace(0, 1, int(.8 * SR))) ** 2, Z['front'] + .5, .030)
# 6 : elles fatiguent
x = T(3.2); poser(np.sin(2 * np.pi * 61 * x) * np.sin(np.pi * x / 3.2) * (1 + .5 * np.sin(2 * np.pi * 9 * x)), Z['ensemble'] + .2, .040); craque(Z['ensemble'] + .6, 2.6, .05)
for k in range(8): poser(verre(rng.uniform(2600, 4200), .15), Z['fatiguent'] + .1 + k * .13, .035)
poser(glissando(330, 150, .9), Z['fatiguee'] + .3, .035); poser(note(196, .5), Z['sert'], .05); poser(note(185, .6), Z['sert'] + .1, .05)
# 7 : la mèche, puis l'air
d = Z['trou'] + .12 - Z['perce'] - .1; x = T(d); poser((.5 * np.sign(np.sin(2 * np.pi * (170 + 30 * x) * x)) + .6 * np.sin(2 * np.pi * 1240 * x) + bande(len(x), 1500, 6000, -2) * .5) * np.clip(x / .1, 0, 1) * np.clip((d - x) / .08, 0, 1), Z['perce'] + .1, .030)
tic(Z['trou'] + .14, .05); siffle(Z['passe'], 1.0, .050, 1500); poser(souffle(.9), Z['passe'] + .05, .10); siffle(Z['pression'], 1.9, .012)
ding(Z['repose'] + .4, .055)
# 8 : la vitre de dehors lâche
poser(choc(90, .4, 1, 1.4), Z['casse'], .28)
for k in range(18): poser(verre(rng.uniform(1700, 5000), .35), Z['casse'] + rng.uniform(0, .8), .035, rng.uniform(-.8, .8))
siffle(Z['enfuir'], 1.8, .040); siffle(Z['oui'], 1.3, .016, 3200); poser(note(523, .6), Z['petit'] + .1, .030); poser(note(659, .7), Z['petit'] + .25, .030)
siffle(Z['relais'], 3.0, .008, 3200); poser(choc(64, .5, 1, .6), Z['prend'], .26); ding(Z['prend'] + .35, .040)
# 9 et 10 : le givre arrive, puis s'en va
gel(Z['souci'] + .3, 2.6, .020); ding(Z['moins'], .040); gel(Z['givre'] - .1, 1.8, .045); poser(glissando(900, 1700, 1.5), Z['givre'], .010)
siffle(Z['echappe'], 2.2, .022, 1900); poser(glissando(500, 900, 1.0), Z['aussi'], .018)
# 11 : les nuages, le doigt, le trou
poser(note(523, .8), Z['nuages'] + .1, .035); poser(note(784, .9), Z['nuages'] + .28, .030)
for s0 in (Z['toucher'], Z['derriere']):
    if s0 is None: continue  # plan absent de cette langue
    for k in range(2): poser(verre(900, .15), s0 + .28 + k * .57, .06); poser(choc(210, .08, 1, .4), s0 + .28 + k * .57, .06)
gel(Z['rien2'], .9, .018); poser(note(392, .7), Z['expres'] + .05, .035); poser(note(523, .8), Z['expres'] + .2, .035)

# musique : nappe très discrète, quatre accords
acc = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 196, 246.9)]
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
out = mix * duc[:, None] * 1.15 + v[:, None]
out *= np.clip((D - t) / .12, 0, 1)[:, None]
out = np.tanh(out / .92) * .92
print('voix rms %.3f  effets rms %.4f  crête %.2f' % (np.std(v), np.std(mix), np.abs(out).max()))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11', '-ar', str(SR), sys.argv[2]], input=out.astype('<f4').tobytes(), check=True)
