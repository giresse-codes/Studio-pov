#!/usr/bin/env python3
"""Mixe la bande-son de cash-01 : voix montée + vrais sons (dépôt privé sons-a-ta-place, cloné à côté) + musique avec ducking.
Usage : python3 outils/son_cash01.py   ->  public/voix/cash-01-mix.wav (non versionné)"""
import json, os, sys
import numpy as np
sys.path.insert(0, '/home/user/sons-a-ta-place')
from banque import SR, ambiance, ecrire, enveloppe, filtre, lire, musique, poser, son
ici = os.path.dirname(os.path.abspath(__file__)); racine = os.path.join(ici, '..')
M = json.load(open(os.path.join(racine, 'src/donnees/cash-01-mots.json')))
w = lambda i: M[i]['s']
D = M[-1]['e'] + 1.6
voix = lire(os.path.abspath(os.path.join(racine, '../videos/cash-01/voix-montee.wav')))
n = int(D * SR); v = np.zeros((n, 2)); v[:min(n, len(voix))] = voix[:n]; v *= .9 / np.abs(v).max()
fx = np.zeros((n, 2))
def craie(t, d=.45, g=.2, k=[0]):
    a = 1.0 + (k[0] * 1.37) % 13; k[0] += 1   # chaque tracé prend un autre coup de craie
    poser(fx, son('craie', a, a + d, .01, .06), t, g)
def bombe(t, d=.38, g=.13):   # pas encore de vraie bombe de peinture dans la banque : souffle court filtré
    s = son('serpent', .4, .4 + d, .015, .12, bas=1800); poser(fx, s, t, g)
def bande(t, d=.6, g=.13): poser(fx, son('rembobinage', 1.2, 1.2 + d, .05, .15, bas=200), t - .5, g)
# déplacements de la caméra le long de la bande
for t in (w(12) + .12, w(37) + .12, w(60) + .1, w(74) + .1, w(80) + .12, w(109) + .12, w(137) - .05, w(154) + .1, w(168) + .1, w(180) + .2, w(203) + .08): bande(t)
bande(.5, 1.5, .13)
for t, d in ((w(13), .6), (w(17), .5), (w(22), .35), (w(38), .5), (w(41), .35), (w(52), .3), (w(62), .5), (w(65), .4), (w(75), .4), (w(81), .7), (w(88), .4), (w(93), .5), (w(97), .4),
             (w(110), .5), (w(118), .3), (w(122), .45), (w(124), .3), (w(127), .2), (w(133), .5), (w(137), .6), (w(145) - .1, .5), (w(155), .35), (w(158), .3), (w(164), .3), (w(170), .4),
             (w(175) + .1, .4), (w(182), .5), (w(187), .3), (w(202) + .15, .3), (w(204), .4), (w(208), .45), (w(212), .3), (w(213), .35)): craie(t, d)
for t in (w(39), w(69) + .05, w(131), w(142) - .05): bombe(t)
poser(fx, son('carton'), w(23) - .1, .3)
poser(fx, son('scintillement'), w(24) + .1, .16)
for i in range(5): poser(fx, son('pop_3'), w(34) + i * .07, .13)
poser(fx, son('synth_gresillement', 1, 3.2, .4, .3, bas=300), w(49), .1)      # la bande qui s'abîme
poser(fx, son('erreur'), w(55), .14)
poser(fx, son('clic_bouton'), w(77), .4); poser(fx, son('clic_bouton'), w(79), .4)
poser(fx, son('succes'), w(107), .16)
for i in range(10): poser(fx, son('touche'), w(114) + i * .13 + .2, .16)
poser(fx, son('paiement'), w(133), .14); poser(fx, son('succes'), w(143), .18)
poser(fx, son('buzzer_erreur', 0, .5), w(165), .1)
poser(fx, son('ping'), w(177), .18)
poser(fx, son('frappe_clavier', .2, 1.25), w(191), .16)
for t in (w(198) - .05, w(199), w(201) - .02): poser(fx, son('notification_douce', 0, .8), t, .2)
# musique : baisse automatique sous la voix
mus = musique('musique_ludique', 0, D, .1, 1.4)
duck = 1 / (1 + 14 * enveloppe(v, .3))[:, None]
mix = v + fx + mus * .026 * (.45 + .55 * duck)
ecrire(os.path.join(racine, 'public/voix/cash-01-mix.wav'), mix * min(1, .97 / np.abs(mix).max()))
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print(f'{D:.2f} s | voix {r(v):.1f} dB | effets {r(fx):.1f} dB | musique {r(mus * .026 * (.45 + .55 * duck)):.1f} dB')
