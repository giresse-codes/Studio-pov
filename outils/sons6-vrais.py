"""Bande-son de l'épisode 6 avec de vrais sons et une musique de fond (dépôt privé sons-a-ta-place, cloné à côté : jamais copié ici).
python outils/sons6-vrais.py videos/en/6/voix.mp3 mixage.wav videos/en/6/temps.json 73.17
Seuls le bip et le ronron du micro-ondes sont fabriqués : la banque ne les a pas encore."""
import json, subprocess, sys
import numpy as np
sys.path.insert(0, '/home/user/sons-a-ta-place')
from banque import SR, ambiance, filtre, lire, musique, poser, son
Z = json.load(open(sys.argv[3])); D = float(sys.argv[4]); N = int(D * SR); t = np.arange(N) / SR; rng = np.random.default_rng(6)
fx = np.zeros((N, 2)); mus = np.zeros((N, 2))
def P(nom, s, g, a=0, b=None, vite=1., **k):
    """Pose un extrait ; `vite` change la hauteur (rééchantillonnage)."""
    x = son(nom, a, b, **k)
    if vite != 1: q = np.arange(0, len(x) - 1, vite); x = np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    poser(fx, x, max(0, s), g)
fenetre = lambda a, b, f=.1: np.clip((t - a) / f, 0, 1) * np.clip((b - t) / f, 0, 1)
air = ambiance('vent_murmure', 2, 20, D)                                   # ventilation : souffle réel, filtré
def ronron(a, b, g=.016):
    h = sum(k * np.sin(2 * np.pi * f * t + f) for f, k in ((120, 1), (240, .55), (360, .25)))
    fx[:] += ((h[:, None] * .5 + filtre(air, 250, 1400) * .6) * g) * fenetre(a, b)[:, None]
def bip(s, d=.17, g=.075):
    x = np.arange(int(d * SR)) / SR; poser(fx, np.repeat((np.sin(2 * np.pi * 2050 * x) * np.clip(x / .004, 0, 1) * np.clip((d - x) / .01, 0, 1))[:, None], 2, 1), s, g)
couvert = lambda s, g=.07, i=0: P('cles', s, g, [.52, 2.35, 2.75, 3.15][i % 4], [.80, 2.62, 3.0, 3.4][i % 4], bas=900)
gresil = lambda s, d, g: P('feu_2', s, g, 5.0, 5.0 + d, fa=.08, fb=.25, bas=500)
croc = lambda s, g, i=0: P('croquer', s, g, [.45, 1.15, 5.45][i % 3], [.72, 1.42, 5.75][i % 3], bas=200)

