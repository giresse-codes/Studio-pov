"""Photo de profil : le visage du héros, partagé entre deux portes (deux choix)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'outils'))
from figurines import *
vider()
for x, c in ((-.95, '#c8372d'), (.95, '#1f6fff')):
    boite((x, 1.6, 1.3), (1.75, .1, 4), matiere('p', c, .6, .15, 5), arrondi=.04)
    for z in (.75, 1.95): boite((x, 1.53, z), (1.2, .04, .95), matiere('p2', c, .5, .15, 5), arrondi=.03)
boule((-.2, 1.45, 1.35), .07, matiere('l', '#e0b250', .2, 0, metal=1)); boule((.2, 1.45, 1.35), .07, matiere('l', '#e0b250', .2, 0, metal=1))
figurine((0, 0, 0), 0, 1, regard=(0, .1), corps=1.0)
lampe((-2, -1.4, 1.9), (0, 0, 1.2), 85, '#ff9a5a', .7); lampe((2, -1.4, 1.9), (0, 0, 1.2), 95, '#5f9dff', .7)
lampe((0, -3, 2.4), (0, 0, 1.2), 40, '#fff0dc', 1); lampe((0, -.3, 3.3), (0, 1.4, 1), 70, '#fff0dc', 1)
camera((0, -4.2, 1.28), (0, 0, 1.24), 118, net=(0, -.3, 1.2), ouverture=2.2)
a = sys.argv; rendre(a[1], int(a[2]), int(a[3]), int(a[4]), exposition=.3)
