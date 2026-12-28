"""Série 1, le lieu principal : ta chambre et le couloir, la nuit, sous la pluie. Réutilisable dans les 3 parties."""
import sys, os, math, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'outils'))
from figurines import *

TOI = dict(cheveux='#1b1412', coiffe='boucles', haut='#d1922a', bas='#2c3f5e', graine=3)
MAMAN = dict(peau='#74452f', levres='#6a2f30', haut='#7a1a2b', cheveux='#8a8581', coiffe='chignon', robe=True, age=1, graine=6, iris=('#3a2012', '#8a5226'))
MALIK = dict(cheveux='#1c1614', coiffe='ras', haut='#8c8f93', bas='#3a3d44', graine=11, peau='#7a4c36')

def cle(pos, rot=(0, 0, 0), ech=1., parent=None, lueur=.10):
    """LA clé bleue : tête de plastique usée, lame crantée, anneau. Origine = haut de l'anneau (elle pend vers -Z)."""
    k = vide('cle', pos, parent, rot); k.scale = (ech,)*3
    N = _N_bleu(lueur); mt = metal_use('acier', '#c9ced6'); so = metal_use('acier sombre', '#8d8f96')
    def tete(P):
        Q = P-np.array([0, 0, -.165], np.float32); R = np.stack([Q[:, 0]*(1+.8*np.clip(-Q[:, 2], 0, 1)), Q[:, 1], Q[:, 2]], -1)
        q = np.abs(R[:, [0, 2]])-np.array([.038, .038], np.float32); d2 = np.linalg.norm(np.maximum(q, 0), axis=-1)+np.minimum(q.max(-1), 0)-.043
        d = smax(d2, np.abs(R[:, 1])-.0215, .012); d = smax(d, -smax(np.abs(d2+.022)-.0022, .0165-np.abs(R[:, 1]), .002), .003)          # filet gravé
        tr = np.linalg.norm(P[:, [0, 2]]-np.array([0, -.105], np.float32), axis=-1)-.0165; return smax(d, -tr, .006)
    sculpter('cle_tete', tete, (-.1, -.04, -.27), (.1, .04, -.06), .0022, N, k)
    def lame(P):
        x, y, z = P.T; bord = .0195-.0085*np.clip(np.sin(z*150)+.4*np.sin(z*71+1), -.4, 1)*((z < -.275) & (z > -.44)); poi = np.clip((-.43-z)/.04, 0, 1)*.02
        d = np.maximum(np.maximum(np.where(x > 0, x-bord, -x-.0195)+poi, np.abs(y)-.0065), np.abs(z+.345)-.115); return smax(d, -(np.maximum(np.abs(x+.004)-.0032, .0035-np.abs(y))), .0015)
    sculpter('cle_lame', lame, (-.03, -.014, -.475), (.03, .014, -.22), .0016, mt, k)
    for r0, q in ((0, .22), (.0045, .30)): balayage('anneau', [(.0-.0+.055*math.sin(a)*math.cos(q), .055*math.sin(a)*math.sin(q)+r0, -.055+.055*math.cos(a)) for a in np.linspace(0, 2*math.pi*.995, 48)], .0042, so, k, 10)
    return k

def _N_bleu(lueur):
    from figurines import _N
    N = _N('bleu'); us = N.rampe(N.bruit(38, 5, .4), [(.60, 0.), (.66, 1.)]); c = N.mel(us, '#0f5cff', '#6ea6ff'); N.l.new(c, N.b.inputs['Base Color']); N.l.new(c, N.b.inputs['Emission Color'])
    N.b.inputs['Emission Strength'].default_value = lueur; N.b.inputs['Coat Weight'].default_value = .8; N.b.inputs['Coat Roughness'].default_value = .12; N.l.new(N.rampe(N.bruit(20, 4), [(.3, .22), (.7, .5)]), N.b.inputs['Roughness'])
    N.l.new(N.relief(N.bruit(60, 3, 1), .25, .002), N.b.inputs['Normal']); return N.m
