"""L'équipe de la classe : le prof (32 ans), Léo et Inès (20 ans). Adultes, chacun son visage, sa tenue, sa posture.
Repères : la classe est 1,2 fois plus grande que la réalité (prof 2,18 ; Léo 2,0 ; Inès 1,9)."""
import humains as H, math, numpy as np
from mathutils import Vector
VISAGES = {
 'prof': {'chin/chin-width-incr': .35, 'chin/chin-prominent-incr': .25, 'chin/chin-bones-incr': .35, 'cheek/cheek-bones-incr': .35, 'cheek/cheek-volume-decr': .15, 'head/head-oval': .25, 'nose/nose-scale-horiz-decr': .25, 'nose/nose-hump-incr': .15, 'mouth/mouth-scale-horiz-incr': .15, 'eyes/eye-height2-incr': .35,
          'eyes/eye-bag-decr': .5, 'forehead/forehead-scale-vert-decr': .2, 'neck/neck-scale-vert-incr': .25, 'neck/neck-scale-horiz-decr': .15, 'torso/torso-scale-horiz-decr': .6},
 'leo': {'head/head-rectangular': .25, 'chin/chin-triangle': .3, 'cheek/cheek-volume-decr': .3, 'nose/nose-point-up': .3, 'nose/nose-scale-vert-decr': .2, 'mouth/mouth-lowerlip-volume-incr': .3, 'eyes/eye-height2-incr': .3, 'neck/neck-scale-vert-incr': .25, 'neck/neck-scale-horiz-decr': .25, 'torso/torso-scale-horiz-decr': .45},
 'ines': {'head/head-oval': .5, 'cheek/cheek-bones-incr': .45, 'chin/chin-width-decr': .3, 'nose/nose-scale-horiz-decr': .35, 'mouth/mouth-upperlip-volume-incr': .25, 'mouth/mouth-lowerlip-volume-incr': .2, 'eyes/eye-corner2-up': .35, 'eyes/eye-height2-incr': .25, 'neck/neck-scale-vert-incr': .35, 'neck/neck-scale-horiz-decr': .3, 'torso/torso-scale-horiz-decr': .55}}
SOURIRE = {'mouth-corner-puller': .62, 'mouth-part-later': .10, **H._2('eye-%s-opened-up', .34), **H._2('eyebrows-%s-up', .18), **H._2('eyebrows-%s-extern-up', .2)}
CHOC = {**H._2('eyebrows-%s-up', .9), **H._2('eyebrows-%s-inner-up', .45), **H._2('eye-%s-opened-up', .85), 'mouth-open': .42, 'mouth-part-later': .2}
GENE = {**H._2('eyebrows-%s-inner-up', .8), **H._2('eyebrows-%s-up', .3), **H._2('eye-%s-opened-up', .15), 'mouth-retraction': .7, 'mouth-part-later': .3}
H.EXPR.update(sourire=SOURIRE, choc=CHOC, gene=GENE)
REPOS = ((.22, .32, .2), (.30, .42, .26), (.36, .5, .3), (.42, .55, .34)); INDEX = ((.04, .10, .06), (1.05, 1.25, .8), (1.2, 1.35, .9), (1.25, 1.35, .9)); OUVERTE = ((.02, .10, .06), (.08, .16, .08), (.14, .2, .1), (.12, .26, .14))
# gestes du prof : main gauche (à droite de l'image) puis main droite. cible du poignet, doigts, paume, forme de la main, coude
GESTES = {
 'repos_G': ((.37, -.06, 1.06), (.05, -.18, -1), (-1, .1, 0), REPOS, (.5, .6, -.3)), 'repos_D': ((-.37, -.06, 1.06), (-.05, -.18, -1), (1, .1, 0), REPOS, (-.5, .6, -.3)),
 'montre_G': ((.57, -.16, 1.58), (.75, -.10, .62), (-.25, -.95, 0), INDEX, (.40, .25, -.9)), 'montre_tableau': ((.55, .06, 1.70), (.72, .35, .62), (-.35, -.8, 0), INDEX, (.45, .1, -.9)),
 'choc_G': ((.36, -.27, 1.60), (.10, -.02, 1), (-.1, -1, .1), OUVERTE, (.6, .2, -.8)), 'choc_D': ((-.36, -.27, 1.56), (-.10, -.02, 1), (.1, -1, .1), OUVERTE, (-.6, .2, -.8)),
 'hausse_G': ((.52, -.32, 1.36), (.72, -.60, .22), (.1, -.2, 1), OUVERTE, (.4, .5, -.8)), 'hausse_D': ((-.52, -.32, 1.36), (-.72, -.60, .22), (-.1, -.2, 1), OUVERTE, (-.4, .5, -.8)),
 'craie_D': ((-.30, -.36, 1.30), (.25, -.75, .55), (.75, .2, -.3), REPOS, (-.5, .4, -.8))}
