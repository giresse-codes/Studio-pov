"""Série 1, partie 1 : tous les plans après l'ouverture. Usage :
  s1_1_plans.py rendre <plan> <dossier> <l> <h> <éch>   (toutes les poses manquantes)
  s1_1_plans.py voir   <plan> <pose> <sortie> <l> <h> <éch>
Chaque plan rend une image complète, puis seulement la zone qui bouge."""
import s1_1
from s1_1 import *
from s1_lieux import *
from s1_1_temps import poses, PLANS

def seq(*t): return sorted({0, *[i for a, b, k in t for i in range(a, b, k)]})
def face(p, haut=.75, bas=.65, incl=.1, mont=.0, s=.3, x=0, z=0, b='neutre', fr=0): p.paupieres(haut, bas, incl); p.sourcils(mont, s, fr); p.regard(x, z); p.bouche(b)
def yeux(p): return [*p.yeux, *p.mob['paup'], *p.mob['sour']]
def cligner(i, d, h, b):   # 3 poses : mi-clos, fermé, mi-clos
    return {d: (h*.4, b*.85), d+1: (-.38, .42), d+2: (h*.35, b*.85)}.get(i, (h, b))

def dort():
    chambre_maman(); p = Perso((-.62, .32, .86), 0, jambes=False, **MAMAN); p.r.rotation_euler = (-math.pi/2, 0, math.pi/2); p.r.location = (.82, .32, .8); p.t.rotation_euler = (.1, 0, -1.02)
    oter([o for o in bpy.data.objects if o.name.startswith('folle') or (o.parent == p.r and o != p.t)])
    face(p, -.42, .42, .1, -.012, .25, b='neutre')
    lampe((-1.32, .55, 1.32), (-.5, .2, .9), 26, '#ffa550', .14, 'POINT', reflet=False); lampe((-1.9, -1.6, 2.2), (-.5, .2, .8), 38, '#ffb468', .7); lampe((1.6, -2.2, 2.4), (0, .3, .8), 70, '#7f9fff', 1.2)
    camera((-.5, -3.7, 1.75), (-.6, .3, 1.02), 63, net=(-.55, -.0, .95), ouverture=2.4); cv = bpy.data.objects['couverture']
    def pose(i): cv.scale = (1, 1, 1+.012*math.sin(i*.42))
    return .55, pose, seq((0, 16, 4)), lambda: [cv, bpy.data.objects['revers']]

def horloge_():
    chambre(couloir=False, tapis=False); s, m = horloge((-.29, 1.8, 2.58), .93)
    oter([e for o in bpy.data.objects if o.name.startswith('cadre') and o.type == 'EMPTY' for e in o.children_recursive])
    fenetre_pluie(5200, cible=(-.5, 2, 2.6), k=.42); lampe((.9, .2, 1.7), (-.4, 1.9, 2.6), 26, '#ff9c4a', .3); lampe((-1.6, -.6, 3.2), (-.4, 1.9, 2.6), 34, '#8fb0ff', .6)
    camera((-.3, -.95, 2.36), (-.3, 1.9, 2.5), 50, ouverture=2.8)
    def pose(i): k = i//6; s.rotation_euler = (0, math.radians(200+6*k+(3 if i % 6 == 0 and i else 0)), 0)
    return .75, pose, sorted({0, *range(6, 23, 6), *range(7, 23, 6)}), lambda: [s]

def cellule_():
    cellule(); p = malik((.12, .82, 0), -.12, assis=.42); p.t.rotation_euler = (.2, .04, -.5); face(p, .55, .62, .12, .005, .55, -.35, .12)
    p.bras(d=((.13, -.46, .6), (-.7, -.6, -.15), (-.2, .2, -1), 'repos'), g=((-.13, -.46, .6), (.7, -.6, -.2), (.2, .2, -1), 'repos'), coude=((.5, .3, .1), (-.5, .3, .1))); barreaux(-.95, -1.52, 1.4)
    lampe((.62, 1.3, 2.75), (-.1, .3, .7), 330, '#8fb4ff', .12, 'SPOT', 62, reflet=False); lampe((-1.2, -2.3, 2.6), (0, .7, 1.1), 62, '#7f9fe0', 1.); lampe((1.35, -.8, 1.3), (.1, .7, 1.1), 34, '#ff9c4a', .4); lampe((-.9, .7, 2.6), (-.6, 1.5, 1.8), 11, '#ffc078', .25, reflet=False)
    poussiere((.2, .5, 1.7), (1, .8, 1.4), 24, .0018, coul='#cfe0ff'); camera((.05, -4.6, 1.42), (-.03, .5, 1.22), 57, net=(.1, .45, 1.3), ouverture=2.2)
    def pose(i):
        h, b = interp({0: (.55, .62), 20: (.55, .62), 25: (.42, .6), 48: (.42, .6)}, i); h, b = cligner(i, 12, h, b); h, b = cligner(i, 36, h, b); x, z = interp({0: (-.35, .12), 19: (-.35, .12), 23: (-.05, -.32), 48: (-.05, -.32)}, i); face(p, h, b, .12, .005, .55, x, z)
    return .75, pose, seq((12, 16, 1), (19, 26, 2), (36, 40, 1)), lambda: yeux(p)