def metal_use(nom, coul, rug=.24):
    from figurines import _N
    N = _N(nom); N.b.inputs['Metallic'].default_value = 1; b = N.bruit(30, 4, .6); N.l.new(N.mel(N.rampe(b, [(.42, 0.), (.7, 1.)]), coul, _teint(coul, .45)), N.b.inputs['Base Color']); N.l.new(N.rampe(b, [(.3, rug*.7), (.7, rug*2)]), N.b.inputs['Roughness'])
    N.l.new(N.relief(N.bruit(160, 2), .2, .0008), N.b.inputs['Normal']); return N.m
def _teint(h, k):
    from figurines import _teinte
    return _teinte(h, k)

def pull_plie(p, coul, t=(.34, .26, .085), rot=0, graine=1, parent=None, cote=True):
    """Un pull plié : trois épaisseurs, bords ronds, maille."""
    o = vide('pull', p, parent, (0, 0, rot)); m = argile('pull'+coul, coul, .85, .1, 0, maille=image_maille()); h = t[2]/3
    def f(P):
        d = None
        for i in range(3):
            c = P-np.array([.012*math.sin(i*4+graine), .008*math.cos(i*5+graine), h*(i+.5)], np.float32); R = .075; ond = .012*np.sin(P[:, 0]*9+graine)*np.cos(P[:, 1]*8+i)
            q = np.abs(c[:, :2])-np.array([t[0]/2-R, t[1]/2-R], np.float32); d2 = np.linalg.norm(np.maximum(q, 0), axis=-1)+np.minimum(q.max(-1), 0)-R+h*.55
            z = c[:, 2]+ond+.05*np.clip(d2+.09, 0, 1)*(1+i*.5); e = np.sqrt(np.maximum(d2, 0)**2+z**2)-h*.58; d = e if d is None else smin(d, e, .007)
        return d+bosses(P, .009, 11, graine)
    sculpter('pli', f, (-t[0]/2-.05, -t[1]/2-.05, -.03), (t[0]/2+.05, t[1]/2+.05, t[2]+.04), .006, m, o, lambda v: np.stack([v[:, 0]/.026, (v[:, 1]+v[:, 2])/.024], -1)); return o

def carton(p=(-.98, .15, 0), rot=.12, t=(.72, .52, .42), pulls=True):
    o = vide('carton', p, None, (0, 0, rot)); from figurines import _N
    N = _N('kraft'); a = N.bruit(6, 4); s = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(N.co.outputs['Object'], s.inputs[0]); ca = N.math('SINE', N.math('MULTIPLY', N.math('ADD', s.outputs[0], s.outputs[1]), 260.))
    N.l.new(N.mel(N.rampe(a, [(.3, 0.), (.7, 1.)]), '#8f6233', '#b98a50'), N.b.inputs['Base Color']); N.l.new(N.relief(ca, .12, .002, N.relief(a, .5, .02)), N.b.inputs['Normal']); N.b.inputs['Roughness'].default_value = .85; k = N.m
    X, Y, H = t; e = .014
    for (q, d, r) in [((0, -Y/2, H/2), (X, e, H), (0, 0, 0)), ((0, Y/2, H/2), (X, e, H), (0, 0, 0)), ((-X/2, 0, H/2), (e, Y, H), (0, 0, 0)), ((X/2, 0, H/2), (e, Y, H), (0, 0, 0)), ((0, 0, .01), (X, Y, e), (0, 0, 0)),
                      ((0, -Y/2-.09, H-.075), (X*.97, .2, e*.8), (.75, 0, 0)), ((0, Y/2+.05, H+.09), (X*.97, .2, e*.8), (1.05, 0, 0)), ((-X/2-.1, 0, H-.03), (.22, Y*.95, e*.8), (0, -.32, 0)), ((X/2+.09, 0, H-.055), (.21, Y*.95, e*.8), (0, .55, 0))]: boite(q, d, k, o, .004, r)
    boite((0, -Y/2-.0085, H*.62), (X*.99, .002, .07), argile('scotch', '#b59a62', .3, 0, 0, vernis=.5), o, 0)
    if pulls:
        for i, (x, y, z, c, r) in enumerate([(-.17, .02, .2, '#7c2f35', .1), (.17, 0, .19, '#49666e', -.12), (-.15, -.01, .3, '#c9b48c', -.2), (.16, .03, .29, '#8d5a3b', .15), (.0, .0, .385, '#3c4a63', .3)]): pull_plie((x, y, z), c, rot=r, graine=i, parent=o)
    return o

