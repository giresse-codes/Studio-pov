"""Série 1, partie 2 : tous les plans. Mêmes commandes que s1_1_film.py (rendre <plan> <dossier> l h éch | voir <plan> <pose> <sortie> l h éch)."""
import s1_1_film as A
from s1_1_film import *
from s1_2_lieux import *
from s1_personnages import *
from figurines import _N
from s1_2_temps import poses, PLANS
A.poses = poses; IO = H.IO; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def pt(h, x=0, y=0, z=0):
    """Point du visage (monde) : x côté, y avant (-), z haut, depuis le milieu des yeux, en mètres."""
    i = IO['head']; h._tete(); av = h.Vn[:13380][np.abs(h.Vn[:13380][:, 2]-h.oe[2]) < .02][:, 1].min(); p = np.array([h.oe[0]+x, av+y, h.oe[2]+z]); return Vector(h.monde(h.G[i]@(p-h.jh[i])+h.T[i]))
def dt(h, v): return Vector(h.Rm@h.G[IO['head']]@np.array(v, float))
def vue(p, q, f, net=None, ouv=5): camera(p, tuple(q), f, net=tuple(net or q), ouverture=ouv)
def decale(L, d): [setattr(o, 'location', o.location+Vector(d)) for o in L if o.parent is None]
def neufs(av): return [o for o in bpy.data.objects if o not in av]
BO = {1: .16, 2: .24, 3: .07, 4: .20, 5: .05, 6: .26, 7: .16, 8: .04}      # une bouche qui parle, pose par pose
def parle(i, *P): return BO[(i*3) % 8+1] if any(a <= i < b for a, b in P) else 0.
def ombrelle(h, inc=(0, 0, 0), l=.44, ech=1.):
    """Le parapluie rouge, manche vraiment serré dans la main droite."""
    a, b = h.point('wrist.R'), h.point('finger3-1.R'); pa = Vector(h.Rm@np.array([.86, .5, 0])); c = a*.18+b*.82+pa*.030; R = Matrix.Rotation(inc[1], 3, 'Y')@Matrix.Rotation(inc[0], 3, 'X'); o = parapluie(tuple(c-R@Vector((0, 0, -l*ech))), (0, 0, 0)); o.rotation_euler = R.to_euler(); o.scale = (ech,)*3; return o
POING_P = dict(doigts=(.5, -.86, .05), paume=(.86, .5, 0), main=((1.15, 1.35, .8),)*4, coude=(-.7, .3, -.8))
def yo(v): return dict(eye_left_opened_up=v, eye_right_opened_up=v)

def derriere_barreaux():
    cellule(photo=False, lit=False); p = MALIK((.0, .16, 0), 0); p.expression('triste', force=.8); gr = ((.85, 1.25, .8), (.9, 1.25, .8), (.95, 1.25, .8), (1., 1.25, .8))
    for n, g in (('D', -1), ('G', 1)): p.bras(n, p.loc((g*.205, -.055, 1.475 if g < 0 else 1.24)), (-g*.10, -1, .12), (-g*1, 0, 0), gr, (g*.6, .3, -.9)); p.mains['pouce'+('R' if g < 0 else 'L')] = .5
    p.tourner('tete', x=.14); habiller_malik(p); barreaux(-.15, -1.65, 1.65, .3, 3.2, .019); y = pt(p)
    lampe((.62, 1.3, 2.75), (-.1, .2, 1.4), 240, '#8fb4ff', .12, 'SPOT', 62, reflet=False); lampe((-1.5, -2.2, 2.3), (0, .1, 1.6), 125, '#7f9fe0', .8); lampe((1.1, -1.6, 1.75), (0, .1, 1.62), 78, '#ff9c4a', .4); vue((.05, -3.1, 1.64), (0, .1, 1.615), 168, y, 6.5)
    def pose(i): tx, z, o, f = interp({0: (.16, -.22, 0, .8), 4: (.16, -.22, 0, .8), 7: (.01, .02, .25, 1.), 19: (.01, .02, .15, 1.), 24: (.05, -.02, .0, 1.1), 30: (.05, -.02, 0, 1.1)}, i); jeu(p, 'triste', f, cl(i, 13), (tx, 0, .03), (.0, z), **yo(o))
    return .75, pose, seq((0, 4, 3), (4, 8, 1), (13, 16, 1), (20, 25, 2)), lambda: tete(p, .17)
