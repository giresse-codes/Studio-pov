"""Série 1, partie 1, dernière scène : la clé dans la main, la mère dans la porte."""
import sys, os, math; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'outils'))
from figurines import *
vider()
mur = matiere('mur', '#3f5a63', .85, .35, 5); sol = bois('sol', '#4a2c1a', '#8a5a34', 1.2); porte = bois('porte', '#5b3520', '#7d4b2c', 1.5)
blanc = matiere('plinthe', '#c9bda6', .6, .2); carton = matiere('carton', '#a9793f', .9, .3, 18)
for i in range(13): boite((-2.4+i*.4, 0, -.03), (.385, 7, .06), sol, arrondi=.012)
# mur du fond avec ouverture de porte (x .25 à 1.35)
boite((-1.35, 2, 2.1), (3.2, .15, 4.2), mur, arrondi=0); boite((2.1, 2, 2.1), (1.5, .15, 4.2), mur, arrondi=0); boite((.8, 2, 3.25), (1.1, .15, 1.9), mur, arrondi=0)
boite((-2.35, 0, 1.6), (.12, 5, 3.2), mur, arrondi=0)
for x in (.22, 1.38): boite((x, 1.9, 1.15), (.12, .12, 2.36), blanc)
boite((.8, 1.9, 2.35), (1.28, .12, .13), blanc); boite((-1.1, 1.9, .1), (2.55, .05, .2), blanc)
boite((1.62, 1.55, 1.13), (.07, .95, 2.2), porte, rot=(0, 0, -.35)); boule((1.5, 1.14, 1.1), .05, matiere('laiton', '#c79a44', .25, .1, metal=1))
boite((.8, 3.6, 1.6), (4, .1, 3.4), matiere('couloir', '#e2a55c', .8, .2), arrondi=0)
# armoire ouverte
A = bois('armoire', '#3b2115', '#6b4026', 1.4); f = matiere('interieur', '#1c120d', .9, .1)
boite((-1.45, 1.6, 1.15), (1.25, .62, 2.3), A); boite((-1.45, 1.36, 1.2), (1.08, .2, 2.05), f, arrondi=0)
for i, c in enumerate(('#7c2f35', '#c9a24d', '#4d6f73', '#94674a', '#39424f')): boite((-1.86+i*.2, 1.22, 1.45), (.14, .16, .95), matiere('v', c, .9, .4, 10), arrondi=.05)
boite((-1.45, 1.22, 2.02), (1.06, .03, .03), matiere('tringle', '#999999', .3, 0, metal=1))
boite((-2.12, 1.0, 1.15), (.06, .62, 2.2), A, rot=(0, 0, -.25))
# carton
boite((-.98, .3, .19), (.62, .5, .38), carton, arrondi=.02); boite((-.98, .3, .372), (.56, .44, .03), f, arrondi=0)
for s in (-1, 1): boite((-.98+s*.38, .3, .37), (.2, .48, .02), carton, rot=(0, s*.55, 0), arrondi=.006)
for x, c in ((-1.1, '#7c2f35'), (-.86, '#4d6f73')): boule((x, .28, .41), .16, matiere('pull', c, .95, .6, 20), ech=(1, 1, .5))
# héros + clé
toi, tete = figurine((-.28, -.35, 0), .12, 1, regard=(.85, .1), tete_rot=.28, corps=1.25, main_d=(.36, -.42, .52), main_g=(-.34, -.32, .62))
bleu = matiere('cle', '#1f6fff', .22, .05, vernis=1, emission=.35); mt = matiere('acier', '#cfd4da', .22, .05, metal=1)
k = bpy.data.objects.new('cle', None); bpy.context.collection.objects.link(k); k.location = (.2, -.9, .74); k.rotation_euler = (.15, -.35, .1); k.scale = (.85,)*3
boule((0, 0, .06), .1, bleu, k, (1, .42, 1.15)); boite((0, 0, -.13), (.05, .025, .24), mt, k, .008)
for z in (-.12, -.17, -.22): boite((.032, 0, z), (.03, .022, .022), mt, k, .004)
bpy.ops.mesh.primitive_torus_add(major_radius=.06, minor_radius=.01, location=(0, 0, .2), rotation=(1.57, 0, 0)); _fin = bpy.context.object; _fin.data.materials.append(mt); _fin.parent = k
# mère à contre-jour
mere, tm = figurine((.8, 1.85, 0), -.08, 1.02, corps=1.55, peau='#7d4c33', haut='#7a1f2e', bas='#d8c7a8', cheveux='#6d6a68', coiffe='chignon', emotion='froid', regard=(-.35, -.25), robe=True, main_d=(.3, -.2, .4), main_g=(-.3, -.2, .4))
lampe((.8, 3.3, 2.3), (.4, 0, .5), 260, '#ffb15c', .5, 'SPOT', 75, reflet=False); lampe((.8, 2.9, 2.9), (.8, 3.5, 1), 60, '#ffb15c', 1)
lampe((-2.0, -2.6, 2.6), (-.2, -.3, .9), 75, '#7fb0ff', 1.3); lampe((1.9, -1.8, 1.9), (0, -.3, 1), 26, '#ffc48a', .8, reflet=False)
lampe((-1.9, 1.0, 2.4), (-.3, -.3, 1.3), 40, '#9cc4ff', .5)
lampe((.7, .4, 2.6), (.8, 1.8, 1.3), 14, '#ffcfa0', .6)
if '--brume' in sys.argv: brume((0, 1.2, 1.5), (5, 5.6, 3.4), .035)
camera((.12, -5.6, 1.4), (.12, 0, 1.12), 60, net=(-.2, -.75, 1), ouverture=1.1)
a = sys.argv; rendre(a[1], int(a[2]), int(a[3]), int(a[4]), exposition=.35)