def cadre(p, l, h, rot=0, fond='#c2a57e', gens=((-.03, 1.), (.045, .8)), ax=0):
    """Photo de famille encadrée (petites têtes d'argile en bas-relief)."""
    o = vide('cadre', p, None, (0, rot, ax)); b = bois_use('cadre', '#3a2012', '#7d5430', 'x'); e = .022
    for q, t in (((0, 0, h/2), (l+e, .035, e)), ((0, 0, -h/2), (l+e, .035, e)), ((-l/2, 0, 0), (e, .035, h)), ((l/2, 0, 0), (e, .035, h))): boite(q, t, b, o, .006)
    boite((0, .008, 0), (l, .006, h), argile('photo'+fond, fond, .5, 0, 0), o, 0)
    for i, (x, k) in enumerate(gens):
        r = .042*k; boule((x*l/.2, .002, -.005), r, argile('gp', '#6d4431', .5, 0, 0), o, (1, .3, 1.08)); boule((x*l/.2, .004, .012*k), r*1.06, argile('gc', '#1b1412', .7, 0, 0), o, (1, .28, .95)); boule((x*l/.2, .004, -.085*k), r*1.25, argile('gv%d' % i, ('#a8452f', '#4a7a72')[i % 2], .7, 0, 0), o, (1.05, .25, .9))
    return o

