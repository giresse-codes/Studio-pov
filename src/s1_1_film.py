"""Série 1, partie 1 : tous les plans du film, avec de vrais humains. Reprise possible après une coupure.
  s1_1_film.py rendre <plan> <dossier> <l> <h> <éch>      s1_1_film.py voir <plan> <pose> <sortie> <l> <h> <éch>
Chaque plan rend une image complète, puis seulement la zone qui bouge (visage, clé, main)."""
import json, gc
from s1_1h import *
import s1_1h as S
from s1_lieux import *
from s1_personnages import *   # après s1_lieux, qui apporte les anciens TOI, MAMAN, MALIK
from s1_1_temps import poses, PLANS
def seq(*t): return sorted({0, *[i for a, b, k in t for i in range(a, b, k)]})
def cl(i, *D):
    for d in D:
        if i in (d, d+1, d+2): return (.55, 1., .5)[i-d]
    return 0.
def jeu(h, expr, force=1., clig=0., t=(0, 0, 0), r=(0, 0), **k):
    """Expression, tête et regard d'une pose ; les vêtements simulés restent en place."""
    for q in ('left', 'right'):
        if clig and f'eye_{q}_opened_up' in k: k[f'eye_{q}_opened_up'] *= 1-clig
    h.expression(expr, force=force, clignement=clig, **k); h.tourner('tete', *t).regard(*r); h.rejouer()
def yx(v): return dict(eye_left_opened_up=v, eye_right_opened_up=v)
def tete(h, r=.155): e = (h.yeux[0].location+h.yeux[1].location)/2; return [e+Vector((a*r, b*r*.9, c)) for a in (-1, 1) for b in (-1, 1) for c in (-.17, .20)]
def lumiere_chambre(f=1.): fenetre_pluie(2300, cible=(-.55, 2, 2.7), k=.42); contre_jour(1700); lampe((-1.9, -2.8, 2.3), (-.1, -.3, 1.4), 110*f, '#86adff', .9); lampe((1.6, -1.9, 1.75), (0, -.3, 1.4), 46*f, '#ffab66', .55); lampe((.9, .7, 2.4), (-.1, -.2, 1.6), 40*f, '#ff9c4a', .35, reflet=False)
def bras_ballants(h): h.bras('D', (-.27, -.03, .87), (0, -.12, -1), (.9, .35, 0), 'souple', (-.3, .6, -.3)); h.bras('G', (.27, -.03, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3))

def ouverture(n, U):
    ex, pose, _ = getattr(S, 'anim_'+n)(); return ex, pose, U
def a(): return *ouverture('a', seq((0, 10, 2), (10, 15, 1), (16, 28, 2))), None
def b(): r = ouverture('b', seq((0, 7, 2), (7, 11, 1), (12, 17, 2), (17, 23, 1), (24, 27, 2))); return *r, lambda: [S.main_cle.k, *tete(S.main_cle.h, .18)]
def c(): return *ouverture('c', [0, 1, 2, 3, 4, 5, 6, 8, 10]), None

def dort():
    chambre_maman(); m = MAMAN((1.03, .28, .93), 0); m.orient = np.array([[0, 0, -1.], [.56, .83, 0], [.83, -.56, 0]]); m.expression('neutre', clignement=1.); m.tourner('tete', x=.05, z=-.10); bras_ballants(m)
    m.construire(dict(p=H.pull('#46617a', '#58758f', col=-.014, typ='toile')), peau=('#65402c', '#6a3230'), iris=('#24120a', '#573017'), cheveux=dict(sourcils='#2c2725', coul='#74757b', melange='#38373a', style='chignon', n=13000, haut=.42, chignon=.036), graine=5, sim=False)
    cv, rv = bpy.data.objects['couverture'], bpy.data.objects['revers']; cv.location.x = rv.location.x = -.20
    lampe((-1.32, .55, 1.32), (-.5, .2, .9), 22, '#ffa550', .14, 'POINT', reflet=False); lampe((-1.5, -1.3, 2.0), (-.5, .2, .9), 30, '#ffb468', .6); lampe((1.2, -1.8, 2.2), (-.3, .3, .8), 46, '#7f9fff', 1.); camera((-.42, -3.3, 1.75), (-.55, .28, 1.02), 78, net=(-.5, .1, 1.), ouverture=4)
    def pose(i): z = 1+.012*math.sin(i*.42); cv.scale = rv.scale = (1, 1, z)
    return .55, pose, seq((0, 16, 4)), lambda: [cv, rv]