def toi_debout(rot=0, pos=(-.15, -.45, 0), **k): return Perso(pos, rot, **{**TOI, **k})
def lumiere_chambre(f=1.): fenetre_pluie(2500, cible=(-.55, 2, 2.7), k=.42); lampe((1.0, 3.55, 2.95), (.35, -.4, .0), 1300, '#ff9d45', .1, 'SPOT', 80, reflet=False); lampe((.8, 2.75, 3.1), (.8, 3.7, 1.2), 85, '#ffa850', .8); lampe((-2.0, -3.2, 2.4), (-.1, -.6, 1.2), 200*f, '#86adff', 1.); lampe((1.8, -1.9, 1.6), (0, -.6, 1.2), 60*f, '#ffab66', .6)

def cherche():
    chambre(); lumiere_chambre(); carton((-1.02, .75, 0), .1); p = toi_debout(-.25, (-.12, .1, 0)); p.bras(d=((.3, -.36, .72), (-.6, -.5, .6), (-.5, .7, .2), 'pince'), g=((-.1, -.42, .7), (.55, -.45, .65), (.5, .7, .2), 'pince'))
    o = cadre(tuple(p.r.matrix_world@Vector((.1, -.5, .92))), .34, .3, 0, '#c98f4a', ((-.045, 1.), (.045, .85))); o.rotation_euler = (-.22, .05, -.2); bpy.context.view_layer.update()
    lampe((.0, -.75, .75), (-.1, -.1, 1.3), 5, '#ffc078', .3, reflet=False); camera((.12, -4.5, 1.36), (.06, 0, 1.08), 58, net=(-.1, -.35, 1.2), ouverture=2.2); T = [p.t]
    def pose(i):
        p.t.rotation_euler = interp({0: (.2, .03, .1), 22: (.24, .05, .12), 28: (.02, -.05, -.45), 40: (.02, -.05, -.45)}, i); x, z = interp({0: (.08, -.42), 23: (.08, -.42), 26: (-.4, -.1), 40: (-.42, -.25)}, i); h, b = cligner(i, 9, .62, .64); face(p, h, b, .12, .01, .5, x, z, 'neutre')
    return .6, pose, seq((9, 13, 1), (22, 31, 2), (34, 35, 1)), lambda: [p.t]

def ouvre():
    chambre(couloir=True, tapis=True); lumiere_chambre(.9); o = carton((.02, -1.0, 0), .04, (1.0, .66, .52)); p = toi_debout(.0, (.02, -.3, -.28)); vo = [e for e in o.children if abs(e.location.z-.52) < .13 and e.dimensions.z < .3 and e.type == 'MESH' and e.data.name != 'pli'][:4]
    p.bras(d=((.36, -.42, .86), (.1, -.85, -.35), (-.4, .2, -1), 'ouverte'), g=((-.36, -.42, .86), (-.1, -.85, -.35), (.4, .2, -1), 'ouverte'))
    lampe((.0, -1.05, .62), (0, -.4, 1.2), 7, '#ffb868', .35, reflet=False); camera((.06, -4.3, 1.62), (.03, -.6, .82), 58, net=(0, -.75, 1.05), ouverture=2.2)
    def pose(i):
        p.t.rotation_euler = interp({0: (.12, .02, .1), 8: (.32, .02, .02), 20: (.36, -.05, -.06), 33: (.36, .05, .05)}, i); x, z = interp({0: (0, -.35), 14: (-.18, -.42), 22: (.18, -.42), 33: (0, -.45)}, i); h, b = cligner(i, 10, .8, .68); face(p, h, b, .1, .015, .4, x, z)
    return .6, pose, seq((3, 9, 2), (10, 23, 2), (26, 34, 4)), lambda: [p.t]

def revele():
    """Tes mains écartent les pulls (la voix dit « sous les pulls »), la clé apparaît sur « une clé »."""
    ex = 0.
    n = poses('revele'); s = {}
    def scene(m, g):
        vider(); return revelation(g, m)
    def pose(i):
        m = interp({0: (-2.7,), 5: (-2.7,), 13: (.2,), 17: (1.,), 60: (1.,)}, i)[0]; g = interp({0: (1.,), 60: (1.,)}, i)[0]; return scene(m, g)
    return None, pose, [0, 6, 8, 10, 11, 12, 13, 15, 17], None