def chambre(couloir=True, pluie=True, tapis=True):
    """Pièce en coupe : mur du fond y = 2, porte x de .25 à 1.35."""
    M = papier_peint('mur', '#27495a', '#4f7f86'); S = bois_use('parquet', '#3d2112', '#8a5a34', 'y', .4, .22); PL = bois_use('plinthe', '#a99a80', '#cbbd9f', 'x', .5, .1, ecaille='#cfc3aa'); LB = bois_use('lambris', '#20394a', '#2b4a5a', 'z', .5, .1, ecaille='#2f5364'); PO = bois_use('porte', '#4a2917', '#8a5835', 'z', .4, .3)
    g = random.Random(2); x = -3.3
    while x < 3.2:   # lames de largeurs inégales, joints décalés
        w = g.uniform(.2, .3); y = -5.
        while y < 1.95:
            L = min(g.uniform(1.1, 2.2), 1.95-y+.02); boite((x+w/2, y+L/2, -.03+g.uniform(-.0035, .0035)), (w-.007, L-.008, .06), S, None, .007, (0, g.uniform(-.004, .004), 0)); y += L
        x += w
    for (px, pz, tx, tz) in ((-1.6, 2.1, 3.7, 4.2), (2.35, 2.1, 2.0, 4.2), (.8, 3.25, 1.1, 1.9)): boite((px, 2, pz), (tx, .15, tz), M, arrondi=0)
    boite((-2.42, 1.2, 2.1), (.14, 2.6, 4.2), M, arrondi=0); boite((-2.35, 1.2, .1), (.05, 2.6, .2), PL)
    for a, b in ((-2.4, .15), (1.45, 3.2)):      # soubassement en lambris
        n = max(1, round((b-a)/.21)); w = (b-a)/n
        for i in range(n): boite((a+w*(i+.5), 1.905, .5), (w-.008, .03, .82), LB, None, .008)
        boite(((a+b)/2, 1.895, .93), (b-a, .06, .05), PL, None, .012); boite(((a+b)/2, 1.89, .1), (b-a, .05, .2), PL, None, .014); boite(((a+b)/2, 1.87, .02), (b-a, .04, .04), PL, None, .012)
    for px in (.21, 1.39): boite((px, 1.89, 1.17), (.13, .13, 2.34), PL, None, .02); boite((px, 1.82, 1.17), (.05, .03, 2.34), PL, None, .012)
    boite((.8, 1.89, 2.39), (1.36, .14, .14), PL, None, .02); boite((.8, 1.85, 2.48), (1.46, .2, .04), PL, None, .012); boite((.8, 1.95, .008), (1.1, .2, .02), PO)
    # porte ouverte vers la chambre, contre le mur de droite
    d = vide('battant', (1.37, 1.8, 0), None, (0, 0, -1.95)); boite((-.53, 0, 1.15), (1.04, .055, 2.26), PO, d, .01)
    for z, h in ((.55, .7), (1.6, 1.0)):
        for q in (-.29, -.77): boite((q, .03, z), (.34, .025, h), PO, d, .012); boite((q, -.03, z), (.34, .025, h), PO, d, .012)
    lt = metal_use('laiton', '#c89a45', .3); boule((-.96, -.075, 1.08), .042, lt, d); boule((-.96, .075, 1.08), .042, lt, d); boite((-.96, 0, 1.05), (.05, .07, .2), lt, d, .008)
    # interrupteur, prise, cadres, fissure
    ab = argile('bakelite', '#d8ccb0', .35, .2, 0, vernis=.3); boite((.06, 1.915, 1.22), (.085, .02, .12), ab, None, .008); boite((.06, 1.9, 1.225), (.022, .02, .04), ab, None, .006, (.25, 0, 0)); boite((-.35, 1.875, .33), (.11, .02, .11), ab, None, .01); boule((-.35, 1.865, .33), .034, argile('noir', '#1a1714', .5, 0, 0), None, (1, .15, 1))
    cadre((-.33, 1.89, 2.52), .34, .42, .045, '#c7a678'); cadre((-.7, 1.89, 2.86), .24, .24, -.06, '#87a09a', ((0, 1.2),)); cadre((-.12, 1.89, 3.02), .2, .26, -.03, '#b98d6b', ((0, 1.1),))
    # armoire ouverte
    A = bois_use('armoire', '#2c170d', '#6b4026', 'z', .4, .35); ax, ay = -1.42, 1.52
    for q, t in (((-.62, 0, 1.2), (.05, .62, 2.3)), ((.62, 0, 1.2), (.05, .62, 2.3)), ((0, 0, 2.36), (1.36, .7, .07)), ((0, 0, .11), (1.3, .64, .1)), ((0, .29, 1.2), (1.24, .03, 2.3)), ((0, -.02, .52), (1.2, .55, .035)), ((0, -.33, 2.45), (1.42, .05, .1))): boite((ax+q[0], ay+q[1], q[2]), t, A, None, .012)
    for s in (-1, 1): boule((ax+s*.55, ay-.22, .035), .055, A, None, (1, 1, .9))
    da = vide('porte_armoire', (ax+.645, ay-.32, 0), None, (0, 0, 1.18)); boite((-.31, 0, 1.23), (.61, .04, 2.12), A, da, .012); boite((-.31, .02, 1.65), (.42, .03, 1.05), A, da, .012); boite((-.31, .02, .65), (.42, .03, .65), A, da, .012); boule((-.56, -.045, 1.2), .028, lt, da)
    balayage('tringle', [(ax-.6, ay-.02, 2.12), (ax+.6, ay-.02, 2.12)], .014, lt)
    for i, c in enumerate(('#7c2f35', '#b99448', '#49666e', '#8d6148', '#39424f', '#6e7a5a')):
        x0 = ax-.48+i*.185; r = .12*math.sin(i*2.3); h = .5+.08*math.sin(i*3.1)
        f = lambda P: smin(cone(P, (0, 0, -.12), (0, 0, -.12-h*1.5), .06, .085), cone(P, (0, -.17, -.1), (0, .17, -.1), .045, .045), .06)+.012*np.sin(P[:, 1]*42+i)*np.clip(-P[:, 2]*1.2, 0, 1)+bosses(P, .004, 14, i)
        v = sculpter('habit', f, (-.16, -.28, -1.2), (.16, .28, .02), .013, argile('h'+c, c, .85, .3, 0)); v.location = (x0, ay-.05, 2.06); v.rotation_euler = (0, 0, r); v.scale = (.85, 1, .85); balayage('cintre', [(x0, ay-.04, 1.98), (x0, ay-.04, 2.1), (x0, ay-.02, 2.14)], .006, lt)
    pull_plie((ax-.3, ay-.06, .54), '#a5653a', (.42, .34, .13), .05, 3); pull_plie((ax+.24, ay-.05, .54), '#506a58', (.42, .34, .11), -.06, 4); pull_plie((ax-.3, ay-.06, .66), '#b7a88a', (.4, .32, .1), -.1, 5)
    va = argile('valise', '#6b3a24', .5, .5, 0); boite((ax-.05, ay-.02, 2.6), (.95, .5, .26), va, None, .05); [boite((ax-.05+s*.28, ay-.02, 2.6), (.05, .51, .27), PO, None, .012) for s in (-1, 1)]; boite((ax-.05, ay-.285, 2.6), (.16, .03, .04), lt, None, .012)
    if tapis:   # tapis tressé rond
        for i in range(17):
            R = .07+i*.052; c = ('#7a2f2c', '#c9b48c', '#2f4a5c', '#a87434')[(i//2) % 4]; balayage('tresse', [(-.25+R*1.12*math.cos(a), -.35+R*.95*math.sin(a), .012+.004*math.sin(a*R*70)) for a in np.linspace(0, 2*math.pi, 40+i*12)], .029, argile('t'+c, c, .95, .2, 0), None, 8, 0, 0)
    if couloir:
        W = papier_peint('couloir', '#c98a45', '#e3b271', .17); boite((.8, 3.75, 2.1), (5, .1, 4.2), W, arrondi=0); boite((.8, 3.68, .12), (5, .05, .24), PL)
        for i in range(12): boite((-1.2+i*.36, 2.9, -.03), (.35, 1.7, .06), S, None, .007)
        boite((.62, 3.66, 1.92), (.6, .04, .09), PO, None, .012)            # portemanteau : le sweat gris de Malik attend toujours
        f = lambda P: smin(smin(cone(P, (0, 0, -.16), (0, 0, -.72), .13, .175, .6), cone(P, (-.13, 0, -.17), (-.2, -.02, -.7), .06, .05), .03), smin(cone(P, (.13, 0, -.17), (.2, -.02, -.7), .06, .05), ell(P, (0, -.05, -.1), (.12, .08, .1)), .04), .03)+.007*np.sin(P[:, 0]*50+3*P[:, 2])+bosses(P, .005, 12, 1)
        sw = sculpter('sweat', f, (-.34, -.2, -.96), (.34, .2, .06), .012, argile('sweat', '#8c8f93', .85, .3, 0)); sw.location = (.44, 3.52, 1.95)
        cadre((1.2, 3.68, 1.75), .3, .38, -.03, '#d9c3a0', ((-.05, 1.), (.05, 1.), (0, .7)))
    return dict(porte=d, armoire=da)

def fenetre_pluie(puiss=900, coul='#7fa8ff', cible=(-.35, 2, 2.35), src=(-4.6, -5.2, 4.6), k=.5):
    """Lumière de la rue à travers la fenêtre : ombre des croisillons et des gouttes sur le mur."""
    src, cible = Vector(src), Vector(cible); l = lampe(src, cible, puiss, coul, .045, 'SPOT', 32, reflet=False); ax = (cible-src).normalized(); c = src+(cible-src)*k; q = ax.to_track_quat('-Z', 'Y'); o = vide('fenetre', c); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q
    n = argile('ombre', '#111111', .9, 0, 0); g = random.Random(4); W, H = .62, .95; L = []
    for p, t in (((-W-.6, 0, 0), (1.2, 4, .01)), ((W+.6, 0, 0), (1.2, 4, .01)), ((0, H+.6, 0), (4, 1.2, .01)), ((0, -H-.6, 0), (4, 1.2, .01)), ((0, 0, 0), (.055, 2*H, .01)), ((0, .3, 0), (2*W, .045, .01)), ((0, -.35, 0), (2*W, .045, .01))): L.append(boite(p, t, n, o, 0))
    for i in range(70):
        x, y = g.uniform(-W, W), g.uniform(-H, H); h = g.choice((.012, .02, .12, .22)); L.append(boule((x, y, 0), .007, n, o, (1, max(1, h/.014), .2)))
    for e in L: e.visible_camera = False
    return l, o

def poussiere(centre, taille, n=60, r=.0035, graine=3, coul='#ffd9a0'):
    g = random.Random(graine); m = matiere('poussiere', coul, .8, 0, emission=.25); L = []
    for i in range(n): L.append(boule([centre[k]+taille[k]*g.uniform(-.5, .5) for k in range(3)], r*g.uniform(.5, 1.5), m))
    return L