def cellule_():
    cellule(); p = MALIK((.12, .98, 0), -.10); p.asseoir(.55, .40); p.tourner('buste', x=.30); p.expression('triste', force=.7); p.tourner('tete', x=.12, z=-.34); p.regard(-.3, .12)
    p.bras('D', (-.075, -.50, .74), (.62, -.55, -.55), (.55, .75, -.3), ((.35, .45, .3),)*4, (-1, .2, -.1)); p.bras('G', (.075, -.52, .76), (-.62, -.50, -.55), (-.55, .75, -.3), ((.45, .5, .3),)*4, (1, .2, -.1)); habiller_malik(p); barreaux(-.95, -1.655, 1.5)
    lampe((.62, 1.3, 2.75), (-.1, .3, .7), 330, '#8fb4ff', .12, 'SPOT', 62, reflet=False); lampe((-1.2, -2.0, 2.4), (0, .7, 1.1), 74, '#7f9fe0', .9); lampe((1.2, -.6, 1.4), (.1, .7, 1.1), 40, '#ff9c4a', .4); lampe((-.9, .7, 2.6), (-.6, 1.5, 1.8), 11, '#ffc078', .25, reflet=False)
    poussiere((.2, .5, 1.7), (1, .8, 1.4), 24, .0014, coul='#cfe0ff'); camera((.05, -4.2, 1.42), (-.06, .5, 1.17), 62, net=(.1, .6, 1.3), ouverture=3)
    def pose(i): x, z, tx, tz = interp({0: (-.3, .12, .12, -.34), 19: (-.3, .12, .12, -.34), 22: (0, -.2, .14, -.3), 26: (0, -.22, .30, -.05), 48: (0, -.22, .32, -.04)}, i); jeu(p, 'triste', .7, cl(i, 12, 36), (tx, 0, tz), (x, z))
    return .75, pose, seq((12, 15, 1), (19, 28, 2), (36, 39, 1)), lambda: tete(p, .2)
def cherche():
    chambre(); lumiere_chambre(); carton((-1.0, .75, 0), .1); p = TOI((-.02, -.2, 0), -.14); p.appui('G', .8); p.expression('triste', force=.35); p.tourner('tete', x=.22, z=.05); p.regard(0, -.25)
    o = cadre(tuple(p.monde((0, -.40, 1.235))), .25, .31, 0, '#c98f4a', ((-.045, 1.), (.045, .85))); o.rotation_euler = (-.20, 0, -.14); p.bras('D', (-.185, -.32, 1.12), (.40, -.62, .55), (.95, .1, .1), ((.3, .5, .35),)*4, (-.8, .3, -.6)); p.bras('G', (.185, -.32, 1.12), (-.40, -.62, .55), (-.95, .1, .1), ((.3, .5, .35),)*4, (.8, .3, -.6)); habiller_toi(p)
    lampe((.0, -1.0, .95), (-.05, -.3, 1.5), 3, '#ffc078', .25, reflet=False); camera((.14, -4.1, 1.45), (-.02, -.2, 1.33), 98, net=(-.03, -.4, 1.5), ouverture=4)
    def pose(i): tx, tz, x, z = interp({0: (.22, .05, 0, -.22), 22: (.24, .02, 0, -.24), 24: (.2, .0, -.35, -.08), 29: (.08, -.50, -.30, -.1), 40: (.08, -.52, -.28, -.1)}, i); jeu(p, 'triste', .35 if i < 23 else .2, cl(i, 9, 26), (tx, 0, tz), (x, z))
    return .5, pose, seq((9, 12, 1), (22, 31, 1)), lambda: tete(p, .2)
def ouvre():
    chambre(); lumiere_chambre(.9); carton((.0, -.80, 0), .03, (.66, .50, .40)); p = TOI((.0, -.32, -.66), 0); p.tourner('buste', x=.30); p.expression('neutre'); p.tourner('tete', x=.12)
    for q, g in (('D', -1), ('G', 1)): p.bras(q, p.loc((g*.29, -.70, .475)), (g*.10, -.95, -.30), (-g*.1, .3, -1), ((.15, .35, .25), (.18, .38, .26), (.22, .4, .28), (.28, .42, .3)), (g*.9, .3, 0))
    habiller_toi(p); lampe((.0, -.85, .5), (0, -.45, 1.0), 3.2, '#ffb868', .25, reflet=False); camera((.05, -3.4, 1.55), (0, -.55, .72), 74, net=(0, -.6, .85), ouverture=4)
    def pose(i): tx, tz, x, z = interp({0: (.0, .0, 0, -.18), 6: (.22, 0, 0, -.22), 13: (.24, -.10, -.18, -.2), 21: (.26, .12, .18, -.2), 33: (.28, 0, 0, -.22)}, i); jeu(p, 'peur', .25, cl(i, 9), (tx, 0, tz), (x, z))
    return .5, pose, seq((2, 9, 2), (9, 12, 1), (14, 23, 3), (27, 33, 5)), lambda: tete(p, .22)
def revele():
    def pose(i): vider(); S.bpy.data.orphans_purge(do_recursive=True); return revelation(1., interp({0: (-2.7,), 5: (-2.7,), 13: (.2,), 17: (1.,), 60: (1.,)}, i)[0], sim=False)
    return None, pose, [0, 6, 8, 10, 11, 12, 13, 15, 17], None