def cle_gros():
    chambre(); h = TOI((-.42, -.60, 0), .55); h.appui('G', .7); h.expression('peur', force=.8); h.bras('D', (-.16, -.42, 1.22), (.28, -.85, .05), (.55, .1, -.75), 'pince', (-.7, .4, -.6)); bras = h.bras('G', (.27, -.03, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_toi(h); k, a = cle_en_main(h, rot=(0, 0, .2), lueur=.35)
    m = MAMAN((.62, 1.72, 0), -.16); m.appui('G', .75, avance=.05); m.expression('froid', force=1.); m.bras('D', (-.085, -.235, .875), (.80, -.12, -.55), (.25, .95, .1), ((.35, .45, .3),)*4, (-.75, .5, -.4)); m.bras('G', (.075, -.262, .905), (-.80, -.10, -.55), (-.25, .95, .1), ((.45, .55, .35),)*4, (.75, .5, -.4)); habiller_maman(m); contre_jour(3300)
    lampe((.4, -.1, 1.9), (.62, 1.72, 1.4), 44, '#ffcf9e', .4, reflet=False); lampe(a+Vector((-.35, -.75, .25)), a-Vector((0, 0, .06)), 3.2, '#cfe0ff', .14); lampe(a+Vector((.03, -.22, -.12)), a-Vector((0, 0, .05)), .8, '#3a86ff', .05, 'POINT', reflet=False); lampe((-1.6, -2.4, 2.2), a, 40, '#86adff', .9, reflet=False)
    vue(tuple(a+Vector((-.17, -1.05, .05))), a+Vector((.055, 0, -.035)), 78, a-Vector((0, .01, .05)), 4)
    def pose(i): k.rotation_euler = (.05*math.sin(i*.5), .42*math.cos(i*.55)*math.exp(-i*.07), .2+.8*math.sin(i*.33)*math.exp(-i*.05))
    return .5, pose, seq((0, 21, 2)), None
def maman_porte():
    ex, m = gros_maman()
    def pose(i): x, z, tx, tz = interp({0: (-.14, -.2, .12, -.10), 4: (-.14, -.2, .12, -.10), 7: (-.10, .02, .04, -.10), 17: (-.10, .02, .04, -.10), 20: (.20, -.14, .08, -.02), 30: (.20, -.16, .14, .06)}, i); jeu(m, 'triste' if i > 6 else 'froid', interp({0: (1.,), 6: (.5,), 14: (.9,), 30: (1.,)}, i)[0], cl(i, 11, 24), (tx, 0, tz), (x, z), mouth_open=(.10 if 14 <= i <= 17 else 0))
    return ex, pose, seq((0, 9, 1), (11, 14, 1), (14, 22, 2), (24, 27, 1)), lambda: tete(m)
# ---------- le bord du lit
def maman_assise(P=(.30, .30, 0), rot=-.32, main='genoux', expr='triste', f=.9, siege=.47, t=1.):
    m = MAMAN((P[0]-.18*(1-t), P[1]-.46*(1-t), 0), rot); m.asseoir(siege, .12+.31*t, .10); m.tourner('buste', x=.12+.30*math.sin(math.pi*t)*(t < 1)); m.expression(expr, force=f)
    if main == 'cle': m.bras('D', (.01, -.36, .74), (.62, -.70, .02), (.05, .02, 1), ((.04, .08, .05), (.05, .10, .06), (.07, .12, .08), (.10, .15, .1)), (-.8, .5, -.4)); m.bras('G', (.13, -.33, .66), (-.55, -.78, -.12), (0, 0, -1), 'souple', (.8, .5, -.3))
    else: m.bras('D', (-.12, -.34+.10*(1-t), .66+.24*(1-t)), (.45, -.8, -.25), (0, 0, -1), 'souple', (-.7, .5, -.3)); m.bras('G', (.12, -.34+.10*(1-t), .66+.24*(1-t)), (-.45, -.8, -.25), (0, 0, -1), 'souple', (.7, .5, -.3))
    habiller_maman(m); return m
def lum_lit(c, f=1.): lampe((-1.5, -2.2, 2.3), c, 74*f, '#86adff', .9); lampe((1.6, -1.5, 1.7), c, 58*f, '#ffab66', .5); lampe((-.52, 1.0, 1.9), c, 24, '#6f97ff', .5, reflet=False)
def assise():
    coin_lit(); h = TOI((-.50, -.72, 0), math.pi-.62); h.appui('G', .7); h.expression('peur', force=.5); h.tourner('tete', x=.22, z=-.05).regard(0, -.2); h.bras('D', (-.21, -.30, 1.10), (.25, -.85, .05), (.55, .1, -.75), 'pince', (-.7, .4, -.6)); h.bras('G', (.27, -.03, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_toi(h); k, a = cle_en_main(h, rot=(0, 0, .5), lueur=.4)
    lum_lit((.2, 0, 1.0)); lampe(a+Vector((.25, -.6, .25)), a-Vector((0, 0, .05)), 1.6, '#cfe0ff', .1); lampe((.45, -1.2, 2.2), (.3, .2, 1.1), 26, '#ffc48a', .4, reflet=False); vue((.02, -4.3, 1.45), (.0, 0, .92), 66, (.2, .1, 1.1), 5); et = dict(m=None, L=[], t=None)
    def pose(i):
        t = interp({0: (.0,), 1: (.0,), 9: (1.,), 24: (1.,)}, i)[0]
        if t != et['t']:
            for o in et['L']:
                if o.name in bpy.data.objects: bpy.data.objects.remove(o, do_unlink=True)
            av = set(bpy.data.objects); m = maman_assise(siege=.47+.36*(1-t)**1., t=t); et.update(m=m, t=t, L=neufs(av))
        k.rotation_euler = (0, .10*math.sin(i*.5), .5+.1*math.sin(i*.3))
        if t == 1.: x, z, tx, tz = interp({9: (.0, -.2, .2, 0), 12: (0, -.2, .2, 0), 15: (-.3, .02, .1, -.1), 18: (-.26, .0, .06, -.28), 24: (-.26, 0, .06, -.28)}, i); jeu(et['m'], 'triste', .9, cl(i, 12), (tx, 0, tz), (x, z)); et['L'] = list(set(et['L'])|set(et['m'].objets))
    pose.tout = 9; return .6, pose, [0, 2, 4, 6, 8, 9, 12, 13, 14, 15, 16, 17, 18], None
def paume():
    coin_lit(fen=False); m = maman_assise(main='cle'); c0 = (m.point('wrist.R')+m.point('finger3-1.R'))/2; d = (m.point('finger3-1.R')-m.point('wrist.R')).normalized()
    k = cle(tuple(c0-d*.050+Vector((0, 0, .030))), (0, 0, 0), .25, lueur=.45); k.rotation_euler = (-d).to_track_quat('Z', 'Y').to_euler(); k.rotation_euler.rotate_axis('Z', math.pi/2*0)
    lampe(c0+Vector((-.2, -.5, .7)), c0, 3.4, '#cfe0ff', .12); lampe(c0+Vector((.5, -.1, .35)), c0, 2.6, '#ff9c4a', .15); lampe(c0+Vector((0, -.05, .14)), c0, .25, '#2f7dff', .05, 'POINT', reflet=False); vue(tuple(c0+Vector((-.06, -.42, .80))), c0+Vector((.012, .02, .01)), 66, c0+Vector((0, 0, .03)), 6)
    def pose(i):
        t = interp({0: (0,), 9: (0,), 13: (1,), 20: (1,)}, i)[0]; G0, G1 = ((.04, .08, .05), (.05, .10, .06), (.07, .12, .08), (.10, .15, .1)), ((.30, .44, .26), (.33, .47, .28), (.36, .50, .3), (.40, .54, .32)); m.mains['R'] = tuple(tuple(u+(v-u)*t for u, v in zip(a_, b_)) for a_, b_ in zip(G0, G1)); m.rejouer()
    return .6, pose, [0, 10, 11, 12, 13], None
def lit_maman(cam):
    coin_lit(); m = maman_assise(main='cle'); e = pt(m); c0 = (m.point('wrist.R')+m.point('finger3-1.R'))/2; d = (m.point('finger3-1.R')-m.point('wrist.R')).normalized(); k = cle(tuple(c0-d*.050+Vector((0, 0, .030))), (0, 0, 0), .25, lueur=.45); k.rotation_euler = (-d).to_track_quat('Z', 'Y').to_euler(); lum_lit(e, .9)
    if cam == 'a': vue(tuple(e+Vector((-.75, -2.6, .10))), e+Vector((-.03, 0, -.19)), 92, e, 4.5)
    elif cam == 'b': vue(tuple(e+Vector((-.62, -2.3, .02))), e+Vector((.0, 0, -.045)), 158, e, 6)
    else: vue(tuple(e+Vector((1.55, -1.7, .05))), e+Vector((-.01, 0, -.05)), 112, e, 4.5)
    return m
def promet():
    m = lit_maman('a')
    def pose(i): x, z, tx, tz = interp({0: (-.05, -.26, .30, .05), 5: (-.05, -.26, .30, .05), 12: (-.05, -.26, .26, .02), 15: (-.12, .06, .22, 0), 19: (-.10, .04, .04, -.12), 32: (-.10, .04, .05, -.12)}, i); b = parle(i, (1, 9), (12, 17), (18, 28)); jeu(m, 'triste', 1. if b < .1 else .7, cl(i, 10, 29), (tx, 0, tz), (x, z), mouth_open=b)
    return .6, pose, seq((0, 32, 2), (10, 13, 1), (15, 19, 1)), lambda: tete(m)
def pasles():
    m = lit_maman('b')
    def pose(i): z = -.10+(.09*math.sin(i*.62) if i < 19 else 0); b = parle(i, (0, 6), (13, 19)); jeu(m, 'triste', 1. if b < .1 else .75, cl(i, 8, 20), (.03, 0, z), (-.10, .03), mouth_open=b)
    return .6, pose, seq((0, 25, 2), (8, 11, 1)), None
def raconte():
    m = lit_maman('c')
    def pose(i): c = interp({0: (0,), 4: (0,), 6: (.6,), 7: (1.,), 15: (1.,)}, i)[0]; tx, tz, x, z = interp({0: (.05, .10, .1, -.02), 5: (.08, .12, .1, -.1), 9: (.22, .16, 0, -.2), 15: (.24, .16, 0, -.2)}, i); jeu(m, 'triste', 1., c, (tx, 0, tz), (x, z))
    return .6, pose, seq((0, 10, 2), (5, 8, 1)), None
def toi_gros():
    ex, p = gros_toi(); lampe((.9, -1.9, 1.5), (0, -.6, 1.6), 20, '#ffab66', .4)
    def pose(i): x, z, f, o, b, tz = interp({0: (.06, -.12, .6, .25, .04, .02), 3: (.06, -.12, .6, .25, .04, .02), 5: (0, .0, .95, .7, .2, .02), 12: (0, .0, .85, .4, .12, .02), 15: (-.16, -.02, .8, .3, .1, .02), 19: (.14, -.02, .8, .3, .1, -.02), 26: (.10, -.02, .8, .3, .1, -.05)}, i); jeu(p, 'peur', f, cl(i, 9), (.05, .03, tz), (x, z), mouth_open=b, **yo(o))
    return ex, pose, seq((0, 6, 1), (9, 12, 1), (13, 20, 2)), None
# ---------- il y a huit ans
def enfant(cam):
    coin_lit(allume=cam != 'x'); p = TOI12((-.28, .36, 0), .10); p.asseoir(.50, .44, .09); p.tourner('buste', x=.30).tourner('tete', x=.02); p.expression('peur', force=1., mouth_open=.4)
    p.bras('D', (-.075, -.285, .885), (.80, .16, .48), (0, 1, 0), ((.25, .35, .25),)*4, (-.9, -.1, -.8)); p.bras('G', (.20, -.40, .62), (.1, -.8, -.3), (0, 0, -1), 'crispee', (.8, .4, -.2)); habiller_toi12(p, bleu=1); e = pt(p)
    lampe((-1.5, -2.2, 2.3), e, 80, '#7f9fff', .9); lampe((1.5, -1.0, 1.5), e, 34, '#ff9c4a', .45); lampe((-.52, 1.0, 1.9), e, 30, '#6f97ff', .5, reflet=False)
    if cam == 'large': vue((.12, -4.2, 1.35), (-.02, .3, .86), 66, e, 4.5)
    elif cam == 'moyen': vue(tuple(e+Vector((.55, -2.6, .05))), e+Vector((.02, 0, -.13)), 105, e, 5)
    else: vue(tuple(e+Vector((-.30, -2.2, -.05))), e+Vector((.0, 0, -.055)), 172, e+Vector((0, 0, -.05)), 7)
    return p
def halete(p, i, k=1.):
    s = .5+.5*math.sin(i*1.05); jeu(p, 'peur', .9+.2*s, .35 if i % 13 == 6 else 0, (-.10*s*k+.06, .03*math.sin(i*.35), .04*math.sin(i*.3)), (.12*math.sin(i*.21), .05*s), mouth_open=.20+.26*s, **yo(.35+.3*s))
def enfant_(): p = enfant('large'); return .6, lambda i: halete(p, i), seq((0, 29, 2)), lambda: tete(p, .16)
def souffle(): p = enfant('moyen'); return .6, lambda i: halete(p, i+3), seq((0, 24, 2)), lambda: tete(p, .16)
def levres(): p = enfant('gros'); return .6, lambda i: halete(p, i+5, .7), seq((0, 18, 2)), None
def appel():
    coin_lit(); m = MAMAN_JEUNE((.12, -.35, 0), -.12); m.expression('peur', force=1.); c = m.jh[IO['head']]; m._tete(); s = m.oe
    m.bras('D', (-.165, -.03, s[2]-.135), (.35, .05, .95), (.75, .25, -.1), ((.5, .7, .4),)*4, (-.8, -.3, -.7)); m.bras('G', (.10, -.24, 1.12), (-.6, -.4, .5), (0, .9, 0), 'crispee', (.8, .3, -.5)); habiller_maman_jeune(m); e = pt(m); w, f = m.point('wrist.R'), m.point('finger3-1.R'); q = pt(m, -.088, .085, -.045)
    o, _ = telephone(Image.new('RGB', (8, 8), (90, 120, 200)), tuple(q), (0, 0, 0), .5); u = dt(m, (.12, -.42, .90)).normalized(); n = dt(m, (-1, 0, .0)); n = (n-u*n.dot(u)).normalized(); o.rotation_euler = Matrix((n.cross(u).cross(n).cross(n) if False else (-n).cross(u), -n*-1, u)).transposed().to_euler()
    lampe((-1.5, -2.4, 2.3), e, 95, '#86adff', .9); lampe((1.5, -1.6, 1.6), e, 62, '#ffab66', .5); lampe((.5, .7, 2.2), e, 40, '#ff9c4a', .4, reflet=False); vue(tuple(e+Vector((-.35, -2.9, .02))), e+Vector((-.01, 0, -.12)), 108, e, 5)
    def pose(i): x, z, tz, b, f = interp({0: (.05, .0, .04, .1, 1.), 3: (.05, .0, .04, .25, 1.), 6: (0, .0, .0, .05, 1.), 10: (.0, 0, 0, .10, 1.1), 13: (.34, -.12, 0, .2, 1.1), 17: (.30, -.12, .30, .28, 1.2), 23: (.30, -.12, .32, .28, 1.2)}, i); jeu(m, 'peur', f, cl(i, 8), (.02, 0, tz*0+.02), (x, z), mouth_open=max(b, parle(i, (1, 6))), **yo(.45))
    return .6, pose, seq((0, 24, 2), (8, 11, 1), (13, 17, 1)), lambda: tete(m, .17)
def crochet():
    chambre(couloir=False, tapis=False); T = bois_use('patere', '#4a2917', '#8a5835', 'x', .4, .3); lt = metal_use('laiton', '#c89a45', .3); X, Z = -.16, 1.45; boite((X, 1.90, Z), (.34, .03, .09), T, None, .012)
    for s in (-1, 0, 1): balayage('croc', lisser_pts([(X+s*.10, 1.885, Z), (X+s*.10, 1.845, Z-.018), (X+s*.10, 1.828, Z+.006)], 12), .0045, lt, None, 10)
    k = cle((X, 1.838, Z+.005), (0, 0, .25), .29, lueur=.45); av = set(bpy.data.objects); h = MAMAN_JEUNE((X+.20, 1.30, 0), math.pi+.1); h.bras('D', h.loc((X+.055, 1.70, Z-.030)), h.vers((-.86, .42, .02)), h.vers((.1, .5, -.8)), ((.5, .7, .4), (.55, .75, .42), (.6, .8, .45), (.7, .85, .5)), (-.6, .4, -.8)); h.bras('G', (.27, -.03, .85), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_maman_jeune(h); L = neufs(av); P0 = {o.name: o.location.copy() for o in L if o.parent is None}
    a = Vector((X, 1.84, Z-.05)); lampe((-.9, .7, 2.1), a, 17, '#9dbaff', .3); lampe((.7, .9, 1.7), a, 15, '#ff9c4a', .25); lampe((X, 1.65, Z-.12), a, .3, '#2f7dff', .05, 'POINT', reflet=False); fenetre_pluie(1500, cible=(X, 2, 1.6), k=.42); vue((X-.42, .72, 1.52), a+Vector((.012, 0, .0)), 60, a, 5)
    def pose(i):
        d = interp({0: (.42,), 3: (.42,), 6: (.0,), 11: (0,)}, i)[0]; dz = interp({0: (0,), 7: (0,), 9: (-.05,), 11: (-.30,)}, i)[0]
        for o in L:
            if o.name in P0: o.location = P0[o.name]+Vector((d, -.10*d, -.25*d+dz))
        k.rotation_euler = (0, .16*math.sin(i*1.2)*(1 if 3 < i else .3), .25); k.location = (X, 1.838-(.02 if dz else 0), Z+.005+dz)
    return .6, pose, seq((0, 3, 2), (3, 11, 1)), None
def voiture_int(cam):
    habitacle(); m = MAMAN_JEUNE((.36, .02, 0), 0); m.asseoir(.30, .52, .10); m.tourner('buste', x=.06); m.expression('peur', force=1.); g = ((.85, 1.25, .8), (.9, 1.25, .8), (.95, 1.25, .8), (1., 1.25, .8))
    for n, s in (('D', -1), ('G', 1)): m.bras(n, m.loc((.36+s*.185, -.435, .845)), (-s*.25, -.75, .55), (-s*.9, 0, -.2), g, (s*.7, .3, -.7)); m.mains['pouce'+('R' if s < 0 else 'L')] = .5
    p = TOI12((-.02, .86, 0), 0); p.asseoir(.355, .34, .07); p.tourner('buste', x=.02); p.expression('peur', force=1., mouth_open=.4); p.bras('D', (-.075, -.155, .745), (.80, .16, .48), (0, 1, 0), ((.25, .35, .25),)*4, (-.9, -.1, -.8)); p.bras('G', (.17, -.26, .55), (-.1, -.9, -.3), (0, 0, -1), 'crispee', (.8, .4, -.2))
    if cam == 'enfant': p.tourner('tete', x=.12, y=.14)
    habiller_maman_jeune(m, sim=cam != 'enfant'); habiller_toi12(p, bleu=1); em, ep = pt(m), pt(p); lampe((-.2, -1.1, 1.0), (.2, .2, 1.0), 12, '#8fb0ff', .5, reflet=False); lampe((.36, -.75, .70), em, 1.1, '#ffb060', .15, reflet=False); lampe((-.45, .30, 1.34), ep, 13, '#86a9ff', .22, reflet=False); lampe((.3, 1.1, 1.33), ep, 6, '#ff9c4a', .15, reflet=False); r = lampe((-1.4, -1.4, 1.9), (.1, .5, 1.0), 0, '#ffa04a', .15, 'SPOT', 70, reflet=False)
    if cam == 'large': vue((-.20, -1.75, 1.12), (.13, .3, .93), 46, em, 5)
    elif cam == 'maman': vue((.27, -1.75, 1.12), em+Vector((0, 0, -.035)), 118, em, 6)
    else: vue((-.10, -.62, 1.13), ep+Vector((.02, 0, -.08)), 66, ep, 4)
    return m, p, r
def lueurs(r, i): u = (i % 9)/9; r.location = (-1.5+.4*u, -2.2+3.4*u, 1.8); r.rotation_euler = (Vector((.1, .4, 1.0))-r.location).to_track_quat('-Z', 'Y').to_euler(); r.data.energy = 85*math.exp(-((u-.45)/.2)**2)
def arriere():
    m, p, r = voiture_int('large')
    def pose(i): lueurs(r, i); x, z = interp({0: (0, .0), 14: (0, 0), 17: (-.25, .2), 24: (-.25, .2), 27: (0, 0), 43: (0, 0)}, i); jeu(m, 'peur', 1., cl(i, 9, 33), (.02, 0, .02*math.sin(i*.9)), (x, z), mouth_open=.08, **yo(.3)); halete(p, i)
    return .9, pose, seq((0, 43, 3), (15, 18, 1)), None
def visage():
    m, p, r = voiture_int('maman'); l = lampe((.1, -2.4, 1.0), pt(m), 0, '#fff0d0', .3)
    def pose(i): l.data.energy = interp({0: (90,), 4: (60,), 17: (22,)}, i)[0]; o, b, z = interp({0: (.8, .20, .0), 2: (1.1, .34, .0), 9: (1.05, .30, .0), 12: (.8, .2, .20), 17: (.8, .2, .22)}, i); jeu(m, 'peur', 1.15, 0, (.0, 0, .0), (-.06 if i < 11 else -.10, z), mouth_open=b, **yo(o))
    return .8, pose, seq((0, 4, 1), (4, 18, 2)), None
def derriere():
    m, p, r = voiture_int('enfant')
    def pose(i): lueurs(r, i); c, ty, tx, b = interp({0: (.25, .14, .06, .34), 8: (.35, .15, .08, .30), 16: (.7, .20, .14, .22), 21: (1., .24, .20, .16), 34: (1., .26, .22, .14)}, i); jeu(p, 'neutre', 1., c, (tx, ty, .05), (0, -.05), mouth_open=b)
    return .9, pose, seq((0, 34, 3), (16, 22, 2)), None
def compteur_():
    a, k = tableau_compteur(); lampe((-.5, -.8, .6), (0, 0, 0), 5, '#7f9fff', .3); lampe((.5, -.5, -.1), (.085, 0, -.2), 2.6, '#ff9c4a', .15); lampe((.06, -.22, -.10), (.085, -.08, -.215), .5, '#cfe0ff', .05); vue((-.20, -1.10, .12), (.012, 0, -.060), 56, (.03, 0, -.02), 9)
    def pose(i): v = interp({0: (62,), 5: (84,), 11: (118,), 16: (134,)}, i)[0]+1.5*math.sin(i*2.3); a.rotation_euler = (0, math.radians(-132+v*264/180), 0); k.rotation_euler = (math.pi/2+.05*math.sin(i*1.9), .25, .10*math.sin(i*1.4))
    return .5, pose, seq((0, 17, 1)), None
def homme():
    rue(); pl = pluie_3d(300, zone_=((-2, 2), (-1.5, 5), (0, 4)), graine=5, r=.0019, lum=.32); N0 = argile('plastique', '#0c0e12', .5, .4, 0); h = PERE((.16, 3.3, 0), -math.pi/2+.35); h.expression('neutre'); h.jambe('D', (-.05, -.24, .10), pointe=.1); h.jambe('G', (.07, .22, .12), pointe=-.3); h.bras('D', (-.17, -.24, 1.20), **POING_P); h.bras('G', (.27, .05, .85), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); av = set(bpy.data.objects)-set(h.objets); habiller_pere(h); par = ombrelle(h, (.04, .06)); L = [o for o in bpy.data.objects if o not in av and o.parent is None]; P0 = {o.name: o.location.copy() for o in L}
    cam = vide('auto', (0, 0, 0)); vue((-.05, -1.9, 1.20), (.02, 3.0, 1.13), 52, (.2, 3.1, 1.2), 5); c = bpy.context.scene.camera; c.parent = cam
    for s in (-1, 1): l = lampe((s*.5, -1.2, .55), (s*.12, 4., 1.15), 480, '#ffe2ad', .06, 'SPOT', 46, reflet=False); l.parent = cam
    lampe((-1, -1, 4.5), (0, 3, .5), 500, '#6f93e6', 2.); lampe((-.5, 1.7, 1.35), (.16, 3.2, 1.6), 13, '#ffe6c0', .3, reflet=False); E = []
    b = boite((0, -1.42, .80), (1.2, .12, .22), N0, cam, .05); v = vide('vitre_av', (-.05, -1.25, 1.2), cam); gouttes(.62, .9, 70, 4, v, .0035)
    for x in (-.24, .10): e = vide('ess', (x, -1.24, .905), cam); balayage('es', [(0, 0, 0), (0, 0, .30)], .005, N0, e, 8); E.append(e)
    def pose(i):
        cam.location = (0, .036*i+.0010*i*i, 0); a_ = -.35+.95*math.sin(i*.75); [setattr(e, 'rotation_euler', (0, a_, 0)) for e in E]; pl.location = (.03*(i % 5), 0, -.37*(i*3 % 7)/7); d = interp({0: (.95,), 17: (.05,), 28: (.0,)}, i)[0]
        for o in L:
            if o.name in P0: o.location = P0[o.name]+Vector((d, 0, .012*abs(math.sin(i*.7))*(d > .06)))
        if i >= 15: x = interp({15: (0,), 18: (1.,), 28: (1.,)}, i)[0]
        else: x = 0
        if i in pose.V and pose.der != x:
            for o in list(h.chair):
                P0.pop(o.name, None); L.remove(o)
            h.expression('choc', force=.8*x); h.tourner('tete', z=.95*x).regard(.2*x, 0); h.rejouer(); pose.der = x
            for o in h.chair: L.append(o); P0[o.name] = o.location.copy(); o.location = o.location+Vector((d, 0, 0))
    pose.V = seq((0, 29, 1)); pose.der = 0; return .8, pose, seq((0, 16, 2), (16, 20, 1), (20, 27, 2)), None
def repart():
    rue(); v = voiture((.3, 1.6, 0), math.pi); pl = pluie_3d(260, graine=5, r=.0019, lum=.32); lampe((-1, -3, 4.5), (0, 3, .5), 640, '#6f93e6', 2.); par = parapluie((-.62, -.05, .5), (-1.15, .35, .3)); par.scale = (.8,)*3; lampe((-1.2, -1.7, 1.5), (-.25, -.2, .4), 46, '#9fbcff', .5); lampe((.9, -1.2, 1.0), (-.3, -.3, .4), 16, '#ff9c4a', .3)
    r = lampe((0, 0, 0), (0, -5, -.5), 60, '#ff2a14', .25, 'SPOT', 110); r.parent = v; r.location = (0, 1.3, .55); r.rotation_euler = Vector((0, 3, -1.2)).to_track_quat('-Z', 'Y').to_euler(); vue((-.05, -3.5, .62), (0, 2.2, .82), 44, (-.5, -.05, .5), 2.8)
    def pose(i): v.location.y = 3.0+i*.22+i*i*.006; pl.location = (.03*(i % 5), 0, -.37*(i*3 % 7)/7); par.rotation_euler = (-1.15, .35, .3+.22*math.sin(i*.35)*math.exp(-i*.04))
    return .75, pose, seq((0, 19, 2)), None
def malade(yeux_=1., haut=False):
    p = TOI12((.80, .28, .93), 0); p.orient = np.array([[0, 0, -1.], [.97, .24, 0], [.24, -.97, 0]] if haut else [[0, 0, -1.], [.56, .83, 0], [.83, -.56, 0]]); p.expression('neutre', clignement=yeux_); p.tourner('tete', x=.02, z=.06); p.bras('D', (-.24, -.05, .72), (0, -.12, -1), (.9, .35, 0), 'souple', (-.3, .6, -.3)); p.bras('G', (.24, -.05, .72), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_toi12(p, sim=False); return p
def masque_():
    cv, rv = hopital(); p = malade(haut=True); f, u, l = dt(p, (0, -1, 0)), dt(p, (0, 0, 1)), dt(p, (1, 0, 0)); c = pt(p, 0, .010, -.060); N = _N('masque'); N.b.inputs['Base Color'].default_value = rgb('#cfeff0'); N.b.inputs['Roughness'].default_value = .12; N.b.inputs['Alpha'].default_value = .30; N.b.inputs['Coat Weight'].default_value = 1; bu = matiere('bourrelet', '#8fd0cf', .35, 0, vernis=.4); el = argile('elastique', '#6fa9a4', .7, .2, 0)
    o = vide('masque', c); o.rotation_euler = Matrix((l, -f, u)).transposed().to_euler(); o.scale = (1.28, 1.05, 1.22); R = lambda a: (.031*math.sin(a)*(1-.28*math.cos(a)), .0+.010*abs(math.sin(a)), .043*math.cos(a)-.004); V, Fa = [], []
    for j in range(9):
        t = j/8
        for i in range(48): x, y, z = R(i*2*math.pi/48); k = math.cos(t*1.45); V.append((x*k, y*k-.043*math.sin(t*1.5), z*k-.004*t))
    Fa = [[j*48+i, j*48+(i+1) % 48, (j+1)*48+(i+1) % 48, (j+1)*48+i] for j in range(8) for i in range(48)]; maillage('coque', V, Fa, N.m, o); balayage('bord', [R(a) for a in np.linspace(0, 6.2832, 60)], .0042, bu, o, 10); tb = lisser_pts([tuple(c+f*.044), tuple(c+f*.085-u*.02), tuple(c+f*.075-u*.17+Vector((0, -.05, 0))), tuple(c-u*.42+Vector((0, -.16, -.02))), tuple(c-u*.60+Vector((0, -.42, -.25)))], 40); balayage('tuyau', tb, .0052, bu, None, 10)
    for s in (-1, 1): balayage('ela', lisser_pts([tuple(pt(p, s*.030, .016, -.052)), tuple(pt(p, s*.056, .035, -.046)), tuple(pt(p, s*.076, .075, -.030)), tuple(pt(p, s*.082, .115, -.020))], 20), .0026, el, None, 8)
    e = pt(p); lampe((-.9, -1.5, 1.7), e, 24, '#ffbf80', .4); lampe((-.2, 1.1, 2.3), e, 26, '#8fb4ff', .7); n = Vector((0, -.24, .97)).normalized(); q = e+Vector((.045, 0, 0)); vue(tuple(q+n*2.5), q, 128, c, 5.5); up = Vector((-1, 0, 0)); bpy.context.scene.camera.rotation_euler = Matrix((up.cross(n), up, n)).transposed().to_euler()
    def pose(i): z = 1+.022*math.sin(i*.55); cv.scale = rv.scale = (1, 1, z); N.b.inputs['Alpha'].default_value = .30+.14*max(0, math.sin(i*.55)); 
    return .55, pose, seq((0, 20, 3)), None
def trottoir():
    rue(); par = parapluie((.05, -.55, .47), (-1.25, .25, .5)); par.scale = (.85,)*3; [setattr(l.data, 'energy', l.data.energy*.25) for l in bpy.data.objects if l.type == 'LIGHT']; lampe((2.0, 6, 3.0), (0, 0, .3), 1500, '#ffb27a', .8); lampe((-2, -3, 4.5), (0, .5, .3), 420, '#8fb4ff', 2.); lampe((.7, -2.6, 1.3), (.05, -.5, .5), 55, '#ffc09a', .5); bpy.data.materials['fond'].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = rgb('#c98a70'); bpy.data.materials['fond'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .8; vue((.35, -4.0, 1.15), (.02, .3, .62), 50, (.05, -.55, .45), 3.2)
    def pose(i): par.rotation_euler = (-1.25, .25, .5+.10*math.sin(i*.5))
    return .55, pose, seq((0, 12, 2)), lambda: [par]
def malik_cle():
    couloir_h(); p = MALIK_JEUNE((-.05, .1, 0), .12); p.appui('G', .8); p.expression('triste', force=.8); p.bras('D', (-.16, -.36, 1.33), (.35, -.80, .10), (.55, .1, -.75), 'pince', (-.7, .35, -.6)); p.bras('G', (.27, -.02, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_malik_jeune(p); k, a = cle_en_main(p, rot=(0, 0, .1), lueur=.35); e = pt(p)
    lampe((-1.0, -2.0, 2.4), e, 58, '#8fb4ff', .8); lampe((1.0, -1.6, 1.7), e, 34, '#ffb070', .5); lampe((.7, 1.6, 2.3), e, 70, '#ffb877', .4, reflet=False); lampe(a+Vector((.1, -.6, .1)), a-Vector((0, 0, .05)), 1.2, '#cfe0ff', .1); vue((.12, -3.5, 1.52), (-.045, .1, 1.45), 104, e, 5)
    def pose(i): tx, tz, x, z = interp({0: (.24, -.10, -.08, -.2), 17: (.24, -.10, -.08, -.2), 20: (.18, -.05, .22, .02), 25: (.04, .22, .2, .0), 36: (.04, .24, .2, .0)}, i); k.rotation_euler = (0, .3*math.cos(i*.55)*math.exp(-i*.06), .1+.3*math.sin(i*.3)*math.exp(-i*.02)); jeu(p, 'triste', .9, cl(i, 10, 29), (tx, 0, tz), (x, z))
    return .55, pose, seq((0, 16, 2), (17, 25, 2), (10, 13, 1), (29, 32, 1)), lambda: [k, *tete(p, .19)]
def couloir_():
    couloir_h(); m = MAMAN_JEUNE((-.31, .0, 0), 1.10); q = MALIK_JEUNE((.31, .06, 0), -1.10); m.appui('G', .6); q.appui('D', .6); m.bras('D', (-.20, -.24, 1.06), (.6, -.4, .5), (0, .9, 0), 'crispee', (-.8, .3, -.5)); m.bras('G', (.10, -.27, 1.10), (-.7, -.3, .5), (0, .9, 0), 'crispee', (.8, .3, -.5))
    q.bras('D', (-.27, -.02, .88), (0, -.12, -1), (.9, .35, 0), 'souple', (-.3, .6, -.3)); q.bras('G', (.17, -.34, 1.18), (-.28, -.85, .05), (-.55, .1, -.75), 'pince', (.7, .4, -.6)); m.expression('triste', force=1.); q.expression('triste', force=.6); habiller_maman_jeune(m); habiller_malik_jeune(q); k, w = cle_en_main(q, 'L', rot=(0, 0, .2), lueur=.45)
    lampe((-1.1, -2.2, 2.3), (0, 0, 1.5), 62, '#8fb4ff', .8); lampe((1.1, -1.9, 1.9), (0, 0, 1.5), 40, '#ffb070', .5); lampe((0, 1.8, 2.3), (0, 0, 1.5), 60, '#ffb877', .5, reflet=False); lampe(w+Vector((0, -.7, .1)), w, 1.2, '#cfe0ff', .1); vue((.0, -4.0, 1.50), (0, 0, 1.33), 82, (0, -.05, 1.5), 5)
    def pose(i): b = parle(i, (8, 19), (24, 36)); jeu(q, 'triste', .5 if b > .1 else .75, cl(i, 6, 20), (.16, 0, -.05), (-.14, -.06), mouth_open=b); tx, z = interp({0: (.10, -.1), 7: (.10, -.1), 11: (-.10, .08), 27: (-.10, .08), 31: (.20, -.2), 38: (.24, -.2)}, i); jeu(m, 'triste', 1.1, cl(i, 13, 28), (tx, 0, .05), (.14, z))
    return .55, pose, seq((0, 7, 3), (6, 38, 2), (20, 23, 1)), lambda: [*tete(m), *tete(q)]
def front():
    cv, rv = hopital(False); p = malade(); fr = pt(p, 0, -.006, .052); q = MALIK_JEUNE((-1.25, .3, 0), math.pi/2); q.tourner('bassin', x=.62).tourner('buste', x=.62).tourner('tete', x=.10, z=-.10); q.expression('triste', force=.6, mouth_pursing=.6, clignement=1.)
    def bras_(): q.bras('D', q.loc((-.62, -.16, .86)), q.vers((.8, -.3, -.3)), (0, 0, -1), 'souple', (-.7, .3, .3)); q.bras('G', q.loc((-.30, .78, .90)), q.vers((.9, .1, -.3)), (0, 0, -1), 'souple', (.7, .3, .3))
    bras_(); q._squelette(); b = pt(q, 0, -.008, -.074); q.pos = q.pos+np.array(fr-b); print('decalage', np.array(fr-b).round(2)); bras_(); habiller_malik_jeune(q); e = pt(p); lampe((-1.4, -1.5, 2.0), fr, 24, '#8fb4ff', .6); lampe((1.1, -1.5, 2.0), fr, 58, '#ffb070', .6); lampe((.5, 1.1, 2.3), fr, 60, '#ffc890', .4, reflet=False); vue((-.10, -3.2, 1.50), fr+Vector((.02, 0, .10)), 84, e, 5.5)
    q.regard_ = (0, 0)
    def pose(i): z = 1+.018*math.sin(i*.5); cv.scale = rv.scale = (1, 1, z)
    return .5, pose, seq((0, 27, 5)), None
# ---------- ce soir
def vitre():
    chambre(); contre_jour(1300); h = TOI((.0, -.5, 0), .10); h.appui('G', .7); h.expression('triste', force=.8); h.bras('D', (-.12, -.30, 1.30), (.35, -.80, .10), (.55, .1, -.75), 'pince', (-.7, .35, -.6)); h.bras('G', (.27, -.02, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_toi(h); k, a = cle_en_main(h, rot=(0, 0, .1), lueur=.4); e = pt(h)
    N = _N('carreau'); N.b.inputs['Base Color'].default_value = rgb('#0c1830'); N.b.inputs['Roughness'].default_value = .03; N.b.inputs['Alpha'].default_value = .10; N.b.inputs['Coat Weight'].default_value = 1; Y = -1.12; boite((0, Y, 1.5), (1.3, .006, 1.6), N.m, None, 0); gv = vide('gv', (0, Y-.006, 1.48)); gouttes(.80, 1.10, 190, 6, gv, .0046); T = bois_use('chassis', '#a99a80', '#cbbd9f', 'z', .5, .1); [boite(q, t, T, None, .006) for q, t in (((-.345, Y, 1.5), (.07, .06, 1.7)), ((.375, Y, 1.5), (.07, .06, 1.7)))]
    lampe((-1.0, -2.6, 2.3), e, 62, '#86adff', .7, reflet=False); lampe((.9, -.95, 1.6), e, 9, '#ffab66', .3, reflet=False); lampe(a+Vector((0, -.45, .0)), a-Vector((0, 0, .05)), .9, '#cfe0ff', .1, reflet=False); vue((.05, -4.0, 1.53), (.0, -.5, 1.49), 112, e, 6)
    D = [boule((x, Y-.008, z), .0062, matiere('coule', '#cfe0ff', .05, 0, emission=.25, vernis=1), None, (.8, .5, 2.2)) for x, z in ((-.12, 1.95), (.17, 1.85), (.03, 2.1))]; Z = [d.location.z for d in D]
    def pose(i): [setattr(d.location, 'z', z-(.022+.006*j)*i) for j, (d, z) in enumerate(zip(D, Z))]; tx, z, x = interp({0: (.04, .02, .1), 9: (.04, .02, .1), 13: (.20, -.2, -.05), 27: (.24, -.22, -.06)}, i); jeu(h, 'triste', interp({0: (.7,), 27: (1.15,)}, i)[0], cl(i, 7, 20), (tx, 0, -.06), (x, z))
    return .55, pose, seq((0, 27, 2), (7, 10, 1)), None
def malik_parloir(cam):
    parloir(); bpy.data.materials['verre'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = rgb('#16242e'); bpy.data.materials['verre'].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .09; q = MALIK((.55, .10, -.48), -.95 if cam == 'large' else -1.05); q.bras('D', q.loc((.30, -.20, .76)), q.vers((-.7, -.5, -.05)), (0, 0, -1), ((.2, .3, .2),)*4, (-.6, .8, -.2)); q.bras('G', q.loc((.56, -.26, .76)), q.vers((-.8, -.3, -.05)), (0, 0, -1), ((.2, .3, .2),)*4, (.6, .8, -.2)); q.expression('triste', force=.6); q.tourner('buste', x=.10); habiller_malik(q); e = pt(q); T = bois_use('chaise', '#4a2a16', '#8f5c34', 'z', .4, .3)
    boite((-.62, .12, .47), (.44, .46, .05), T, None, .02); [balayage('ch', [(-.82, y, 0), (-.82, y, .5), (-.88, y, 1.12)], .024, T) for y in (-.08, .32)]; [boite((-.85-.03*(z-.7), .12, z), (.03, .42, .08), T, None, .012) for z in (.72, .90, 1.08)]
    lampe((-1.8, -2.2, 2.4), (-.6, .1, .8), 46, '#ffb46a', .7); lampe((1.6, -2.2, 2.5), e, 86, '#86a9f5', .9); lampe((0, .9, 2.65), (.3, 0, 1.3), 46, '#cfe0ff', .5, reflet=False); lampe((-.9, -1.3, 1.6), e, 18, '#ffab66', .4, reflet=False)
    if cam == 'large': vue((-1.9, -3.3, 1.66), (-.06, .1, 1.04), 49, e, 5)
    else: vue((-.62, -2.95, 1.34), e+Vector((-.01, 0, -.05)), 128, e, 6)
    return q
def parloir_vide():
    q = malik_parloir('large')
    def pose(i): tx, x, z = interp({0: (.0, -.1, .03), 11: (.0, -.1, .03), 15: (.06, -.1, -.14), 21: (.24, 0, -.2)}, i); jeu(q, 'triste', .7, cl(i, 9), (tx, 0, -.10), (x, z))
    return .7, pose, seq((9, 12, 1), (13, 20, 2)), lambda: tete(q)
def rien():
    q = malik_parloir('gros')
    def pose(i): tx, tz, x, z, f, s = interp({0: (.24, .1, 0, -.22, .9, 0), 8: (.24, .1, 0, -.22, .9, 0), 11: (.16, .1, .04, .02, .9, 0), 15: (.02, .14, .06, .02, .8, 0), 20: (.02, .14, .06, .02, .55, .3), 27: (.03, .14, .06, .02, .5, .34)}, i); jeu(q, 'triste', f, cl(i, 5, 17), (tx, 0, tz), (x, z), mouth_corner_puller=s)
    return .7, pose, seq((5, 8, 1), (9, 15, 1), (17, 23, 1)), None
def veille():
    T = bois_use('chevet', '#3a2012', '#7d5030', 'x', .4, .3); boite((0, 0, -.03), (1.4, 1.2, .06), T, None, .01); o, m = telephone(ecran('veille'), (.0, 0, .0092), (-math.pi/2, 0, .10)); im2 = image_mat('notif', ecran('notif'), 1.15, .08, .6); e = [c for c in o.children if c.name.startswith('ecran')][0]; k = cle((-.060, -.012, .010), (-math.pi/2, 0, 0), .155, lueur=.4); k.rotation_euler = (math.pi/2, 0, 2.7); k.rotation_euler = (-math.pi/2+math.pi, 0, .35)
    b = argile('faience', '#ded5c0', .2, .2, 0, vernis=.8); boite((.10, .10, .008), (.10, .13, .016), argile('livre', '#6b3a34', .8, .3, 0), None, .003, (0, 0, -.25)); lampe((-.45, .35, .5), (0, 0, 0), 1.9, '#ffa550', .12); lampe((.4, -.5, .7), (0, 0, 0), 1.5, '#7f9fff', .3); lampe((-.12, -.10, .25), (-.07, 0, 0), .10, '#cfe0ff', .04); g = lampe((0, 0, .10), (0, 0, .3), 0, '#a9c4ff', .08, reflet=False); vue((.0, -.20, .44), (-.004, .0, 0), 58, (0, 0, .01), 7); L0 = o.location.copy()
    def pose(i):
        on = i >= 19; e.data.materials[0] = im2 if on else m; v = (i >= 19) and (i % 6 < 5) and i < 36; o.location = L0+Vector((.0012*(-1)**i*v, .0006*(-1)**(i//2)*v, 0)); o.rotation_euler = (-math.pi/2, 0, .10+.006*(-1)**i*v+(.018 if i > 24 else .009 if i > 20 else 0)); k.location = (-.060+.0005*(-1)**i*v, -.012, .010); g.data.energy = .5*on
    return .45, pose, [0, *range(19, 37)], None
def deux():
    rue(); bpy.data.objects.remove(bpy.data.objects['pluie']) if 'pluie' in bpy.data.objects else None; p = TOI((-.21, -.4, 0), .32); q = INES((.20, -.44, 0), -.22); bras_ballants(p); bras_ballants(q); p.expression('sourire', force=.9); q.expression('sourire', force=1.); p.tourner('tete', y=-.10, z=.10); q.tourner('tete', y=.14, z=-.05); habiller_toi(p); habiller_ines(q); e = (pt(p)+pt(q))/2
    lampe((-1.4, -2.4, 2.3), e, 58, '#ffe0c0', .8); lampe((1.5, -2.0, 2.1), e, 44, '#ffc898', .7); lampe((.6, 1.0, 2.6), e, 90, '#86a9ff', .5, reflet=False); g = random.Random(6)
    for j in range(3): balayage('fil', [(x, 1.6+j*.9, 2.55+.12*j-.22*math.cos(x*1.3)) for x in np.linspace(-1.6, 1.6, 24)], .005, argile('fil', '#111317', .6, 0, 0)); [boule((x, 1.6+j*.9, 2.51+.12*j-.22*math.cos(x*1.3)), .028, matiere('guir', '#ffb858', .5, 0, emission=9)) for x in np.linspace(-1.5, 1.5, 10)]
    return p, q, e
def ines():
    p, q, e = deux(); vue((.0, -3.8, 1.60), e+Vector((0, 0, -.10)), 104, e, 3.2)
    def pose(i): x, tz, ty, f = interp({0: (.0, -.02, .10, .8), 9: (.0, -.02, .10, .8), 12: (-.30, -.02, .12, 1.), 16: (-.26, -.34, .16, 1.15), 28: (-.26, -.36, .16, 1.15), 37: (-.26, -.34, .14, 1.)}, i); jeu(q, 'sourire', f, cl(i, 6, 24), (.02+.02*math.sin(i*.7)*(16 < i < 28), ty, tz), (x, .02)); x, tz, f = interp({0: (.0, .10, .6), 17: (.0, .10, .6), 20: (.30, .12, .8), 25: (.24, .40, 1.), 37: (.24, .40, 1.)}, i); jeu(p, 'sourire', f, cl(i, 14, 30), (.03, -.08, tz), (x, -.02))
    return .5, pose, seq((0, 9, 3), (9, 16, 1), (18, 26, 2), (30, 33, 1)), lambda: [*tete(p), *tete(q)]
def message():
    chambre(couloir=False, tapis=True); h = TOI((0, -.62, 0), math.pi); d = lambda *v: h.vers(v); h.expression('neutre'); h.bras('D', h.loc((.075, -.13, 1.135)), d(-.42, .72, .50), d(-.30, -.45, .84), ((.06, .10, .06), (.08, .14, .08), (.10, .18, .1), (.14, .22, .12)), (-.8, .3, -.6)); h.bras('G', (.27, -.03, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); h.mains['pouceR'] = .25; habiller_toi(h)
    for e in h.objets:
        if e.name.startswith(('cheveux', 'cils', 'sourcils')): e.hide_render = True
    c0 = (h.point('wrist.R')*.25+h.point('finger3-1.R')*.75); n = Vector((0, -.50, .87)).normalized(); u = Vector((0, .87, .50)); o, m = telephone(ecran('msg1'), tuple(c0+n*.072+u*.050+Vector((-.012, 0, 0))), (0, 0, 0), 1.); o.rotation_euler = Matrix((Vector((1, 0, 0)), -n, u)).transposed().to_euler(); o.scale = (1.12,)*3; m2 = image_mat('msg2', ecran('msg2'), 1., .08, .6); e = [c for c in o.children if c.name.startswith('ecran')][0]; c = o.location
    lampe((-.5, -.5, 1.9), c, 3.0, '#ffb068', .2); lampe((.6, -.1, 1.7), c, 2.2, '#7f9fff', .2); lampe((-1.2, 1.2, 2.4), (0, .4, 0), 60, '#7f9fff', .8); vue(tuple(c+n*.42-u*.02), c+Vector((.0, 0, .0)), 62, c, 8)
    def pose(i): e.data.materials[0] = m2 if i >= 36 else m; o.rotation_euler.y = .006*math.sin(i*1.3)
    return .45, pose, [0, 12, 24, 36], None
def pere():
    im = Image.open(os.path.join(PHO, 'pere.png')).convert('RGB'); T = bois_use('table_p', '#3a2012', '#7d5030', 'x', .4, .3); boite((0, 0, -.03), (1.4, 1.4, .06), T, None, .01); o = vide('photo', (0, 0, .004), None, (-math.pi/2, 0, .05)); boite((0, .001, 0), (.124, .0016, .190), argile('papier_ph', '#e9e0cb', .5, .2, 0), o, .001); plan_image('image', .108, .162, image_mat('pere_ph', im.crop((0, int(im.height*.06), im.width, int(im.height*.06+im.width*1.5))), 0, .22, .5), o, (0, -.0004, .006)); boite((.05, -.0014, .088), (.05, .0014, .012), argile('ruban', '#101114', .5, .2, 0), o, 0, (0, .78, 0))
    lampe((-.35, .3, .5), (0, 0, 0), 2.0, '#ffb068', .15); lampe((.4, -.4, .6), (0, 0, 0), 1.9, '#8fb0ff', .3); f = lampe((-.4, 0, .25), (0, 0, 0), 0, '#ffffff', .05, reflet=True); vue((.0, -.10, .40), (.0, .012, 0), 74, (0, 0, 0), 8)
    def pose(i): o.rotation_euler = (-math.pi/2, 0, .05)
    return .5, pose, [0], None
def fin_():
    ex = main_cle(); h, k, a_ = S.main_cle.h, S.main_cle.k, S.main_cle.a; vise(bpy.context.scene.camera, (.08, -4.0, 1.42), (-.085, -.62, 1.50), 128, (-.1, -.75, 1.6), 6); lampe((.10, -1.02, 1.12), pt(h), 2.6, '#9fc2ff', .12, reflet=True)
    for l in bpy.data.objects:
        if l.type == 'LIGHT' and l.data.type == 'SPOT' and l.data.energy > 1500: l.data.energy *= .55
    def pose(i): x, z, o, b, tx, f = interp({0: (.14, -.26, .2, .05, .14, .8), 2: (.14, -.26, .3, .08, .14, .9), 4: (.03, .02, .8, .2, .05, 1.), 7: (.02, .02, .95, .24, .03, 1.05), 14: (.02, .02, .95, .24, .03, 1.05)}, i); k.rotation_euler = (0, .25*math.cos(i*.6)*math.exp(-i*.15), .1); jeu(h, 'peur', f, 0, (tx, 0, -.02), (x, z), mouth_open=b, **yo(o))
    return ex, pose, seq((0, 9, 1)), None
# ---------- les deux photos de l'histoire, calculées une fois
def photo_ines(): p, q, e = deux(); f = pt(q); vue(tuple(f+Vector((-.10, -2.6, 0))), f+Vector((0, 0, -.03)), 116, f, 4); return .5, lambda i: jeu(q, 'sourire', 1.1, 0, (0, .08, .0), (0, .02)), [0], None
def photo_pere():
    boite((0, 2.4, 1.6), (8, .1, 6), matiere('ciel_p', '#8aa5b5', .9, .3, 2, emission=.35), None, 0); g = random.Random(3); [boule((g.uniform(-1.4, 1.4), 2.1, g.uniform(.6, 2.4)), g.uniform(.10, .22), matiere('feuille%d' % (i % 3), ('#5a7a4a', '#7a8a4a', '#48683f')[i % 3], .8, .3), None) for i in range(26)]
    h = PERE((0, 0, 0), .12); h.expression('sourire', force=1.); h.bras('D', (-.17, -.24, 1.22), **POING_P); h.bras('G', (.27, -.03, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_pere(h); par = ombrelle(h, (-.22, -.16)); e = pt(h); lampe((-1.4, -2.2, 2.0), e, 95, '#fff0dc', 1.); lampe((1.4, -1.8, 1.7), e, 70, '#ffe0b8', .8); lampe((.5, .9, 2.2), e, 50, '#ffd9a0', .5, reflet=False); vue(tuple(e+Vector((.05, -3.2, -.02))), e+Vector((-.01, 0, -.02)), 128, e, 5); return .5, lambda i: jeu(h, 'sourire', 1.1, 0, (0, -.05, -.02), (0, .02)), [0], None
F = dict(derriere_barreaux=derriere_barreaux, cle_gros=cle_gros, maman_porte=maman_porte, assise=assise, paume=paume, promet=promet, pasles=pasles, toi_gros=toi_gros, raconte=raconte, enfant=enfant_, souffle=souffle, levres=levres, appel=appel, crochet=crochet, arriere=arriere, compteur=compteur_, homme=homme, visage=visage, derriere=derriere, repart=repart, masque=masque_, trottoir=trottoir, malik_cle=malik_cle, couloir=couloir_, front=front, vitre=vitre, parloir_vide=parloir_vide, rien=rien, veille=veille, ines=ines, message=message, pere=pere, fin=fin_, photo_ines=photo_ines, photo_pere=photo_pere)
A.F = F
if __name__ == '__main__':
    if sys.argv[1] == 'rendre': _, _, nom, D, l, h, e = sys.argv; rendre_plan(nom, D, int(l), int(h), int(e))
    else:
        _, _, nom, I, s, l, h, e = sys.argv; vider(); t = time.time(); ex, pose, U, zo = F[nom]()
        for i in I.split(','):
            pose(int(i)); print('construit', nom, i, round(time.time()-t))
            if zo: print('zone', [round(q, 2) for q in cadre_ecran(zo())])
            rendre(s.replace('#', i), int(l), int(h), int(e), exposition=ex, rebonds=4); bpy.context.scene.render.use_border = False; print('fini', nom, i, round(time.time()-t), flush=True)