def connais():
    ex = main_cle(); p, k = main_cle.p, main_cle.k; c = bpy.context.scene.camera; c.location = (.26, -3.5, 1.06); c.rotation_euler = (Vector((.04, -.7, 1.13))-c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = 78; c.data.dof.focus_distance = 2.45; c.data.dof.aperture_fstop = 1.6; p.t.rotation_euler = (.12, .05, .24)
    def pose(i):
        k.rotation_euler = (.03*math.sin(i*.5), .16*math.cos(i*.55)*math.exp(-i*.05), .1+.3*math.sin(i*.3)); h, b = interp({0: (.7, .7), 12: (.7, .7), 15: (.95, .8), 26: (.95, .8)}, i); h, b = cligner(i, 9, h, b); face(p, h, b, .12, .02 if i > 12 else .0, .6, .16, -.3, 'neutre' if i < 13 else 'parle')
    return ex, pose, seq((0, 10, 2), (9, 16, 1), (17, 26, 3)), lambda: [k, *yeux(p), *[e for l in p.tetes.values() for e in l]]

def phares():
    rue(); v = voiture((.25, 3.4, 0), 0); pl = pluie_3d(260, r=.0019, lum=.32); lampe((-1, -3, 4.5), (0, 3, .5), 700, '#6f93e6', 2.); L = []
    for s in (-1, 1): l = lampe((0, 0, 0), (0, -5, -.4), 420, '#ffe2ad', .06, 'SPOT', 50, reflet=False); l.parent = v; l.location = (s*.4, -1.25, .5); l.rotation_euler = (Vector((s*.1, -4, -.45))).to_track_quat('-Z', 'Y').to_euler(); L.append(l)
    es = [balayage('essuie', [(x, -.52, .82), (x+.3, -.36, 1.05)], .012, argile('es', '#08090b', .5, 0, 0), v, 8) for x in (-.36, .02)]
    camera((-.3, -3.3, .95), (.1, 2.2, .92), 46, net=(.2, 1.4, .6), ouverture=2.6)
    def pose(i): v.location.y = 5.2-i*.115; v.location.x = .3-.002*i; v.rotation_euler = (0, .006*math.sin(i*2.1), .012*math.sin(i*.5)); pl.location = (.03*(i % 5), 0, -.37*(i*3 % 7)/7)
    return .75, pose, seq((0, 31, 2)), None

def fuite():
    rue(); v = voiture((.3, 1.6, 0), math.pi); v.rotation_euler = (0, 0, math.pi); pl = pluie_3d(260, graine=5, r=.0019, lum=.32); lampe((-1, -3, 4.5), (0, 3, .5), 700, '#6f93e6', 2.); parapluie((-.62, .35, .5), (-1.15, .35, .3)).scale = (.8,)*3; lampe((-1.4, -1., 1.6), (-.45, .7, .4), 50, '#9fbcff', .5)
    r = lampe((0, 0, 0), (0, -5, -.5), 60, '#ff2a14', .25, 'SPOT', 110); r.parent = v; r.location = (0, 1.3, .55); r.rotation_euler = Vector((0, 3, -1.2)).to_track_quat('-Z', 'Y').to_euler()
    camera((-.15, -3.6, 1.05), (0, 2.2, .78), 46, net=(-.4, -.4, .5), ouverture=2.6)
    def pose(i): v.location.y = 1.9+i*.13+i*i*.0022; pl.location = (.03*(i % 5), 0, -.37*(i*3 % 7)/7)
    return .75, pose, seq((0, 36, 2)), None

def commi():
    commissariat(); p = malik((0, -.38, .06), 0, jeune=True); p.bras(d=((.24, -.62, .77), (-.3, -.9, .1), (0, 0, -1), 'posee'), g=((-.24, -.62, .77), (.3, -.9, .1), (0, 0, -1), 'posee'), coude=((.6, .2, -.1), (-.6, .2, -.1)))
    lampe((.46, -1.05, 1.08), (.1, -.5, 1.1), 11, '#ffb35c', .12, 'POINT', reflet=False); lampe((1.5, -2.4, 2.2), (0, -.4, 1.2), 62, '#ffb068', .7); lampe((-1.9, -2.2, 2.6), (0, -.4, 1.2), 95, '#7ea2f0', 1.); lampe((-.8, 1.2, 2.9), (0, -.4, 1.4), 46, '#8fb4ff', .4, reflet=False); g = lampe((-2.4, .8, 2.4), (.4, 1.6, 1.9), 0, '#2f62ff', .3, reflet=False); return p, g
def police():
    p, g = commi(); camera((.1, -4.9, 1.45), (.02, -.3, 1.12), 58, net=(0, -.75, 1.3), ouverture=2.2)
    def pose(i):
        g.data.energy = 60*max(0, math.sin(i*.52))**3; x, z = interp({0: (-.3, -.1), 14: (-.3, -.1), 17: (.0, -.38), 34: (0, -.38), 37: (0, .02), 49: (0, .02)}, i); p.t.rotation_euler = interp({0: (.04, .02, -.2), 14: (.04, .02, -.2), 18: (.2, .0, .0), 34: (.2, 0, 0), 38: (.02, 0, 0), 49: (.02, 0, 0)}, i); h, b = cligner(i, 26, .72, .66); face(p, h, b, .12, .012, .65, x, z)
    return .7, pose, seq((13, 19, 2), (26, 30, 1), (33, 40, 2), (0, 13, 4), (20, 26, 3), (41, 49, 4)), None
def moi():
    p, g = commi(); p.t.rotation_euler = (.03, .02, .02); camera((.05, -3.3, 1.42), (.0, -.6, 1.3), 90, net=(0, -.75, 1.38), ouverture=2.4)
    def pose(i): b = 'parle' if i in (7, 8, 11, 12, 15, 16) else 'neutre'; h, k = cligner(i, 19, .74, .68); face(p, h, k, .15, .012, .8, 0, 0, b)
    return .7, pose, seq((7, 18, 1), (19, 23, 1)), lambda: [*yeux(p), *[e for l in p.tetes.values() for e in l[:0]], *p.tetes.get('parle', [])[1:]] if False else [p.t]

def fleuve():
    onde = eau(); k = cle((0, 0, 0), (0, 0, 0), 1.25, lueur=.4); lampe((-1.4, -1.5, 3.2), (0, .1, .6), 95, '#8fb0ff', .5); lampe((1.5, -.8, 1.4), (0, .1, .6), 34, '#ffa04a', .4); lampe((-2, 5, 3.4), (0, .4, 0), 190, '#9fbcff', .7); bl = lampe((0, .1, .3), (0, .15, 0), 3, '#2f7dff', .1, 'POINT', reflet=False)
    camera((0, -2.7, 1.25), (0, .5, .62), 46, net=(0, .15, .5), ouverture=2.6); ec = [boule((.02, .15, -1), .016, matiere('goutte', '#a9c6ff', .1, 0, emission=.8)) for _ in range(14)]
    def pose(i):
        t = i/12; a = min(i, 30); z = 2.0-.0021*a*a+(.0 if i < 30 else -.3*(i-29)); k.location = (.02, .15, z); k.rotation_euler = (a*.13, a*.21, a*.17); bl.location = (.02, .0, max(.15, z-.25)); bl.data.energy = 3 if i < 31 else 0
        u = (i-28)/12; onde(max(0, u))
        for j, e in enumerate(ec): e.location = (.02+u*.9*math.cos(j*2.4)*(.4+.05*j), .15+u*.9*math.sin(j*2.4)*(.4+.05*j), max(-1, u*(2.2+.12*j)-4.9*u*u)) if u > 0 else (0, 0, -1)
    return .7, pose, seq((0, 37, 2), (28, 34, 1)), None

def doute():
    ex = main_cle(); p, k = main_cle.p, main_cle.k; p.t.rotation_euler = (.14, -.12, .2); c = bpy.context.scene.camera; c.location = (-.3, -3.5, 1.42); c.rotation_euler = (Vector((.06, -.6, 1.22))-c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = 72; c.data.dof.focus_distance = 2.75
    def pose(i): k.rotation_euler = (0, .1*math.cos(i*.5)*math.exp(-i*.07), .15+.12*math.sin(i*.3)); x, z = interp({0: (.12, -.4), 10: (.12, -.4), 13: (.3, .05), 22: (.3, .05)}, i); h, b = cligner(i, 9, .74, .7); face(p, h, b, -.02, .0, .1, x, z, 'neutre' if i < 11 else 'pince', .016)
    return ex, pose, seq((0, 9, 3), (9, 15, 1), (18, 19, 1)), lambda: [k, *yeux(p), *[e for l in p.tetes.values() for e in l]]

def mains_lettre(texte, q=1.):
    chambre(couloir=False, tapis=True); p = Perso((0, 0, 0), 0, pas=.006, tete=False, **TOI); o, plier = lettre(texte); o.location = (0, .02, .98); o.rotation_euler = (.62, 0, .03); plier(q)
    lampe((-.7, -.4, 2.5), (0, .05, 1), 34, '#ffd9a4', .25); lampe((1.2, -.6, 1.9), (0, 0, 1), 13, '#ff9c4a', .4); lampe((-1.5, .8, 1.9), (0, .1, 1), 24, '#7f9fff', .6); return p, o, plier
def papier():
    p, o, plier = mains_lettre(True, 0); M = []
    camera((0, -1.0, 2.12), (0, -.04, .95), 50, net=(0, 0, 1), ouverture=3.2); st = {}
    def pose(i):
        q = interp({0: (.0,), 17: (0.,), 22: (.3,), 30: (.95,), 34: (1.,), 49: (1.,)}, i)[0]; plier(q); oter(st.pop('m', [])); w = .02*math.sin(i*.5)*(i > 34)
        st['m'] = p.avant_bras(1, (.52, -.85, 1.0), (.36, -.34, .93+w*.2), (-.45, .85, .2), (-.2, .3, -1), 'posee')+p.avant_bras(-1, (-.52, -.85, 1.0), (-.36, -.34, .93+w*.2), (.45, .85, .2), (.2, .3, -1), 'posee')
    return .55, pose, [0, 18, 20, 22, 24, 26, 28, 30, 33], None
def phrase():
    p, o, plier = mains_lettre(True, 1.); camera((.0, -.74, 1.82), (-.012, .02, .985), 43, net=(0, .02, .98), ouverture=4); s = lampe((-.2, -.3, 2.4), (0, .05, 1), 16, '#ffe2b8', .12, 'SPOT', 24)
    p.avant_bras(1, (.52, -.85, 1.0), (.36, -.34, .93), (-.45, .85, .2), (-.2, .3, -1), 'posee'); p.avant_bras(-1, (-.52, -.85, 1.0), (-.36, -.34, .93), (.45, .85, .2), (.2, .3, -1), 'posee')
    def pose(i): o.rotation_euler = (.62+.006*math.sin(i*1.7), .006*math.sin(i*2.3), .03)
    return .55, pose, [0, 6, 12, 18, 24, 30, 36, 42, 48], lambda: [o]

def gros_toi(chaud=1.):
    ex = choc(); p = choc.p
    for k in p.reflets: oter([*k.children])
    c = bpy.context.scene.camera; c.data.lens = 96; return ex, p
def relis():
    ex, p = gros_toi(); lampe((0, -1.5, .75), (0, -.8, 1.4), 9, '#ffdca8', .3)
    def pose(i):
        x = interp({0: (-.26,), 4: (.24,), 6: (-.26,), 12: (.26,), 14: (-.26,), 24: (.26,), 27: (0,), 39: (0,)}, i)[0]; z = interp({0: (-.3,), 24: (-.42,), 27: (-.1,), 39: (-.08,)}, i)[0]; h, b = interp({0: (.62, .66), 24: (.6, .66), 28: (.95, .78), 39: (.92, .76)}, i); h, b = cligner(i, 25, h, b)
        p.t.rotation_euler = (.09, .03, .03); face(p, h, b, .16, .012+.015*(i > 27), .85, x, z, 'neutre' if i < 27 else 'parle')
    return ex, pose, seq((0, 25, 2), (25, 30, 1), (33, 34, 1)), lambda: [*yeux(p), *[e for l in p.tetes.values() for e in l]]

def noel_():
    noel(); m = Perso((-.72, .72, -.12), .3, jambes=False, **MAMAN); m.bras(d=((.3, -.42, .97), (-.5, -.8, 0), (0, 0, -1), 'posee'), g=((-.22, -.42, .97), (.4, -.8, 0), (0, 0, -1), 'posee')); m.t.rotation_euler = (.14, .04, .3); face(m, .42, .55, .18, -.004, .5, .2, -.42, 'triste')
    p = Perso((.72, .72, -.14), -.3, jambes=False, **TOI); p.bras(d=((.22, -.42, .98), (-.4, -.8, 0), (0, 0, -1), 'posee'), g=((-.3, -.42, .98), (.5, -.8, 0), (0, 0, -1), 'posee')); p.t.rotation_euler = (.1, -.03, -.35); face(p, .6, .64, .14, .005, .55, -.3, -.12, 'triste')
    lampe((-1.8, -2.6, 2.9), (0, 0, 1), 88, '#7f9fff', 1.2); lampe((.1, -.2, 2.9), (0, -.35, .8), 46, '#ffb868', .2, 'SPOT', 42); lampe((1.8, -1.4, 2.), (0, .4, 1.1), 36, '#ffa552', .6); camera((0, -4.9, 2.15), (0, .1, 1.0), 48, net=(0, .1, 1.1), ouverture=2.8)
    fl = [o for o in bpy.data.objects if o.name.startswith('Sphere') and o.data.materials and o.data.materials[0].name.startswith('flamme')]
    def pose(i):
        for j, f in enumerate(fl): f.scale = (1, 1, 2+.35*math.sin(i*2.1+j)); f.rotation_euler = (0, .12*math.sin(i*1.3+j*2), 0)
        x, z = interp({0: (.2, -.42), 16: (.2, -.42), 19: (.42, -.2), 43: (.42, -.2)}, i); h, b = cligner(i, 14, .42, .55); face(m, h, b, .18, -.004, .5, x, z, 'triste'); h, b = cligner(i, 29, .6, .64); face(p, h, b, .14, .005, .55, -.3 if i < 24 else -.12, -.12 if i < 24 else -.4, 'triste')
    return .75, pose, seq((0, 43, 4), (14, 20, 1), (29, 33, 1)), lambda: [*fl, *yeux(m), *yeux(p)]

def parloir_():
    parloir(); m = Perso((-.545, .12, .0), 1.12, **MAMAN); q = malik((.545, .12, .0), -1.12); m.r.scale = (.92,)*3; q.r.scale = (.92,)*3
    m.bras(d=((.2, -.1, .5), (0, -.2, -1), (-1, 0, 0), 'repos'), g=((-.14, -.52, 1.12), (0, -.12, 1), (.1, -1, 0), 'ouverte')); q.bras(d=((.14, -.52, 1.12), (0, -.12, 1), (-.1, -1, 0), 'ouverte'), g=((-.2, -.1, .5), (0, -.2, -1), (1, 0, 0), 'repos'))
    m.t.rotation_euler = (.03, .05, -.3); q.t.rotation_euler = (.03, -.05, .3); lampe((-1.9, -2.3, 2.5), (-.4, .1, 1.2), 74, '#ffb46a', .9); lampe((1.9, -2.3, 2.6), (.4, .1, 1.2), 84, '#86a9f5', .9); lampe((0, .9, 2.65), (0, 0, 1.3), 46, '#cfe0ff', .5, reflet=False); camera((0, -5.0, 1.5), (0, 0, 1.18), 58, net=(0, -.1, 1.4), ouverture=3.2)
    def pose(i): h, b = cligner(i, 10, .5, .58); face(m, h, b, .16, .0, .55, .2, .0, 'triste' if i < 18 else 'neutre'); h, b = cligner(i, 21, .62, .64); face(q, h, b, .14, .008, .6, -.2, .0, 'neutre')
    return .7, pose, seq((10, 14, 1), (18, 19, 1), (21, 25, 1)), lambda: [*yeux(m), *yeux(q), *[e for l in m.tetes.values() for e in l]]

def sort_():
    cellule(photo=False, lit=False); p = malik((0, .55, 0), 0); d = vide('grille', (.62, -.25, 0)); mt = metal_use('barreau', '#5d656c', .4); [balayage('g', [(-x, 0, .05), (-x, 0, 2.6)], .028, mt, d, 14) for x in np.arange(0, 1.25, .2)]; [boite((-.6, 0, z), (1.26, .04, .08), mt, d, .01) for z in (.09, 1.3, 2.56)]
    for x in (-.68, .68): boite((x, -.25, 1.4), (.1, .12, 2.8), mt)
    for a, b in ((-1.5, -.7), (.75, 1.5)): barreaux(-.25, a, b, .19, 2.8)
    p.bras(); sol = lampe((.1, -3.6, 3.4), (0, .5, .9), 700, '#ffb55e', .3, 'SPOT', 34, reflet=False); lampe((-1.3, .9, 2.8), (0, .5, 1.2), 40, '#86a9f5', .4, reflet=False); lampe((-1.6, -2.8, 2), (0, .5, 1.1), 40, '#86a9f5', 1.); camera((0, -4.9, 1.45), (0, .2, 1.14), 56, net=(0, .2, 1.3), ouverture=2.4)
    def pose(i): a = interp({0: (0,), 3: (0,), 13: (1.75,), 16: (1.65,), 25: (1.65,)}, i)[0]; d.rotation_euler = (0, 0, a); sol.data.energy = 200+2300*min(1, a/1.6); p.t.rotation_euler = interp({0: (.2, 0, 0), 8: (.18, 0, 0), 15: (-.02, 0, .0), 25: (-.03, 0, 0)}, i); h, b = interp({0: (.45, .6), 8: (.5, .6), 13: (1., .8), 17: (.7, .6), 25: (.68, .58)}, i); face(p, h, b, .12, .01+.02*(i > 10), .6, 0, -.25 if i < 9 else 0)
    return .7, pose, seq((3, 17, 1), (20, 21, 1)), None
def entre():
    cellule(photo=False); p = Perso((0, .35, 0), 0, **MAMAN); p.bras(d=((.2, -.4, .98), (0, -.15, 1), (0, -1, 0), 'poing'), g=((-.2, -.4, .98), (0, -.15, 1), (0, -1, 0), 'poing'), coude=((.5, .1, -.5), (-.5, .1, -.5))); barreaux(-.13, -1.5, 1.5, .3, 3.2); p.t.rotation_euler = (.1, .04, .05)
    lampe((.62, 1.3, 2.75), (-.1, .2, .9), 260, '#8fb4ff', .12, 'SPOT', 62, reflet=False); lampe((-1.5, -2.6, 2.4), (0, .2, 1.2), 80, '#7f9fe0', .8); lampe((1.5, -1.8, 1.4), (0, .2, 1.2), 34, '#ff9c4a', .4); camera((.05, -4.4, 1.5), (0, .1, 1.2), 62, net=(0, -.1, 1.35), ouverture=2.6)
    def pose(i): h, b = cligner(i, 9, .45, .56); x, z = interp({0: (0, -.3), 5: (0, -.3), 7: (0, .03), 19: (0, .03)}, i); face(p, h, b, .16, .0, .6, x, z, 'triste')
    return .75, pose, seq((5, 13, 1)), lambda: yeux(p)
def tais():
    ex, p = gros_toi()
    for l in bpy.data.objects:
        if l.type == 'LIGHT' and l.data.color[0] > .9 and l.data.color[2] < .3: l.data.energy *= .45
    def pose(i): p.t.rotation_euler = (.12, .06, .05); x, z = interp({0: (-.3, -.1), 9: (-.3, -.1), 12: (.3, -.14), 20: (.3, -.14), 24: (0, -.4), 32: (0, -.42)}, i); h, b = interp({0: (.66, .66), 20: (.6, .68), 25: (.42, .66), 32: (.36, .64)}, i); h, b = cligner(i, 10, h, b); face(p, h, b, .2, .008, 1., x, z, 'pince' if i < 22 else 'triste')
    return ex-.1, pose, seq((9, 14, 1), (20, 27, 1), (30, 31, 1)), lambda: [*yeux(p), *[e for l in p.tetes.values() for e in l]]

def serre():
    chambre(); lumiere_chambre(.8); p = Perso((0, 0, 0), 0, pas=.0055, tete=False, **TOI); k = cle((.03, -.95, 1.33), (0, .0, .15), 1.0, lueur=.4); lampe((.3, -1.6, 1.35), (0, -.95, 1.1), 3.2, '#2f7dff', .1, 'POINT', reflet=False); lampe((-.5, -2.2, 1.6), (0, -.95, 1.1), 14, '#cfe0ff', .3); lampe((.9, -1.5, .9), (0, -.95, 1.1), 11, '#ff9c4a', .3); camera((0, -2.75, 1.22), (0, -.95, 1.1), 70, net=(0, -1.02, 1.1), ouverture=2.6); st = {}
    def pose(i):
        t = interp({0: (0,), 1: (0,), 5: (1,), 14: (1,)}, i)[0]; oter(st.pop('m', [])); co = [a+(1.42-a)*t for a in (.55, .5, .4)]; p.POSES['ferme'] = (co, (.9-.7*t, .2+.9*t), .12*(1-t)); tr = .004*math.sin(i*2.7)*(i > 5)
        st['m'] = p.avant_bras(1, (.1+tr, -.72, .52), (.06+tr, -.9, .97), (-.05, -.06, 1), (0, -1, 0), 'ferme'); k.location = (.045+tr, -.985+.03*t, 1.33-.02*t)
    return .55, pose, [0, 2, 3, 4, 5, 7, 9, 11], None

def retourne():
    chambre(); lumiere_chambre(); carton((-.93, -1.05, 0), .16); p = toi_debout(.0, (-.12, -.6, 0)); p.bras(d=((.3, -.4, .8), (-.35, -.35, .85), (-.75, .1, -.3), 'crochet'), g=((-.36, -.2, .55), (.2, -.35, -.9), (.7, .5, 0), 'griffe')); q = p.prise[1]; bpy.context.view_layer.update(); k = cle(p.r.matrix_world@((q[1]+q[2])/2)+Vector((0, -.005, .012)), (0, .1, .25), 1.15, lueur=.25)
    camera((.02, -4.2, 1.3), (.0, -.5, 1.14), 62, net=(-.1, -.95, 1.35), ouverture=2.); m = Perso((.8, 2.1, 0), -.1, **MAMAN); m.bras(); V = [m.r, *m.r.children_recursive]
    for e in V: e.hide_render = True
    def pose(i):
        p.t.rotation_euler = interp({0: (.2, 0, -.12), 4: (.18, 0, -.1), 9: (.02, -.05, .6), 17: (.02, -.05, .56)}, i); x, z = interp({0: (.05, -.35), 3: (.05, -.35), 6: (.42, -.05), 17: (.44, .02)}, i); h, b = interp({0: (.6, .65), 5: (.6, .65), 9: (1., .82), 17: (1.02, .82)}, i); h, b = cligner(i, 4, h, b); face(p, h, b, .12, .005+.03*(i > 7), .7, x, z, 'neutre' if i < 9 else 'o'); k.rotation_euler = (0, .1+.3*math.sin(i*.55)*(i > 4)*math.exp(-(i-5)*.08), .25)
    return .55, pose, seq((0, 3, 2), (4, 12, 1), (13, 17, 2)), None

def scene_fin():
    ex = fin(); return ex, fin.p, fin.m, fin.k
def vie(p, k, i): k.rotation_euler = (.02*math.sin(i*.4), .1+.10*math.sin(i*.45)*math.exp(-i*.03), .25+.1*math.sin(i*.27))
def porte():
    ex, p, m, k = scene_fin()
    def pose(i): vie(p, k, i); h, b = cligner(i, 17, .98, .8); face(p, h, b, .12, .03+.003*(i % 6 < 3), .75, .42, .02, 'o'); h, b = cligner(i, 27, .40, .5); face(m, h, b, -.02, -.01, -.10, -.18 if i < 33 else -.3, 0 if i < 33 else -.24, 'pince', .008)
    return ex, pose, seq((0, 17, 3), (17, 21, 1), (23, 27, 3), (27, 31, 1), (33, 41, 4)), lambda: [k, *yeux(p), *yeux(m)]
def gros_maman():
    ex, p, m, k = scene_fin(); c = bpy.context.scene.camera; [setattr(e, 'hide_render', True) for e in (k, *k.children_recursive)]; c.location = (.72, -2.6, 1.55); c.rotation_euler = (Vector((.74, 2, 1.33))-c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = 118; c.data.dof.focus_distance = 4.32; c.data.dof.aperture_fstop = 1.6
    for e in [p.r, *p.r.children_recursive]: e.hide_render = True
    lampe((-.4, .2, 1.9), (.8, 1.8, 1.4), 7, '#8fb0ff', .4); lampe((1.6, .8, 1.2), (.8, 1.8, 1.4), 2.5, '#ff9c4a', .3); return ex+.1, m
def regarde():
    ex, m = gros_maman()
    def pose(i): x, z = interp({0: (-.12, .03), 4: (-.12, .03), 7: (-.32, -.42), 18: (-.32, -.42), 21: (-.12, .04), 31: (-.12, .04)}, i); h, b = interp({0: (.45, .55), 7: (.36, .5), 18: (.36, .5), 21: (.5, .56), 31: (.5, .56)}, i); h, b = cligner(i, 18, h, b); face(m, h, b, .04, -.004, .15, x, z, 'neutre')
    return ex, pose, seq((4, 9, 1), (18, 23, 1)), lambda: yeux(m)
def repose():
    ex, m = gros_maman(); m.t.rotation_euler = (.06, 0, -.1)
    def pose(i): face(m, .5, .56, .04, -.004, .12, -.12, .04, 'parle' if i in (1, 2, 4, 5) else 'neutre')
    return ex, pose, [0, 1, 3, 4, 6], lambda: [e for l in m.tetes.values() for e in l]
def finale():
    ex, p, m, k = scene_fin()
    def pose(i): vie(p, k, i+8); h, b = cligner(i, 8, .98, .8); face(p, h, b, .14, .03, .85, .42, .02, 'o'); face(m, .44, .52, .06, -.004, .25, -.2, .02, 'parle' if i in (1, 2, 4, 6, 7, 9, 10) else 'pince', .004)
    return ex, pose, seq((0, 12, 1)), lambda: [k, *yeux(p), *yeux(m), *[e for l in m.tetes.values() for e in l]]

F = dict(dort=dort, horloge=horloge_, cellule=cellule_, cherche=cherche, ouvre=ouvre, revele=revele, connais=connais, phares=phares, fuite=fuite, police=police, moi=moi, fleuve=fleuve, doute=doute, papier=papier, phrase=phrase, relis=relis, noel=noel_, parloir=parloir_, sort=sort_, entre=entre, tais=tais, serre=serre, retourne=retourne, porte=porte, regarde=regarde, repose=repose, finale=finale)

def rendre_plan(nom, D, l, h, e):
    import json; from PIL import Image, ImageFilter
    os.makedirs(D, exist_ok=True); vider(); ex, pose, U, zo = F[nom](); n = poses(nom); U = [u for u in U if u < n]; json.dump(U, open(f'{D}/{nom}.json', 'w')); base = f'{D}/{nom}_000.png'; Z = f'{D}/zones_{nom}.json'; z0 = None; t0 = time.time()
    for u in U:
        s = f'{D}/{nom}_{u:03d}.png'
        if os.path.exists(s) and not (u == 0 and zo and any(not os.path.exists(f'{D}/{nom}_{w:03d}.png') for w in U)): continue
        r = pose(u); t = time.time(); R = bpy.context.scene.render; R.use_border = False
        if u == 0 or not zo:
            if zo: z0 = cadre_ecran(zo())
            if os.path.exists(s): continue
            rendre(s+'.tmp.png', l, h, e, exposition=ex if ex is not None else r, rebonds=4); os.replace(s+'.tmp.png', s)
        else:
            x0, y0, x1, y1 = zone_union([z0, cadre_ecran(zo())]); rendre(s+'.tmp.png', l, h, e, exposition=ex, rebonds=4); R.use_border = False
            im = Image.open(s+'.tmp.png').convert('RGB'); fo = Image.open(base).convert('RGB'); m = Image.new('L', im.size, 0); q = 7; b = [int(x0*l)+(q if x0 > 0 else -40), int((1-y1)*h)+(q if y1 < 1 else -40), int(x1*l)-(q if x1 < 1 else -40), int((1-y0)*h)-(q if y0 > 0 else -40)]
            m.paste(255, tuple(b)); fo.paste(im, (0, 0), m.filter(ImageFilter.GaussianBlur(2.2))); fo.save(s+'.fin.png'); os.replace(s+'.fin.png', s); os.remove(s+'.tmp.png')
        print('pose', nom, u, round(time.time()-t, 1), flush=True)
    print('PLAN', nom, len(U), round(time.time()-t0), flush=True)

if __name__ == '__main__':
    if sys.argv[1] == 'rendre': _, _, nom, D, l, h, e = sys.argv; rendre_plan(nom, D, int(l), int(h), int(e))
    else:
        _, _, nom, i, s, l, h, e = sys.argv; vider(); t = time.time(); ex, pose, U, zo = F[nom](); r = pose(int(i)); print('sculpture', round(time.time()-t, 1)); t = time.time()
        if zo: print('zone', [round(q, 2) for q in cadre_ecran(zo())])
        rendre(s, int(l), int(h), int(e), exposition=ex if ex is not None else r, rebonds=4); print('rendu', round(time.time()-t, 1))
