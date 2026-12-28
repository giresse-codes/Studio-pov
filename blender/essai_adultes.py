"""Essai : prof et élèves adultes dans la classe existante. python3 blender/essai_adultes.py <large|prof> <panne|repare> <sortie.png> <largeur> <échantillons>"""
from plans import *
import humains as H
def PROF(pos=(-.62, 1.35, 0), rot=.10, expr='sourire', montre=True):
    h = H.Humain(pos, rot, sexe=1, age=32, taille=2.18, ethnie={'caucasian': .8, 'african': .2}, muscle=.46, poids=.42, visage={'chin/chin-width-incr': .3, 'cheek/cheek-bones-incr': .3, 'head/head-oval': .3}).expression(expr, force=.8)
    h.tourner('tete', x=.02, z=.10).regard(.06, 0)
    if montre: h.bras('G', (.54, -.17, 1.62), (.70, -.25, .65), (-.3, -.9, 0), ((.05, .08, .05), (.9, 1.2, .8), (1.1, 1.3, .9), (1.15, 1.3, .9)), (.35, .3, -.9))
    else: h.bras('G', (.36, -.05, 1.07), (0, -.1, -1), (-1, 0, 0))
    h.bras('D', (-.36, -.05, 1.07), (0, -.1, -1), (1, 0, 0))
    h.construire(dict(j=H.pantalon('#2b2e40', '#454a63'), p=H.pull('#cf5a2c', '#dd7040'), c=H.chaussures()), peau=('#a56c4b', '#86463c'), chaud='#a8472c', iris=('#3a2413', '#7a5228'), cheveux=dict(coul='#0b0604', melange='#2a160c', style='court', long=.075, n=20000, volume=1.5, poids=.075, racine=1.05, front=.60), barbe=dict(ombre=.16, coul='#1d120c')); h.lunettes(r=.034, ep=.0031); return h
def assis(h): 
    for c in 'LR': h.R['upperleg01.'+c] = H.euler(x=-1.42, y=.0); h.R['lowerleg01.'+c] = H.euler(x=1.42)
    return h
def LEO():
    h = assis(H.Humain((-.93, -1.70, -.46), math.pi-.10, sexe=1, age=20, taille=2.0, ethnie={'caucasian': .7, 'african': .3}, muscle=.45, poids=.4)); h.tourner('tete', z=-.35); h.bras('D', (-.22, -.50, 1.17), (.3, -.9, 0), (0, 0, -1), 'repos', (-.6, .2, -.5)); h.bras('G', (.22, -.50, 1.17), (-.3, -.9, 0), (0, 0, -1), 'repos', (.6, .2, -.5))
    return h.construire(dict(j=H.pantalon(), p=H.pull('#d99a22', '#e8b03a', bas=.05)), peau=('#c08a66', '#96564a'), cheveux=dict(coul='#160b07', style='boucles', long=.055), graine=3)
def INES():
    h = assis(H.Humain((.95, -1.70, -.40), math.pi+.10, sexe=0, age=20, taille=1.9, ethnie={'african': .7, 'caucasian': .3}, muscle=.42, poids=.42)); h.tourner('tete', z=.35); h.bras('D', (-.22, -.50, 1.11), (.3, -.9, 0), (0, 0, -1), 'repos', (-.6, .2, -.5)); h.bras('G', (.22, -.50, 1.11), (-.3, -.9, 0), (0, 0, -1), 'repos', (.6, .2, -.5))
    return h.construire(dict(j=H.pantalon(), p=H.pull('#cf6450', '#e07c66', bas=.05)), peau=('#7a4a32', '#6e342e'), cheveux=dict(coul='#080504', style='chignon', n=11000, haut=.9, chignon=.045), graine=4)
if __name__ == '__main__':
    a = sys.argv; plan, amb = a[1], a[2]; salle2(plan); objets_bureau(amb, (0, 0, 0), plan); PROF()
    if plan == 'large': table(-.98, -.98); table(1., -.98); [tour([(.0, .455), (.17, .455), (.18, .47), (.17, .49), (0, .49)], veine('tabouret', '#a98660', '#d8bb90', 'x', 1, .35)).__setattr__('location', (x, -1.72, 0)) for x in (-.93, .95)]; [boudin([(x+a, -1.72+b, 0), (x+a*.7, -1.72+b*.7, .46)], .016, uni('pied', '#39434d', .35, .8), n=8) for x in (-.93, .95) for a in (-.16, .16) for b in (-.14, .14)]; LEO(); INES()
    lumieres2(amb, plan); camera((.03, -6.9, 2.4), (.06, 1.2, 1.90), 45, net=(-.5, 1.1, 1.6), ouverture=2.6) if plan == 'large' else camera((.05, -2.6, 2.05), (-.46, 1.35, 1.86), 74, net=(-.62, 1.15, 2.0), ouverture=2.8)
    if plan == 'prof': lampe((.4, -1.2, 2.3), (-.62, 1.35, 1.95), 22, '#ffe6c8', .8)
    calcul(os.path.abspath(a[3]), amb, int(a[4]), int(a[5]))
