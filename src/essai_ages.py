"""Planche d'échelle : chaque âge a sa vraie taille et ses vraies proportions."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'outils'))
from humains import *
import figurines as fg
fg.vider(); fg.boite((0, 0, -.05), (9, 9, .1), fg.matiere('sol', '#5b5048', .8, .1), arrondi=0); fg.boite((0, 1.8, 2), (9, .1, 6), fg.matiere('mur', '#2f4a55', .85, .1), arrondi=0)
def pers(x, age, taille, sexe, peau, chev, tenue, eth, expr='neutre', poids=.42, rot=0., visage={}, iris=('#2c160b', '#6b3d1c'), barbe=None):
    k = taille/1.75; h = Humain((x, 0, 0), rot, sexe=sexe, age=age, taille=taille, ethnie=eth, muscle=.45, poids=poids, visage=visage).expression(expr); w = h.jh[IO['upperarm01.L']]; b = np.linalg.norm(h.jh[IO['wrist.L']]-w)
    for c, g in (('D', -1), ('G', 1)): h.bras(c, (g*(w[0]+.09*k), -.04*k, w[2]-b*.97), (0, -.08, -1), (-g, 0, 0), 'repos', (g*.3, .6, -.3))
    return h.construire(tenue, peau=peau, cheveux=chev, iris=iris, barbe=barbe)
AF, EU = {'african': .72, 'caucasian': .28}, {'caucasian': .85, 'african': .15}
pers(-1.25, 81, 1.70, 1, ('#b98364', '#8f5348'), dict(coul='#b9b4ab', melange='#7d7871', style='ras', long=.02, n=9000, front=.80, tempe=.5), dict(j=pantalon('#4a4238', '#5d5346', 'toile'), p=pull('#2f5a5e', '#3b6c6f'), c=chaussures('#4a2f20', '#1f1613')), EU, 'sourire', .5)
pers(-.60, 27, 1.82, 1, ('#74482f', '#6b2f2a'), dict(coul='#060403', style='ras', long=.007, n=26000), dict(j=pantalon('#33363c', '#43474f', 'toile'), p=pull('#7d8084', '#8d9094'), c=chaussures()), AF, 'triste', barbe=dict(ombre=.2, long=.004, coul='#060403'))
pers(.02, 57, 1.67, 0, ('#6a402c', '#6a3230'), dict(sourcils='#2c2725', coul='#8a8580', melange='#3a3634', style='chignon', n=9000, haut=.95, chignon=.036), dict(j=jupe('#4a0f1d', '#64182a', .24), p=pull('#5a1424', '#6f1c30'), c=chaussures('#3a2620', '#1f1613', .06)), AF, 'froid', .58)
pers(.62, 20, 1.70, 0, ('#8a5638', '#7e3f36'), dict(coul='#080504', style='tresse', n=9000, haut=.2), dict(j=pantalon(), p=pull('#1f4a38', '#2a5c47'), c=chaussures()), AF, 'neutre')
pers(1.18, 6, 1.14, 0, ('#a86f4c', '#96504a'), dict(coul='#100806', style='chignon', n=8000, haut=.9, chignon=.03), dict(j=pantalon(), p=pull('#c4607a', '#d47a90'), c=chaussures()), {'african': .4, 'caucasian': .6}, 'sourire', .5)
fg.lampe((-2.4, -3.2, 3), (0, 0, 1.1), 190, '#ffe2c4', 1.4); fg.lampe((2.8, -2, 2.4), (0, 0, 1.1), 70, '#9fc0ff', 1.2); fg.lampe((0, 1.3, 3.2), (0, 0, 1.3), 80, '#ffd0a0', 1)
fg.camera((0, -7, 1.25), (0, 0, .93), 78, ouverture=8); a = sys.argv; fg.rendre(a[1], int(a[2]), int(a[3]), int(a[4]), fond='#30343c', exposition=.25)
