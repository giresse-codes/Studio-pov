#!/usr/bin/env python3
"""Mixage de cash #2 : voix 100 %, vrais sons de la banque privée (sons-a-ta-place), musique avec ducking.
Usage : son_cash02.py <video_muette.mp4> <sortie.mp4>"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, '/home/user/sons-a-ta-place')
from banque import *
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = json.load(open(R + '/finance-studio/src/donnees/cash-02-mots.json'))
w = lambda i: M[i]['s']
video, sortie = sys.argv[1:3]
D = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=duration', '-select_streams', 'v', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.strip().strip(','))
n = int(D * SR)
voix = np.zeros((n, 2)); v = lire(R + '/videos/cash-02/voix-montee.wav'); poser(voix, v / np.abs(v).max() * .85, 0)
fx = np.zeros((n, 2))
def craie(t, d, g=.17, k=[0]):  # un morceau différent de la craie à chaque tracé
    k[0] += 1; a = .5 + (k[0] * 2.3) % (16 - d); poser(fx, son('craie', a, a + d, .02, .1), max(0, t), g)
def coup(nom, t, g, a=0, b=None, **k): poser(fx, son(nom, a, b, **k), max(0, t), g)
def meule(t0, t1, g): coup('feu_2', t0, g, 1, 1 + t1 - t0, fa=.05, fb=.25, bas=1500)
# caméra qui glisse + craie de chaque nouveau dessin
for i in [11, 21, 39, 55, 62, 83, 90, 111, 121, 137, 157, 165, 187, 200, 215]:
    coup('whoosh_3', w(i) - .15, .1); craie(w(i) + .05, .75)
coup('impact_grave_1', 0, .4); meule(0, 2.3, .16)
for i in [17, 19]: coup('pop_3', w(i) - .1, .22)
coup('porte_grince', w(27) + .15, .3); coup('gag_boing', w(36), .16)
for k in range(9): coup('touche', w(41) + k * .165, .2)
craie(w(49), .3); craie(w(53), .35); coup('erreur', w(53), .22)
for t in (.1, 2.8, 5.1): coup('papier', w(55) + t / 5, .25, t, t + .8)
craie(w(70), .3); craie(w(74), .3)
coup('tissu', w(76) + .1, .3); coup('gag_boing', w(80), .14); craie(w(82), .45, .22)
meule(w(85), w(90) - .3, .12); coup('carte', w(87), .25, 0, .8)
meule(w(90), w(111) - .4, .07); craie(w(97), 1.0); coup('pop_2', w(104), .22); coup('pop', w(109), .25); craie(w(110), .35, .22)
coup('tick', w(111), .15, 0, 1.4); coup('ding_bonne_reponse', w(116), .22, 0, 1.5); coup('buzzer_erreur', w(120), .16, 0, .6)
coup('pop', w(127), .25); coup('compteur', w(133), .2, 0, 1.0); craie(w(134), .5); coup('paiement', w(135), .22, 0, 1.4)
coup('compteur', w(137), .16, 0, 2.2); coup('riser', w(148) - .8, .13, 1.5, 3.3)
craie(w(149) - .2, .45); coup('impact_grave_2', w(151), .32); coup('paiement', w(151) + .1, .28, 0, 2); craie(w(153) + .05, .5, .24); craie(w(154), .4)
coup('porte_grince', w(159), .22); coup('sparkle', w(160), .22); coup('bois_sculpte', w(163), .18, 0, .9)
for i in [165, 167, 171]: coup('pop_3', w(i), .2)
craie(w(182), .35); coup('ding_bonne_reponse', w(184), .2, 0, 1.4)
coup('tick', w(188), .16, 0, 1.0); coup('cloches', w(193), .09, 0, 2.2, fb=1.0)
craie(w(205), .3); craie(w(209), .3); craie(w(211), .3); coup('sparkle', w(209), .2)
for k in range(3): coup('pop_3', w(218) + k * .12, .2)
env = np.clip(enveloppe(voix) / .05, 0, 1)
mus = musique('musique_ludique', 0, D, fa=.3, fb=1.2) * (.034 * (1 - .45 * env))[:, None]
mix = voix + fx * (1 - .25 * env)[:, None] + mus
mix = np.tanh(mix * .95)
tmp = sortie + '.wav'; ecrire(tmp, mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', tmp, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', str(D), sortie], check=True); os.remove(tmp)
db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1)
print('niveaux RMS : voix', db(voix), 'effets', db(fx), 'musique', db(mus))
