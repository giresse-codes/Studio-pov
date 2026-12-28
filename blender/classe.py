"""Salle de classe DevsTeach en haute qualité. Le décor est calculé UNE fois par cadrage ; le code au tableau est ajouté ensuite dans Remotion."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figurines import *
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
def texte(t, p, taille, mat, rot=(1.5708, 0, 0), centre=False, parent=None):
    c = bpy.data.curves.new('txt', 'FONT'); c.body = t; c.size = taille; c.extrude = .002
    if os.path.exists(MONO): c.font = bpy.data.fonts.load(MONO, check_existing=True)
    if centre: c.align_x = 'CENTER'
    o = bpy.data.objects.new('txt', c); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot; c.materials.append(mat); o.parent = parent; return o
def salle(tableau=True):
    vider()
    mur = matiere('mur', '#e9dcc3', .85, .25, 5); sol = bois('sol', '#8a5f3b', '#b98a5b', 1.2); b = bois('bureau', '#7a4b2b', '#a56c42', 1.4)
    ardoise = matiere('ardoise', '#1f3b34', .75, .15, 3); cadre = bois('cadre', '#6b4227', '#8f5d38', 2); bl = matiere('blanc', '#f4efe4', .6, .1)
    for i in range(17): boite((-3.2+i*.4, 0, -.03), (.388, 8, .06), sol, arrondi=.012)
    boite((0, 2.6, 3.2), (7, .12, 6.6), mur, arrondi=0); boite((3.3, 0, 3.2), (.12, 6, 6.6), mur, arrondi=0)
    boite((0, 2.52, .1), (7, .05, .2), bl)
    boite((.1, 2.5, 2.35), (3.5, .08, 2.5), cadre); boite((.1, 2.455, 2.35), (3.3, .03, 2.3), ardoise, arrondi=0); boite((.1, 2.38, 1.07), (3.3, .16, .05), cadre)
    for x, c in ((-.7, '#ffffff'), (-.5, '#f2c84b'), (.9, '#ff8f7a')): boite((x, 2.36, 1.11), (.15, .035, .035), matiere('craie', c, .9, .2), arrondi=.015)
    # fenêtre à gauche : lumière du soir
    boite((-2.75, 2.5, 2.5), (1.25, .08, 1.9), bl); boite((-2.75, 2.45, 2.5), (1.08, .03, 1.72), matiere('ciel', '#ffc27a', .5, 0, emission=2.2), arrondi=0)
    for s in ((1.08, .05, .05), (.05, .05, 1.72)): boite((-2.75, 2.42, 2.5), s, bl)
    # étagère, livres, plante
    for i, c in enumerate(('#c94f3d', '#2f6f73', '#e0a83a', '#3d4f7c', '#8a5a7a', '#5d8a4f')): boite((2.35+i*.13, 2.36, 1.62+.02*(i % 3)), (.1, .22, .42+.05*(i % 3)), matiere('livre', c, .6, .15))
    boite((2.68, 2.38, 1.37), (1, .28, .05), cadre)
    # bureau du prof
    boite((.75, 1.25, .82), (1.7, .7, .07), b)
    for x in (0, 1.5): boite((x, 1.25, .4), (.07, .6, .8), b)
    boite((.75, 1.0, .45), (1.45, .04, .62), b)
    return mur
def portable(p, rot=0, mot='ERREUR 500', coul='#d31d14'):
    e = bpy.data.objects.new('portable', None); bpy.context.collection.objects.link(e); g = matiere('alu', '#b9bdc2', .3, .03, metal=1)
    boite((0, 0, .02), (.66, .44, .03), g, e); boite((0, .24, .25), (.66, .025, .46), g, e, rot=(-.18, 0, 0))
    boite((0, .222, .252), (.6, .01, .4), matiere('ecran', coul, .4, 0, emission=.9), e, rot=(-.18, 0, 0), arrondi=0)
    texte(mot, (0, .21, .225), .085, matiere('mot', '#ffffff', .5, 0, emission=5), (1.39, 0, 0), True, e)
    e.location = p; e.rotation_euler = (0, 0, rot); return e
def prof(p, rot=0, **k):
    """Le prof de la chaîne : pull orange, cheveux bruns, lunettes noires. Toujours le même."""
    k = {'emotion': 'calme', 'corps': 1.45, **k}
    e, t = figurine(p, rot, 1.18, peau='#e9b98f', haut='#e07a5f', bas='#3d405b', cheveux='#4a2f22', coiffe='meche', **k)
    m = matiere('lunettes', '#1d1d20', .25, 0, vernis=1)
    for s in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.15, minor_radius=.016, major_segments=64, location=(s*.158, -.375, .05), rotation=(1.5708, 0, s*.12))
        o = bpy.context.object; o.data.materials.append(m); o.data.shade_smooth(); o.parent = t
        tube([(s*.3, -.34, .07), (s*.36, -.15, .07), (s*.37, .03, .05)], [.012]*3, m, t)
    tube([(-.02, -.395, .07), (.02, -.395, .07)], [.013]*2, m, t); return e, t
def eleve(x, haut, cheveux, coiffe, peau, y=-1.7, tr=0, **k):
    boite((x, y+.55, .62), (1.05, .55, .06), bois('table', '#b98a5b', '#d6ab78', 1.6)); boite((x, y+.55, .3), (.06, .45, .6), matiere('pied', '#4a5560', .4, 0, metal=1))
    return figurine((x, y, -.12), 3.14, .95, peau=peau, haut=haut, cheveux=cheveux, coiffe=coiffe, tete_rot=tr, **k)
def lumieres():
    lampe((-2.6, 1.9, 2.8), (0, .4, .8), 150, '#ffb066', .9); lampe((0, -3.2, 3.9), (.2, 1.4, 1.3), 190, '#fff1dc', 2.2); lampe((2.7, -1, 3), (.4, 1.6, 1.6), 55, '#a9c8ff', 1.2)