GESTES.update({'stop_G': ((.27, -.46, 1.58), (.06, -.12, 1), (0, -1, .1), OUVERTE, (.55, .1, -.8)), 'pose_G': ((.28, -.44, 1.28), (.12, -1, .02), (0, .1, -1), OUVERTE, (.6, .3, -.6)), 'pose_D': ((-.34, -.44, 1.28), (-.12, -1, .02), (0, .1, -1), OUVERTE, (-.6, .3, -.6)),
 'droite_G': ((.30, -.42, 1.60), (.82, -.30, .38), (-.1, -.7, -.5), INDEX, (.40, .30, -.9)), 'invite_G': ((.31, -.44, 1.36), (.40, -.85, .30), (-.2, -.1, 1), OUVERTE, (.5, .4, -.8)),
 'table_D': ((-.20, -.50, 1.16), (.45, -.85, -.12), (.1, 0, -1), REPOS, (-.7, .2, -.5)), 'table_G': ((.24, -.47, 1.16), (-.55, -.75, -.12), (-.1, 0, -1), REPOS, (.7, .2, -.5)),
 'leve_D': ((-.36, -.16, 1.93), (-.03, -.08, 1), (.1, -1, 0), OUVERTE, (-.9, -.1, -.3)), 'leve_mi': ((-.42, -.36, 1.50), (-.05, -.30, 1), (.1, -1, .2), OUVERTE, (-.8, .1, -.6))})
GESTES.update({'pose_ines_D': ((-.16, -.50, 1.11), (.5, -.8, -.1), (0, 0, -1), REPOS, (-.6, .2, -.5)), 'demande_D': ((-.21, -.48, 1.36), (-.22, -.80, .55), (.25, -.35, .9), OUVERTE, (-.6, .3, -.7))})
def geste(h, cote, nom):
    c, d, p, m, k = GESTES[nom] if isinstance(nom, str) else nom; h.bras(cote, c, d, p, m, k); return h
def habits_prof(): return dict(j=H.pantalon('#2a2f45', '#434b69'), l=H.col_chemise('#dfe7ef', .026), p=H.pull('#c2410c', '#d9571a', bas=.045, col=-.062), c=H.chaussures('#e2dbcd'))
def PROF(pos=(-.62, 1.35, 0), rot=.10, expr='sourire', force=.9, gauche='montre_G', droite='craie_D', clignement=0, regard=(.06, 0), tete=(.02, -.03, .10), buste=(0, 0, 0), craie=True, tenue=True, sim=True):
    h = H.Humain(pos, rot, sexe=1, age=32, taille=2.18, ethnie={'caucasian': .85, 'african': .15}, muscle=.48, poids=.40, visage=VISAGES['prof'], stylise=.45).expression(expr, force=force, clignement=clignement)
    h.appui('D'); h.tourner('tete', *tete).regard(*regard); geste(h, 'G', gauche); geste(h, 'D', droite)
    if any(buste): h.R['spine01'] = H.euler(*buste)
    if craie and droite == 'craie_D': h.craie = h.saisir('D', .012)
    h.construire(habits_prof() if tenue else {}, peau=('#c98f6c', '#a65a50'), chaud='#b5533a', iris=('#3a2413', '#8a5c2e'), cheveux=dict(coul='#120a06', melange='#2c180d', sourcils='#140b07', style='coupe', long=.058, n=36000, cote=.014, poids=.13, racine=.72, front=.60), barbe=dict(ombre=.30, coul='#2a1a12', long=.0028, n=5200), sim=sim)
    if craie and droite == 'craie_D' and tenue: poser_craie(h)
    h.lunettes(r=.0295, ep=.0031); return h
