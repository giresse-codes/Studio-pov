"""Image de référence : la panne arrive en classe."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from classe import *
salle(); cr = matiere('c1', '#f6f3ea', .9, .3, 40, emission=.55); j = matiere('c2', '#ffd24d', .9, .3, 40, emission=.8); r = matiere('c3', '#ff7f6b', .9, .3, 40, emission=.8)
texte('ERREUR 500', (-1.35, 2.43, 3.02), .42, r); texte('page', (-1.35, 2.43, 2.62), .2, cr); texte('serveur', (-.42, 2.43, 2.62), .2, j); texte('base', (1.0, 2.43, 2.62), .2, cr)
for x in (-.7, .62): texte('>', (x, 2.43, 2.62), .2, cr)
boite((.0, 2.435, 2.53), (.84, .008, .018), j, arrondi=0)
portable((.95, 1.15, .86), -.12)
prof((-.72, 1.25, 0), .28, regard=(.5, -.1), main_d=(.5, -.3, .95), main_g=(-.42, -.12, .5), tete_rot=.15)
eleve(-.95, '#f2b134', '#3d2b1f', 'boucles', '#e8b48c', tr=-.35, corps=1.05)
eleve(.95, '#e9806e', '#2b1d16', 'chignon', '#8a5638', tr=.3, corps=1.05)
lumieres(); lampe((.95, .75, 1.3), (.3, -1, 1), 9, '#ff5a45', .4)
camera((0, -6.4, 2.25), (.05, 1, 1.62), 48, net=(-.5, 1.3, 1.6), ouverture=2.4)
a = sys.argv; rendre(a[1], int(a[2]), int(a[3]), int(a[4]), fond='#30343c', exposition=.1)
