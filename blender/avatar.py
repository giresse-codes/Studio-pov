import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from classe import *
vider(); boite((0, 1.2, 1.7), (5, .06, 5), matiere('ardoise', '#1f4a40', .75, .15, 3), arrondi=0)
j = matiere('c2', '#ffd24d', .9, .3, 40, emission=.9)
texte('<', (-1.08, 1.14, 1.5), 1.05, j); texte('>', (.5, 1.14, 1.5), 1.05, j)
prof((0, 0, 0), 0, regard=(0, 0), corps=1.2)
lampe((-2, -2, 2.8), (0, 0, 1.6), 95, '#ffd9ae', .8); lampe((2, -1.2, 2.2), (0, 0, 1.6), 60, '#8fc4ff', .8); lampe((0, -1, 3.8), (0, 1.2, 1.8), 70, '#fff1dc', 1)
camera((0, -4.6, 1.75), (0, 0, 1.68), 88, net=(0, -.4, 1.7), ouverture=2.8)
a = sys.argv; rendre(a[1], int(a[2]), int(a[3]), int(a[4]), exposition=.2)