def poser_craie(h):
    import bpy; m, d = h.craie; bpy.ops.mesh.primitive_cylinder_add(radius=.0072, depth=.085, vertices=28, location=m+d*.018); o = bpy.context.object; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.data.shade_smooth(); b = o.modifiers.new('b', 'BEVEL'); b.width = .002; b.segments = 3; o.data.materials.append(H.mat_simple('craie', '#fbfaf4', .95, 0, .3, 90)); h.objets_tenus = [o]
def assis(h, ecart=.0):
    for c, g in (('L', 1), ('R', -1)): h.R['upperleg01.'+c] = H.euler(x=-1.42, z=g*(.10+ecart)); h.R['lowerleg01.'+c] = H.euler(x=1.42+(.22 if g > 0 else -.12)); h.R['foot.'+c] = H.euler(x=-.12 if g > 0 else .1)
    return h
def LEO(pos=(-.93, -1.70, -.46), rot=math.pi-.10, tete=(0, 0, -.35), regard=(0, 0), expr='neutre', sim=True, tenue=True, dos=.10, clignement=0, droite='table_D', gauche='table_G'):
    h = assis(H.Humain(pos, rot, sexe=1, age=20, taille=2.0, ethnie={'caucasian': .7, 'african': .3}, muscle=.45, poids=.36, visage=VISAGES['leo'], stylise=.45), .12).expression(expr, clignement=clignement); h.tourner('buste', x=dos).tourner('tete', *tete).regard(*regard)
    geste(h, 'D', droite); geste(h, 'G', gauche)
    return h.construire(dict(j=H.pantalon('#2c4468', '#557199'), p=H.pull('#d08a12', '#e3a62a', bas=.03, col=-.050, mat=H.mat_tissu('sweat', '#d08a12', '#e3a62a', 'toile', .9)), h=H.capuche('#c98410', '#dd9c20'), c=H.chaussures('#3a4a5c')) if tenue else {}, peau=('#c99a78', '#a05c50'), chaud='#c0644a', iris=('#2f3b1e', '#6f7a3c'), cheveux=dict(coul='#24120a', melange='#4d2c19', style='boucles', long=.058, n=32000, boucles=1300), graine=3, sim=sim)
def INES(pos=(.95, -1.70, -.40), rot=math.pi+.10, tete=(0, 0, .35), regard=(0, 0), expr='neutre', sim=True, tenue=True, dos=.05, clignement=0, droite=None):
    h = assis(H.Humain(pos, rot, sexe=0, age=20, taille=1.9, ethnie={'african': .7, 'caucasian': .3}, muscle=.40, poids=.38, visage=VISAGES['ines'], stylise=.45), .0).expression(expr, clignement=clignement); h.tourner('buste', x=dos).tourner('tete', *tete).regard(*regard)
    h.bras('D', (-.16, -.50, 1.11), (.5, -.8, -.1), (0, 0, -1), REPOS, (-.6, .2, -.5)); h.bras('G', (.24, -.46, 1.11), (-.6, -.7, -.1), (0, 0, -1), REPOS, (.6, .2, -.5))
    if droite: geste(h, 'D', droite)
    return h.construire(dict(j=H.pantalon('#1f2430', '#39414f'), p=H.pull('#c94a3a', '#de6a55', bas=.05, typ='cotes', col=-.012), b=H.bijoux(), c=H.chaussures('#efe8da')) if tenue else {}, peau=('#8a5638', '#7a3b34'), chaud='#9c4a30', iris=('#1f0f07', '#5a3218'), cheveux=dict(coul='#080504', melange='#1c100b', style='chignon', n=14000, haut=.9, chignon=.043), graine=4, sim=sim)