def vise(c, p, q, f, net, ouv):
    c.location = p; c.rotation_euler = (Vector(q)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = f; c.data.dof.focus_distance = (Vector(net)-Vector(p)).length; c.data.dof.aperture_fstop = ouv
def connais():
    ex = main_cle(); h, k, a_ = S.main_cle.h, S.main_cle.k, S.main_cle.a; vise(bpy.context.scene.camera, (.22, -3.6, 1.44), (a_.x+.055, -.7, 1.475), 172, (0, -.80, 1.5), 8)
    def pose(i): k.rotation_euler = (.03*math.sin(i*.5), .16*math.cos(i*.55)*math.exp(-i*.05), .1+.3*math.sin(i*.3)); f, o, m = interp({0: (.45, .1, .02), 12: (.45, .1, .02), 16: (.95, .7, .2), 26: (.9, .65, .18)}, i); jeu(h, 'peur', f, cl(i, 9), (.14, 0, -.12), (-.10, -.2), mouth_open=m, **yx(o))
    return ex, pose, seq((0, 9, 3), (9, 17, 1), (19, 26, 3)), lambda: [k, *tete(h, .18)]
def phares_fuite(nom):
    import s1_lieux; rue()
    if nom == 'phares':
        v = voiture((.25, 3.4, 0), 0); pl = pluie_3d(260, r=.0019, lum=.32); lampe((-1, -3, 4.5), (0, 3, .5), 700, '#6f93e6', 2.)
        for s in (-1, 1): l = lampe((0, 0, 0), (0, -5, -.4), 420, '#ffe2ad', .06, 'SPOT', 50, reflet=False); l.parent = v; l.location = (s*.4, -1.25, .5); l.rotation_euler = (Vector((s*.1, -4, -.45))).to_track_quat('-Z', 'Y').to_euler()
        for x in (-.36, .02): balayage('essuie', [(x, -.52, .82), (x+.3, -.36, 1.05)], .012, argile('es', '#08090b', .5, 0, 0), v, 8)
        camera((-.3, -3.3, .95), (.1, 2.2, .92), 46, net=(.2, 1.4, .6), ouverture=2.6)
        def pose(i): v.location.y = 5.2-i*.115; v.location.x = .3-.002*i; v.rotation_euler = (0, .006*math.sin(i*2.1), .012*math.sin(i*.5)); pl.location = (.03*(i % 5), 0, -.37*(i*3 % 7)/7)
        return .75, pose, seq((0, 31, 2)), None
    v = voiture((.3, 1.6, 0), math.pi); pl = pluie_3d(260, graine=5, r=.0019, lum=.32); lampe((-1, -3, 4.5), (0, 3, .5), 700, '#6f93e6', 2.); parapluie((-.62, .35, .5), (-1.15, .35, .3)).scale = (.8,)*3; lampe((-1.4, -1., 1.6), (-.45, .7, .4), 50, '#9fbcff', .5)
    r = lampe((0, 0, 0), (0, -5, -.5), 60, '#ff2a14', .25, 'SPOT', 110); r.parent = v; r.location = (0, 1.3, .55); r.rotation_euler = Vector((0, 3, -1.2)).to_track_quat('-Z', 'Y').to_euler(); camera((-.15, -3.6, 1.05), (0, 2.2, .78), 46, net=(-.4, -.4, .5), ouverture=2.6)
    def pose(i): v.location.y = 1.9+i*.13+i*i*.0022; pl.location = (.03*(i % 5), 0, -.37*(i*3 % 7)/7)
    return .75, pose, seq((0, 36, 2)), None
def commi(cam, bas=0.):   # bas : assis derrière le comptoir (jambes cachées)
    commissariat(); p = MALIK_JEUNE((0, -.42, -bas), 0); p.tourner('buste', x=.12); p.expression('triste', force=.6); p.regard(0, 0)
    p.bras('D', p.loc((-.20, -.86, .835)), (.35, -.93, -.05), (.1, 0, -1), ((.12, .2, .12),)*4, (-.9, .3, -.1)); p.bras('G', p.loc((.20, -.86, .835)), (-.35, -.93, -.05), (-.1, 0, -1), ((.12, .2, .12),)*4, (.9, .3, -.1)); habiller_malik_jeune(p)
    lampe((.46, -1.05, 1.08), (.05, -.5, 1.5), 9, '#ffb35c', .12, 'POINT', reflet=False); lampe((1.4, -2.3, 2.1), (0, -.4, 1.5), 58, '#ffb068', .6); lampe((-1.7, -2.1, 2.5), (0, -.4, 1.5), 85, '#7ea2f0', .9); lampe((-.8, 1.2, 2.9), (0, -.4, 1.6), 46, '#8fb4ff', .4, reflet=False); g = lampe((-2.4, .8, 2.4), (.4, 1.6, 1.9), 0, '#2f62ff', .3, reflet=False); camera(*cam[0], **cam[1]); return p, g
def police():
    p, g = commi((((.1, -4.2, 1.42), (.02, -.3, 1.12), 88), dict(net=(0, -.6, 1.3), ouverture=4)), .34)
    def pose(i): g.data.energy = 60*max(0, math.sin(i*.52))**3; tx, tz, x, z = interp({0: (.02, -.22, -.25, -.05), 13: (.02, -.22, -.25, -.05), 17: (.26, 0, 0, -.2), 33: (.27, 0, 0, -.2), 37: (.02, 0, 0, .02), 49: (.0, 0, 0, .02)}, i); jeu(p, 'triste', .65, cl(i, 25), (tx, 0, tz), (x, z))
    return .7, pose, seq((0, 13, 6), (13, 19, 2), (22, 28, 1), (32, 39, 2), (43, 49, 5)), None
def moi():
    p, g = commi((((.05, -3.0, 1.62), (.0, -.6, 1.575), 165), dict(net=(0, -.62, 1.65), ouverture=7)))
    def pose(i): m = {7: .22, 8: .16, 9: .06, 10: .24, 12: .18, 14: .3, 15: .34, 16: .22, 17: .1}.get(i, .02); jeu(p, 'triste', .8, cl(i, 19), (.03, .02, .0), (0, .0), mouth_open=m)
    return .7, pose, [0, 7, 8, 9, 10, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22], lambda: tete(p, .19)
def fleuve():
    onde = eau(); k = cle((0, 0, 0), (0, 0, 0), 1.25, lueur=.4); lampe((-1.4, -1.5, 3.2), (0, .1, .6), 95, '#8fb0ff', .5); lampe((1.5, -.8, 1.4), (0, .1, .6), 34, '#ffa04a', .4); lampe((-2, 5, 3.4), (0, .4, 0), 190, '#9fbcff', .7); bl = lampe((0, .1, .3), (0, .15, 0), 3, '#2f7dff', .1, 'POINT', reflet=False)
    camera((0, -2.7, 1.25), (0, .5, .62), 46, net=(0, .15, .5), ouverture=2.6); ec = [boule((.02, .15, -1), .016, matiere('goutte', '#a9c6ff', .1, 0, emission=.8)) for _ in range(14)]
    def pose(i):
        a_ = min(i, 30); z = 2.0-.0021*a_*a_+(.0 if i < 30 else -.3*(i-29)); k.location = (.02, .15, z); k.rotation_euler = (a_*.13, a_*.21, a_*.17); bl.location = (.02, .0, max(.15, z-.25)); bl.data.energy = 3 if i < 31 else 0; u = (i-28)/12; onde(max(0, u))
        for j, e in enumerate(ec): e.location = (.02+u*.9*math.cos(j*2.4)*(.4+.05*j), .15+u*.9*math.sin(j*2.4)*(.4+.05*j), max(-1, u*(2.2+.12*j)-4.9*u*u)) if u > 0 else (0, 0, -1)
    return .7, pose, seq((0, 37, 2), (28, 34, 1)), None
def doute():
    ex = main_cle(); h, k, a_ = S.main_cle.h, S.main_cle.k, S.main_cle.a; vise(bpy.context.scene.camera, (-.95, -3.5, 1.60), (-.10, -.62, 1.45), 135, (-.1, -.75, 1.58), 7)
    def pose(i): k.rotation_euler = (0, .1*math.cos(i*.5)*math.exp(-i*.07), .15+.12*math.sin(i*.3)); tx, tz, x, z, f = interp({0: (.13, -.14, -.05, -.2, .4), 9: (.13, -.14, -.05, -.2, .4), 12: (.10, -.12, .28, .02, .2), 16: (.0, .12, .2, .03, .2), 22: (0, .14, .2, .03, .2)}, i); jeu(h, 'peur' if i < 11 else 'colere', f if i < 11 else .35, cl(i, 9), (tx, 0, tz), (x, z))
    return ex, pose, seq((0, 9, 3), (9, 17, 1)), lambda: [k, *tete(h, .19)]
# ---------- la lettre, par tes yeux
SL = .45
def mains_lettre(q):
    chambre(couloir=False, tapis=True); o, plier = lettre(True); o.scale = (SL,)*3; o.location = (0, .02, 1.24); o.rotation_euler = (.62, 0, .03); plier(q); h = TOI((0, -.62, -.06), math.pi); h.tourner('buste', x=.06); d = lambda *v: h.vers(v); c1 = ((.30, .42, .28), (.32, .44, .3), (.36, .46, .3), (.42, .5, .3))
    for n, g in (('D', 1), ('G', -1)): h.bras(n, h.loc((g*.200, -.215, 1.135)), d(-g*.48, .80, .42), d(-g*.55, -.35, .80), c1, (-g*.9, .2, -.5))
    h.expression('neutre'); habiller_toi(h)
    for e in h.objets:
        if e.name.startswith(('cheveux', 'cils', 'sourcils')): e.hide_render = True
    lampe((-.35, -.30, 2.15), (0, .03, 1.24), 7.5, '#ffd9a4', .14); lampe((.65, -.3, 1.7), (0, 0, 1.24), 3.4, '#ff9c4a', .2); lampe((-.75, .4, 1.7), (0, .05, 1.24), 6, '#7f9fff', .3); lampe((-1.2, 1.2, 2.4), (0, .4, 0), 60, '#7f9fff', .8); return h, o, plier
def papier():
    h, o, plier = mains_lettre(0); camera((0, -.44, 1.76), (0, -.005, 1.222), 48, net=(0, 0, 1.24), ouverture=6)
    def pose(i): plier(interp({0: (.0,), 17: (0.,), 22: (.3,), 30: (.95,), 34: (1.,), 49: (1.,)}, i)[0])
    return .55, pose, [0, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 33], None
def phrase():
    h, o, plier = mains_lettre(1.); camera((.016, -.32, 1.62), (.012, .02, 1.243), 35, net=(0, .02, 1.24), ouverture=8)
    def pose(i): o.rotation_euler = (.62+.005*math.sin(i*1.7), .005*math.sin(i*2.3), .03)
    return .55, pose, [0, 6, 12, 18, 24, 30, 36, 42, 48], lambda: [o]
def gros_toi(f=1.):
    ex = choc()
    for q in [q for q in bpy.data.objects if q.name.startswith('refl')]: bpy.data.objects.remove(q)
    for l in bpy.data.objects:
        if l.type == 'LIGHT' and tuple(round(v, 1) for v in l.data.color)[2] > .9 and l.data.color[0] < .05: l.data.energy = 0
    c = bpy.context.scene.camera; c.data.lens = 188; return ex, S.choc.h
def relis():
    ex, p = gros_toi(); lampe((0, -1.25, 1.25), (0, -.75, 1.62), 1.7, '#ffdca8', .2)
    def pose(i): x = interp({0: (-.16,), 4: (.15,), 6: (-.16,), 12: (.16,), 14: (-.16,), 24: (.16,), 27: (0,), 39: (0,)}, i)[0]; z, o, m, f = interp({0: (-.16, .1, .03, .5), 24: (-.24, .1, .03, .6), 28: (-.02, .8, .2, 1.), 39: (-.02, .7, .18, 1.)}, i); jeu(p, 'peur', f, cl(i, 25), (.07, .02, .02), (x, z), mouth_open=m, **yx(o))
    return ex, pose, seq((0, 25, 2), (25, 30, 1), (34, 35, 1)), None
def noel_():
    noel(); m = MAMAN((-.60, .92, -.36), .30); p = TOI((.62, .92, -.44), -.30)
    for h, x in ((m, -.60), (p, .62)):
        h.tourner('buste', x=.10)
        for n, g in (('D', -1), ('G', 1)): h.bras(n, h.loc((x+g*.17, .50, .865)), h.vers((-g*.45, -.9, -.03)), h.vers((-g*.1, 0, -1)), ((.12, .2, .12),)*4, (g*.8, .4, -.2))
        h.expression('triste', force=.8)
    m.tourner('tete', x=.2, z=.2); p.tourner('tete', x=.14, z=-.25); m.regard(.1, -.2); p.regard(-.2, -.1); habiller_maman(m); habiller_toi(p)
    lampe((-1.8, -2.4, 2.7), (0, .4, 1.1), 88, '#7f9fff', 1.1); lampe((.1, -.2, 2.9), (0, -.35, .8), 40, '#ffb868', .2, 'SPOT', 42); lampe((1.7, -1.3, 2.), (0, .6, 1.2), 40, '#ffa552', .6); camera((0, -4.5, 2.05), (0, .15, 1.02), 55, net=(0, .5, 1.1), ouverture=4)
    fl = [o for o in bpy.data.objects if o.name.startswith('Sphere') and o.data.materials and o.data.materials[0].name.startswith('flamme')]
    def pose(i):
        for j, f in enumerate(fl): f.scale = (1, 1, 2+.35*math.sin(i*2.1+j)); f.rotation_euler = (0, .12*math.sin(i*1.3+j*2), 0)
        tx, tz, x, z = interp({0: (.24, .16, .05, -.2), 16: (.24, .16, .05, -.2), 21: (.10, .42, .2, -.02), 43: (.10, .42, .2, -.02)}, i); jeu(m, 'triste', .85, cl(i, 14), (tx, 0, tz), (x, z)); tx, tz, x, z = interp({0: (.12, -.30, -.2, -.05), 25: (.12, -.30, -.2, -.05), 29: (.26, -.08, 0, -.2), 43: (.26, -.08, 0, -.2)}, i); jeu(p, 'triste', .7, cl(i, 26), (tx, 0, tz), (x, z))
    return .75, pose, seq((0, 13, 4), (14, 22, 1), (25, 30, 1), (34, 43, 4)), lambda: [*fl, *tete(m), *tete(p)]
def parloir_():
    parloir(); m = MAMAN((-.60, .10, -.34), 1.18); q = MALIK((.60, .10, -.48), -1.18); R3 = ((.06, .08, .06),)*4
    m.bras('G', m.loc((-.045, .06, 1.06)), m.vers((.12, 0, 1)), m.vers((1, 0, 0)), R3, (.2, .9, -.6)); m.bras('D', m.loc((-.36, -.20, .76)), m.vers((.95, .1, -.05)), (0, 0, -1), ((.12, .2, .12),)*4, (-.6, .8, -.2))
    q.bras('D', q.loc((.045, .06, 1.06)), q.vers((-.12, 0, 1)), q.vers((-1, 0, 0)), R3, (-.2, .9, -.6)); q.bras('G', q.loc((.36, -.20, .76)), q.vers((-.95, .1, -.05)), (0, 0, -1), ((.12, .2, .12),)*4, (.6, .8, -.2))
    m.expression('triste', force=.9); q.expression('triste', force=.6); m.tourner('tete', x=.0, z=.12); q.tourner('tete', x=.08, z=-.12); m.regard(.15, .08); q.regard(-.15, -.06); habiller_maman(m); habiller_malik(q)
    lampe((-1.8, -2.2, 2.4), (-.4, .1, 1.3), 76, '#ffb46a', .9); lampe((1.8, -2.2, 2.5), (.4, .1, 1.3), 90, '#86a9f5', .9); lampe((0, .9, 2.65), (0, 0, 1.3), 46, '#cfe0ff', .5, reflet=False); camera((0, -4.6, 1.42), (0, 0, 1.12), 58, net=(0, -.0, 1.2), ouverture=5)
    def pose(i): jeu(m, 'triste', interp({0: (.7,), 14: (.7,), 20: (1.1,), 35: (1.1,)}, i)[0], cl(i, 10), (0, 0, .12), (.15, .08)); jeu(q, 'triste', .6, cl(i, 21), interp({0: (.08, 0, -.12), 24: (.08, 0, -.12), 29: (.22, 0, -.08)}, i), (-.15, -.06 if i < 23 else -.2))
    return .7, pose, seq((10, 13, 1), (16, 21, 2), (21, 30, 2)), lambda: [*tete(m), *tete(q)]
def sort_():
    cellule(photo=False, lit=False); p = MALIK((0, .55, 0), 0); p.appui('G', .6); p.expression('triste', force=.6); d = vide('grille', (.62, -.25, 0)); mt = metal_use('barreau', '#5d656c', .4); [balayage('g', [(-x, 0, .05), (-x, 0, 2.6)], .024, mt, d, 14) for x in np.arange(0, 1.25, .2)]; [boite((-.6, 0, z), (1.26, .04, .07), mt, d, .01) for z in (.09, 1.1, 2.56)]
    for x in (-.68, .68): boite((x, -.25, 1.4), (.1, .12, 2.8), mt)
    for a_, b_ in ((-1.5, -.7), (.75, 1.5)): barreaux(-.25, a_, b_, .19, 2.8)
    bras_ballants(p); habiller_malik(p); sol = lampe((.1, -3.6, 3.4), (0, .5, 1.1), 700, '#ffb55e', .3, 'SPOT', 34, reflet=False); lampe((-1.3, .9, 2.8), (0, .5, 1.5), 40, '#86a9f5', .4, reflet=False); lampe((-1.6, -2.8, 2), (0, .5, 1.3), 44, '#86a9f5', 1.); camera((0, -4.6, 1.5), (0, .2, 1.22), 62, net=(0, .4, 1.5), ouverture=3.5)
    def pose(i): a_ = interp({0: (0,), 3: (0,), 13: (1.75,), 16: (1.65,), 25: (1.65,)}, i)[0]; d.rotation_euler = (0, 0, a_); sol.data.energy = 200+1900*min(1, a_/1.6); tx, z, o = interp({0: (.30, -.2, 0), 7: (.28, -.2, 0), 13: (-.02, .02, .4), 25: (-.04, .03, .1)}, i); jeu(p, 'triste' if i < 11 else 'peur', .6, cl(i, 18), (tx, 0, 0), (0, z), **yx(o))
    return .7, pose, [0, 3, 5, 7, 8, 9, 10, 11, 12, 13, 15, 18, 19, 20, 21], None
def entre():
    cellule(photo=False); p = MAMAN((0, .30, 0), 0); p.expression('triste', force=.9); gr = ((.85, 1.25, .8), (.9, 1.25, .8), (.95, 1.25, .8), (1., 1.25, .8))
    for n, g in (('D', -1), ('G', 1)): p.bras(n, p.loc((g*.205, -.045, 1.16)), (-g*.10, -1, .12), (-g*1, 0, 0), gr, (g*.6, .3, -.8)); p.mains['pouce'+('R' if g < 0 else 'L')] = .5
    p.tourner('tete', x=.1); habiller_maman(p); barreaux(-.14, -1.65, 1.65, .3, 3.2, .019)
    lampe((.62, 1.3, 2.75), (-.1, .2, .9), 260, '#8fb4ff', .12, 'SPOT', 62, reflet=False); lampe((-1.4, -2.4, 2.3), (0, .2, 1.3), 120, '#7f9fe0', .8); lampe((1.1, -1.7, 1.7), (0, .2, 1.45), 80, '#ff9c4a', .4); camera((.05, -3.9, 1.5), (0, .1, 1.24), 80, net=(0, .1, 1.5), ouverture=5)
    def pose(i): tx, z = interp({0: (.22, -.2), 5: (.22, -.2), 9: (.02, .02), 19: (.02, .02)}, i); jeu(p, 'triste', .95, cl(i, 11), (tx, 0, .03), (0, z))
    return .75, pose, seq((4, 14, 1)), lambda: tete(p)
def tais():
    ex, p = gros_toi()
    for l in bpy.data.objects:
        if l.type == 'LIGHT' and l.data.color[0] > .9 and l.data.color[2] < .3: l.data.energy *= .5
    def pose(i): x, z, tx = interp({0: (-.2, -.03, .05), 9: (-.2, -.03, .05), 12: (.2, -.04, .05), 20: (.2, -.04, .06), 24: (0, -.18, .14), 32: (0, -.2, .16)}, i); jeu(p, 'triste' if i > 20 else 'peur', .7 if i < 21 else 1., cl(i, 10, 29), (tx, .03, .03), (x, z))
    return ex-.1, pose, seq((9, 14, 1), (19, 26, 1), (29, 32, 1)), None
def serre():
    chambre(couloir=False); h = TOI((0, -.62, 0), math.pi); d = lambda *v: h.vers(v); f, pn = d(-.15, 1, .10), d(-.05, -.10, 1); G0, G1 = ((.38, .5, .3), (.4, .55, .3), (.44, .55, .3), (.5, .6, .3)), ((1.2, 1.5, .9), (1.25, 1.5, .95), (1.3, 1.5, .95), (1.35, 1.5, .95))
    h.bras('D', h.loc((.06, -.17, 1.18)), f, pn, G0, (-.8, .3, -.5)); h.bras('G', (.27, -.03, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); h.mains['pouceR'] = .1; h.expression('neutre'); habiller_toi(h); k = cle((0, 0, 0), (-math.pi/2+.1, 0, -.35), .25, lueur=.4); c0 = (h.point('wrist.R')+h.point('finger3-1.R'))/2
    lampe((.1, -.35, 1.75), (.04, -.05, 1.2), 3.2, '#cfe0ff', .12); lampe((.5, .1, 1.4), (.04, -.05, 1.2), 2.6, '#ff9c4a', .15); lampe((.0, .12, 1.32), (.04, -.05, 1.2), .35, '#2f7dff', .06, 'POINT', reflet=False); lampe((-1.2, 1.2, 2.4), (0, .4, 0), 60, '#7f9fff', .8); camera((.02, -.44, 1.66), (.045, -.045, 1.20), 55, net=(.05, -.06, 1.22), ouverture=6)
    def pose(i):
        t = interp({0: (0,), 1: (0,), 5: (1,), 14: (1,)}, i)[0]; h.mains['R'] = tuple(tuple(u+(v-u)*t for u, v in zip(a_, b_)) for a_, b_ in zip(G0, G1)); h.mains['pouceR'] = .1+.75*t; h.rejouer(); k.location = c0+Vector((-.012+.002*math.sin(i*2.7)*(i > 5), .055, .028))
        for e in h.objets:
            if e.name.startswith(('cheveux', 'cils', 'sourcils')): e.hide_render = True
    return .55, pose, [0, 2, 3, 4, 5, 7, 9, 11], None
def retourne():
    ex = main_cle(); h, k = S.main_cle.h, S.main_cle.k; vise(bpy.context.scene.camera, (.12, -4.1, 1.45), (.03, -.6, 1.36), 100, (-.1, -.72, 1.6), 5)
    def pose(i): tx, tz, x, z, f, o, m = interp({0: (.14, -.12, -.08, -.2, .5, .1, .02), 3: (.13, -.10, -.08, -.2, .5, .1, .02), 5: (.08, -.05, .32, -.02, .6, .2, .04), 9: (.0, .72, .32, .0, .95, .7, .18), 17: (.0, .80, .22, .0, .95, .7, .2)}, i); jeu(h, 'peur', f, cl(i, 4), (tx, 0, tz), (x, z), mouth_open=m, **yx(o)); k.rotation_euler = (0, .05+.3*math.sin(i*.55)*(i > 4)*math.exp(-(i-5)*.08), .1)
    return ex, pose, seq((0, 3, 2), (4, 12, 1), (13, 17, 3)), lambda: [k, *tete(h, .21)]
def toi_peur(h, k, i, d=0, c_=()): k.rotation_euler = (.02*math.sin(i*.4), .10*math.sin((i+d)*.45)*math.exp(-(i+d)*.03), .2+.1*math.sin((i+d)*.27)); jeu(h, 'peur', .95+(.05 if i % 6 < 3 else 0), cl(i, *c_), (.0, 0, .26), (.44, .02), mouth_open=.20, **yx(.55))
def porte():
    ex = fin(); h, m, k = S.fin.h, S.fin.m, S.fin.k
    def pose(i): toi_peur(h, k, i, 0, (16,)); x, z, tx = interp({0: (-.12, .02, .03), 32: (-.12, .02, .03), 35: (-.14, -.14, .07), 41: (-.14, -.14, .08)}, i); jeu(m, 'froid', 1., cl(i, 25), (tx, 0, -.10), (x, z), mouth_depression=.45)
    return ex, pose, seq((0, 16, 4), (16, 19, 1), (25, 28, 1), (32, 41, 3)), lambda: [k, *tete(h), *tete(m)]
def gros_maman():
    gp = S.poussiere; S.poussiere = lambda *a, **k: None; ex = fin(False); S.poussiere = gp   # pas de grain flou devant la robe
    vise(bpy.context.scene.camera, (.44, -1.55, 1.52), (.775, 1.86, 1.435), 172, (.8, 1.76, 1.52), 6); lampe((-.2, .2, 1.9), (.8, 1.86, 1.5), 9, '#8fb0ff', .4); lampe((1.35, .7, 1.5), (.8, 1.86, 1.5), 4, '#ff9c4a', .3); return ex, S.fin.m
def regarde():
    ex, m = gros_maman()
    def pose(i): x, z, tx = interp({0: (-.10, .02, .03), 4: (-.10, .02, .03), 7: (-.14, -.2, .05), 11: (-.12, -.2, .13), 18: (-.12, -.2, .13), 22: (-.10, .02, .04), 31: (-.10, .02, .03)}, i); jeu(m, 'froid', 1., cl(i, 18), (tx, 0, -.10), (x, z), mouth_depression=.4)
    return ex, pose, seq((4, 12, 1), (18, 24, 1)), lambda: tete(m)
def repose():
    ex, m = gros_maman()
    def pose(i): o = {1: .14, 2: .20, 3: .05, 4: .24, 5: .16}.get(i, 0.); jeu(m, 'froid', .9 if o < .1 else .65, 0, (.04, 0, -.10), (-.10, .02), mouth_open=o, mouth_depression=.3)
    return ex, pose, [0, 1, 2, 3, 4, 5, 6], lambda: tete(m)
def finale():
    ex = fin(); h, m, k = S.fin.h, S.fin.m, S.fin.k
    def pose(i): toi_peur(h, k, i, 41, (8,)); o = {1: .12, 2: .2, 4: .1, 5: .2, 6: .06, 7: .2, 9: .22, 10: .12}.get(i, 0.); jeu(m, 'froid', .9 if o < .1 else .65, 0, (.05, 0, -.10), (-.12, .02), mouth_open=o, mouth_depression=.35)
    return ex, pose, seq((0, 12, 1)), lambda: [k, *tete(h), *tete(m)]
F = dict(a=a, b=b, c=c, dort=dort, cellule=cellule_, cherche=cherche, ouvre=ouvre, revele=revele, connais=connais, phares=lambda: phares_fuite('phares'), fuite=lambda: phares_fuite('fuite'), police=police, moi=moi, fleuve=fleuve, doute=doute, papier=papier, phrase=phrase, relis=relis, noel=noel_, parloir=parloir_, sort=sort_, entre=entre, tais=tais, serre=serre, retourne=retourne, porte=porte, regarde=regarde, repose=repose, finale=finale)

def rendre_plan(nom, D, l, h, e, lot=14):
    from PIL import Image, ImageFilter
    os.makedirs(D, exist_ok=True); n = poses(nom); base = f'{D}/{nom}_000.png'; vider(); ex, pose, U, zo = F[nom](); U = [u for u in U if u < n]; json.dump(U, open(f'{D}/{nom}.json', 'w')); M = [u for u in U if not os.path.exists(f'{D}/{nom}_{u:03d}.png')]
    if not M: print('PLAN', nom, 'complet', flush=True); return
    pose(0) if zo and 0 not in M else None; z0 = cadre_ecran(zo()) if zo and 0 not in M else None
    if os.environ.get('PART'): k_, n_ = map(int, os.environ['PART'].split('/')); M = [u for u in M if u][k_::n_] if n_ > 1 else M[:1]      # plusieurs calculs en parallèle sur un même plan
    for u in M[:lot]:
        s = f'{D}/{nom}_{u:03d}.png'; t = time.time(); r = pose(u); R = bpy.context.scene.render; R.use_border = False; x = ex if ex is not None else r
        if zo and u: x0, y0, x1, y1 = zone_union([z0, cadre_ecran(zo())])
        elif zo: z0 = cadre_ecran(zo())
        rendre(s+'.tmp.png', l, h, e, exposition=x, rebonds=4); R.use_border = False
        if zo and u:
            im = Image.open(s+'.tmp.png').convert('RGB'); fo = Image.open(base).convert('RGB'); m = Image.new('L', im.size, 0); q = 8; m.paste(255, (int(x0*l)+(q if x0 > 0 else -40), int((1-y1)*h)+(q if y1 < 1 else -40), int(x1*l)-(q if x1 < 1 else -40), int((1-y0)*h)-(q if y0 > 0 else -40))); fo.paste(im, (0, 0), m.filter(ImageFilter.GaussianBlur(2.6))); fo.save(s+'.fin.png'); os.replace(s+'.fin.png', s); os.remove(s+'.tmp.png')
        else: os.replace(s+'.tmp.png', s)
        [bpy.data.worlds.remove(w) for w in list(bpy.data.worlds) if not w.users]; print('pose', nom, u, round(time.time()-t), flush=True)
    print('PLAN', nom, 'complet' if len(M) <= lot else 'reste', flush=True)
if __name__ == '__main__':
    if sys.argv[1] == 'rendre': _, _, nom, D, l, h, e = sys.argv; rendre_plan(nom, D, int(l), int(h), int(e))
    else:
        _, _, nom, i, s, l, h, e = sys.argv; vider(); t = time.time(); ex, pose, U, zo = F[nom](); r = pose(int(i)); print('construit', round(time.time()-t))
        if zo: print('zone', [round(q, 2) for q in cadre_ecran(zo())])
        t = time.time(); rendre(s, int(l), int(h), int(e), exposition=ex if ex is not None else r, rebonds=4); print('fini', round(time.time()-t))