fx += ambiance('appartement', 1, 16, D) * .008                             # la cuisine, le soir
for i, s in enumerate(Z['plans'][1:]): P('whoosh_3', s - .13, .045, vite=[1, 1.12, .92][i % 3])
# 1 : brûlant, glacé
couvert(.10); gresil(.2, 1.2, .05); P('impact_grave_2', Z['bord'], .07, 0, 1.2, fb=.8)
P('porte_ouverture_fermeture', Z['met'] - .1, .13, .3, .9); P('portiere', Z['met'] + .92, .20); P('clic_bouton', Z['compte'] + .12, .16)
ronron(Z['compte'] + .15, Z['bip'], .020)
for k in range(3): bip(Z['bip'] + .02 + k * .27)
couvert(Z['b1'] + .35, .07, 1); gresil(Z['langue'] - .05, .9, .16); P('buzzer_erreur', Z['langue'] + .02, .05, .58, 1.0)
couvert(Z['b2'] + .3, .05, 2)
for k in range(3): croc(Z['glacon'] + .02 + k * .20, .20, k)
P('impact_grave_1', Z['indigne'], .16, 0, 1.0, fb=.6); couvert(Z['indigne'] + .3, .06, 3)
# 2 : les ondes
ronron(Z['quoi'], Z['six'], .012)
P('scan', Z['envoie'] + .12, .08)
for k in range(8): P('pop_3', Z['rebond'] + .12 + k * .26, .055, vite=.8 + .07 * (k % 4))
P('riser', Z['boost'] - 1.0, .07, 2.4, 3.6); gresil(Z['crame'] - .05, 1.5, .17); P('impact_grave_2', Z['crame'], .12, 0, 1.0, fb=.6)
P('pop', Z['six'] + .5, .16); P('souffle', Z['annule'] - .05, .10, .6, 1.8, bas=200, fb=.5)
# 3 : le plateau
ronron(Z['tourne'], Z['epais'], .012)
P('carte', Z['tourne'] + .02, .06, .15, 1.2, fb=.3)
for k in range(5): P('pop_3', Z['chaque'] + .25 + k * .45, .06, vite=.75 + .09 * k)
P('horloge', Z['centre'] + .3, .05, 0, 4.2)
# 4 : la montagne
P('impact_grave_1', Z['montagne'] - .02, .16, 0, 1.4, fb=.8); P('buzzer_erreur', Z['chance'], .10, .58, 1.05); P('impact', Z['chance'], .12, .05, 1.2, fb=.6)
P('scan', Z['rentrent'], .05, vite=.8)
# 5 : le trou
P('ping', Z['alors'] + .22, .08)
for k in range(6): couvert(Z['trou'] + .38 + k * .31, .045, k)
P('succes', Z['anneau'] + .08, .11)
for k in range(3): P('pop_3', Z['plus'] + .2 + k * .2, .05, vite=.9 + .1 * k)
# 6 : congelé
P('impact_grave_2', Z['congele'], .13, 0, 1.2, fb=.7)
for k in range(5): croc(Z['congele'] + .25 + k * .3 + .05 * rng.random(), .045, k)
P('scan', Z['glace'] + .3, .05); gresil(Z['coin'] + .1, 2.9, .11); P('riser', Z['tout'] - .7, .07, 2.7, 3.6)
for k in ('marche', 'arret1', 'repart', 'arret2'):
    if Z.get(k): P('toggle', Z[k] - .02, .22, 0, .25)
ronron(Z.get('marche') or Z['decong'], Z['arret1'], .024); ronron(Z['repart'], Z['arret2'], .024)
P('magie_lumiere', Z['balade'], .05, .1, 2.2, fb=.8)
# 7 : la minute, puis la bonne bouchée
for k in range(4): couvert(Z['remue'] + .1 + k * .3, .045, k)
P('horloge', Z['attends'] + .1, .16, 0, 1.25); P('tick', Z['pile'], .12, 0, 1.15); P('ding_bonne_reponse', Z['pile'] + 1.12, .10, .28, 1.4, fb=.6)
couvert(Z['carre'] + .32, .07, 1); P('succes', Z['bon'] - .05, .07)

# musique : malicieuse, coupée net sur « Bro, how? », puis elle repart
q = Z['serieux'] - .05; r = Z['quoi']
poser(mus, musique('musique_ludique', 0, q, fa=.2, fb=.06), 0); poser(mus, musique('musique_ludique', q, D - r, fa=.15, fb=.25), r)
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], stdout=subprocess.PIPE, check=True).stdout, np.float32)
v = np.pad(v, (0, max(0, N - len(v))))[:N]; v = v * (.16 / np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)))
e = np.sqrt(np.convolve(v ** 2, np.ones(9600) / 9600, 'same')); p = np.clip(e / .08, 0, 1)
out = fx * (1 - .30 * p)[:, None] + mus * (.028 * (1 - .40 * p))[:, None] + v[:, None]
out = np.tanh(out * np.clip((D - t) / .06, 0, 1)[:, None] / .92) * .92
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
print('voix %.1f dB  effets %.1f dB  musique %.1f dB' % (db(v), db(fx), db(mus * .028 * (1 - .4 * p)[:, None])))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11', '-ar', str(SR), sys.argv[2]], input=out.astype('<f4').tobytes(), check=True)
