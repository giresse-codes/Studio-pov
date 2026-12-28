"""Série 1 : les autres lieux. Chambre de maman, cellule, rue sous la pluie, commissariat, fleuve, table de Noël, parloir."""
from s1_chambre import *
from figurines import _N, _teinte
BETON = lambda: argile('beton', '#56646b', .85, .1, 0)

def malik(pos, rot=0, jeune=False, **k):
    p = Perso(pos, rot, **{**MALIK, **k}, tricot=False)
    bord_cote('capuche', (0, .075, .965), (0, .45, 1), .165, .055, .075, 0, p.H, p.r)
    for c in (-1, 1): balayage('cordon', lisser_pts([(c*.07, -.17, .95), (c*.085, -.215, .87), (c*.08, -.215, .76)], 10), .009, p.creme, p.r, 8)
    if not jeune:   # huit ans plus tard : cernes
        for c in (-1, 1): balayage('cerne', [p.surface(c*x, z, -.001) for x, z in ((.08, -.095), (.13, -.112), (.19, -.1))], .004, argile('cerne', '#54332a', .6, 0, 0), p.t, 8)
    return p

def chambre_maman():
    boite((0, -1, -.05), (6, 6, .1), bois_use('parq2', '#3d2112', '#7a4c2c', 'x'), arrondi=0); boite((.2, -.75, .01), (2.4, .7, .03), argile('descente', '#7b3a34', .95, .2, 0, maille=None), None, .012)
    M = papier_peint('mur2', '#5b3340', '#8a5560', .17); PL = bois_use('plinthe2', '#a99a80', '#cbbd9f', 'x', .5, .1); T = bois_use('tete_lit', '#3a2012', '#7d5030', 'x', .4, .3)
    boite((0, 1.1, 1.8), (6, .1, 3.8), M, arrondi=0); boite((0, 1.03, .98), (6, .05, .06), PL)
    # lit vu de côté, oreiller, couverture au crochet
    boite((.45, .35, .28), (2.6, 1.2, .3), T); boite((-.93, .35, .72), (.09, 1.25, 1.1), T, None, .04)
    dr = argile('drap', '#cfc6b4', .85, .3, 0); boite((.45, .35, .5), (2.55, 1.14, .24), dr, None, .09)
    f = lambda P: ell(P, (-.52, .3, .7), (.36, .46, .13))+.012*np.sin(P[:, 0]*16+3*np.sin(P[:, 1]*7))*np.exp(-((P[:, 0]+.3)/.3)**2)+bosses(P, .012, 7, 4)
    sculpter('oreiller', f, (-1, -.25, .5), (-.05, .85, .92), .011, dr)
    g = lambda P: smin(ell(P, (.92, .3, .62), (.85, .42, .3)), ell(P, (.55, .32, .55), (.62, .66, .16)), .16); g0 = g; g = lambda P: smin(g0(P), ell(P, (.24, .3, .66), (.36, .52, .27)), .12)+.016*np.sin(P[:, 0]*11+2*np.sin(P[:, 1]*6))+bosses(P, .012, 6, 5)
    sculpter('couverture', g, (-.2, -.5, .3), (1.95, 1.05, 1.06), .012, argile('couv', '#8c6a2f', .9, .1, 0, maille=image_maille()), None, lambda v: np.stack([v[:, 0]/.045, (v[:, 1]-v[:, 2])/.042], -1))
    h = lambda P: smin(ell(P, (-.02, .3, .7), (.125, .56, .285)), ell(P, (.0, -.17, .5), (.12, .1, .17)), .1)+.009*np.sin(P[:, 1]*17+3*np.sin(P[:, 0]*9))+bosses(P, .009, 8, 9)
    sculpter('revers', h, (-.22, -.42, .3), (.2, .95, 1.06), .01, dr)
    # chevet, lampe, verre
    boite((-1.32, .72, .42), (.5, .45, .84), T); lt = metal_use('laiton', '#c89a45', .3); boule((-1.32, .72, .9), .075, lt, None, (1, 1, .7)); balayage('pied', [(-1.32, .72, .9), (-1.32, .72, 1.2)], .014, lt)
    a = np.linspace(0, 2*np.pi, 49); V = [(-1.32+r*math.cos(x), .72+r*math.sin(x), z) for x in a for r, z in ((.2, 1.18), (.115, 1.46))]; o = maillage('abat', V, [[2*i, 2*i+2, 2*i+3, 2*i+1] for i in range(48)], matiere('abat', '#ffb45e', .8, 0, emission=2.2)); o.visible_shadow = False
    cadre((-.35, 1.03, 1.72), .34, .42, -.03, '#c7a678', ((-.05, 1.), (.045, .9))); cadre((.22, 1.03, 1.95), .22, .28, .05, '#87a09a', ((0, 1.1),))

def barreaux(y, x0=-1.4, x1=1.4, pas=.27, z1=3.4, r=.026):
    m = metal_use('barreau', '#5d656c', .4)
    for x in np.arange(x0, x1+.01, pas): balayage('bar', [(x, y, 0), (x, y, z1)], r, m, None, 14)
    for z in (.45, 1.95): boite(((x0+x1)/2, y, z), (x1-x0+.1, .03, .07), m, None, .008)

def cellule(photo=True, lit=True):
    B = BETON(); S = argile('sol_b', '#3f474c', .7, .1, 0)
    for i in range(-2, 3):
        for j in range(8): boite((i*.92+(.46 if j % 2 else 0), 1.62, .22+j*.44), (.905, .16, .428), B, None, .014)
    boite((-1.55, .3, 1.8), (.12, 3, 3.8), B, arrondi=0); boite((1.6, .3, 1.8), (.12, 3, 3.8), B, arrondi=0); boite((0, 0, -.05), (4, 6, .1), S, arrondi=0)
    # lucarne à barreaux
    boite((.62, 1.52, 2.55), (.6, .05, .5), matiere('ciel', '#5f86c9', .9, 0, emission=1.6), None, 0); m = metal_use('b2', '#30363b', .5)
    for x in (.42, .55, .68, .81): balayage('b', [(x, 1.47, 2.28), (x, 1.47, 2.82)], .015, m)
    for q, t in (((.62, 1.48, 2.83), (.72, .1, .07)), ((.62, 1.48, 2.27), (.76, .13, .07)), ((.29, 1.48, 2.55), (.07, .1, .6)), ((.95, 1.48, 2.55), (.07, .1, .6))): boite(q, t, B)
    if lit:
        boite((0, 1.05, .42), (2.7, .85, .06), m); boite((0, 1.05, .5), (2.62, .8, .13), argile('matelas', '#7f8a86', .9, .2, 0), None, .05); [boite((x, .68, .2), (.05, .05, .42), m) for x in (-1.25, 1.25)]
        pull_plie((1.0, 1.05, .57), '#5a6a72', (.5, .5, .1), .1, 9)
    if photo:   # la photo de vous deux, scotchée
        o = vide('photo', (-.62, 1.52, 1.78), None, (0, -.07, 0)); boite((0, 0, 0), (.4, .008, .46), argile('blanc_photo', '#e6dcc4', .5, .2, 0), o, 0); boite((0, -.006, .03), (.34, .006, .33), argile('fond_photo', '#c98f4a', .5, 0, 0), o, 0)
        for x, h, v, c in ((-.075, 1.1, '#8c8f93', '#1c1614'), (.08, .9, '#d1922a', '#1b1412')): boule((x, -.012, .06*h), .058*h, argile('pp', '#7a4c36', .5, 0, 0), o, (1, .25, 1.05)); boule((x, -.009, .085*h), .06*h, argile('pc'+c, c, .7, 0, 0), o, (1, .22, .85)); boule((x, -.01, -.075), .075*h, argile('pv'+v, v, .7, 0, 0), o, (1, .2, .75))
        boite((0, -.008, .235), (.13, .004, .05), argile('scotch2', '#c9b77e', .3, 0, 0), o, 0, (0, .1, 0))

def pluie_3d(n=150, zone_=((-2, 2), (-2.5, 4), (0, 4)), graine=1, r=.0032, lum=.5):
    """Traits de pluie : un seul objet, qu'on décale à chaque pose."""
    g = random.Random(graine); m = matiere('pluie', '#b9cdf2', .1, 0, emission=lum); V, F = [], []
    for i in range(n):
        x, y, z = (g.uniform(*a) for a in zone_); h = g.uniform(.12, .3); k = len(V); rr = r*g.uniform(.6, 1.4)
        for dz in (0, h): V += [(x-rr+dz*.08, y, z+dz), (x+rr+dz*.08, y, z+dz), (x+dz*.08, y+rr, z+dz)]
        F += [[k, k+1, k+4], [k, k+4, k+3], [k+1, k+2, k+5], [k+1, k+5, k+4], [k+2, k, k+3], [k+2, k+3, k+5]]
    o = maillage('pluie', V, F, m, None, None, False); o.visible_shadow = False; return o

def voiture(pos, rot=0, coul='#2b3a4d'):
    """Petite voiture d'argile sans marque. L'avant regarde -Y."""
    v = vide('voiture', pos, None, (0, 0, rot)); C = argile('carrosserie', coul, .32, .5, 0, vernis=.7); N_ = argile('pneu', '#15161a', .8, .4, 0); vi = matiere('vitre', '#0b1420', .06, 0, vernis=1); ch = metal_use('chrome', '#c9ced6', .2)
    f = lambda P: smin(smax(smax(ell(P, (0, 0, .42), (.66, 1.32, .4)), -(P[:, 2]-.2), .03), np.abs(P[:, 1])-1.2, .1), smax(ell(P, (0, .12, .72), (.53, .74, .46)), P[:, 2]-1.12, .1), .06)+bosses(P, .006, 7, 3)
    def caisse(P):
        d = f(P)
        for x in (-.6, .6):
            for y in (-.75, .75): d = smax(d, -(np.maximum(np.linalg.norm(P[:, 1:]-np.array([y, .25], np.float32), axis=-1)-.27, np.abs(P[:, 0]-x)-.2)), .02)
        return smax(d, -(np.abs(np.abs(P[:, 1]-.12)-.44)-.004+np.where(P[:, 2] < .3, 1, 0)), .01)
    sculpter('caisse', caisse, (-.75, -1.4, .1), (.75, 1.4, 1.25), .014, C, v)
    g = lambda P: smax(ell(P, (0, .12, .73), (.545, .757, .45)), np.maximum(np.abs(P[:, 2]-.9)-.115, -np.maximum(np.abs(P[:, 0])-.36, np.abs(P[:, 1]-.12)-.5)), .02)
    sculpter('vitres', lambda P: np.maximum(g(P), -(np.minimum(np.abs(np.abs(P[:, 0])-.40), 1)-.03)*(np.abs(P[:, 1]-.12) > .3)-.0), (-.6, -.75, .7), (.6, 1., 1.1), .011, vi, v)
    for x in (-.56, .56):
        for y in (-.75, .75): boule((x, y, .24), .235, N_, v, (.42, 1, 1)); boule((x*1.13, y, .24), .12, ch, v, (.35, 1, 1))
    ph = matiere('phare', '#ffe9b8', .1, 0, emission=16); fe = matiere('feu', '#ff1a10', .2, 0, emission=5)
    for s in (-1, 1): boule((s*.4, -1.14, .5), .1, ph, v, (1, .5, 1)); boule((s*.42, 1.13, .52), .085, fe, v, (1.25, .5, .8))
    boite((0, -1.2, .27), (1.0, .08, .09), ch, v, .03); boite((0, 1.2, .27), (1.0, .08, .09), ch, v, .03); boite((0, -1.215, .42), (.3, .03, .09), argile('plaque_v', '#d8d0ba', .5, .2, 0), v, .008)
    return v

def rue():
    N = _N('bitume'); e = N.bruit(1.6, 4, .6); mo = N.rampe(e, [(.42, 0.), (.52, 1.)]); N.l.new(N.mel(mo, '#0c1016', '#1d222a'), N.b.inputs['Base Color']); N.l.new(N.rampe(e, [(.42, .03), (.55, .42)]), N.b.inputs['Roughness'])
    N.l.new(N.relief(N.math('MULTIPLY', N.bruit(60, 3), mo), .35, .008), N.b.inputs['Normal']); N.b.inputs['Coat Weight'].default_value = .6; N.b.inputs['Coat Roughness'].default_value = .06
    boite((0, 4, -.05), (5, 22, .1), N.m, arrondi=0); bl = argile('marquage', '#b8b8ac', .6, .3, 0)
    for i in range(6): boite((0, -2.5+i*2.4, .004), (.13, 1.2, .008), bl, None, .003)
    tr = argile('trottoir', '#4a4f56', .6, .5, 0)
    for s in (-1, 1):
        for i in range(12): boite((s*1.4, -4+i*1.2, .06), (.7, 1.17, .16), tr, None, .02)
    cs = ('#35424f', '#4a3a3f', '#3a4a4a', '#40384d'); g = random.Random(7); fen = matiere('fenetre', '#ffb558', .5, 0, emission=1.6); eteint = matiere('eteint', '#101a28', .15, 0)
    for s in (-1, 1):
        for i in range(5):
            h = g.uniform(3., 4.6); x = s*2.55; y = -1.2+i*2.5; m = argile('mais'+cs[i % 4], cs[i % 4], .85, .3, 0); boite((x, y, h/2), (1.9, 2.4, h), m, None, .05); boite((x, y, h+.1), (2.1, 2.6, .2), tr, None, .04)
            for a in (-.55, .55):
                for z in (1.1, 2.4): boite((x-s*.96, y+a, z), (.05, .5, .72), fen if g.random() < .28 else eteint, None, .02); boite((x-s*.99, y+a, z-.4), (.1, .62, .05), tr, None, .01)
    boite((0, 13, 6), (16, .2, 16), matiere('fond', '#22365a', .9, 0, emission=.35), arrondi=0); mt = metal_use('reverbere', '#2d343c', .5)
    for x, y in ((-1.2, 2.2), (1.2, 5.6), (-1.2, 9.)):
        s = 1 if x < 0 else -1; balayage('lampadaire', lisser_pts([(x, y, 0), (x, y, 2.6), (x+s*.12, y, 3.0), (x+s*.55, y, 3.12)], 30), .04, mt); boule((x+s*.6, y, 3.05), .11, matiere('ampoule', '#ffb45e', .4, 0, emission=9), None, (1.3, 1, .6)); lampe((x+s*.6, y, 2.95), (x+s*.75, y-.2, 0), 130, '#ffa04a', .12, 'SPOT', 110)

def parapluie(p, rot):
    o = vide('parapluie', p, None, rot); T = argile('toile_p', '#8a2f2c', .55, .2, 0, vernis=.3); n = 8; V = []; F = []
    for i in range(n*6):
        a = i*2*math.pi/(n*6); cr = 1-.07*abs(math.sin(a*n/2))
        for j in range(12): t = j/11; V.append((.62*math.sin(t*1.35)*math.cos(a)*(1 if t < .5 else 1-(1-cr)*(t-.5)*2), .62*math.sin(t*1.35)*math.sin(a)*(1 if t < .5 else 1-(1-cr)*(t-.5)*2), .42*math.cos(t*1.35)))
    for i in range(n*6):
        for j in range(11): F.append([i*12+j, ((i+1) % (n*6))*12+j, ((i+1) % (n*6))*12+j+1, i*12+j+1])
    q = maillage('dome', V, F, T, o); q.modifiers.new('e', 'SOLIDIFY').thickness = .012; m = metal_use('manche_p', '#8f949b', .3)
    balayage('m', lisser_pts([(0, 0, .5), (0, 0, 0), (0, 0, -.5), (.05, 0, -.6), (.12, 0, -.52)], 30), .014, m, o); return o

def commissariat():
    M = argile('mur_p', '#3b5160', .85, .2, 0); boite((0, 1.7, 1.9), (6, .1, 4), M, arrondi=0); boite((0, 1.63, .55), (6, .05, 1.1), argile('bas_p', '#26343f', .6, .2, 0), None, 0); boite((0, 1.6, 1.12), (6, .06, .06), argile('liste', '#8d9398', .5, .2, 0)); boite((0, 0, -.05), (6, 6, .1), argile('lino', '#4c5552', .35, .1, 0), arrondi=0)
    T = bois_use('comptoir', '#4a2f1c', '#8f6238', 'x', .4, .3); boite((0, -1.0, .36), (3.4, .5, .72), T); boite((0, -1.02, .75), (3.6, .66, .06), T, None, .015)
    pa = argile('feuille', '#d9d2bd', .7, .2, 0); boite((-.1, -1.1, .785), (.34, .42, .006), pa, None, 0, (0, 0, .12)); boite((-.05, -1.08, .792), (.34, .42, .006), pa, None, 0, (0, 0, -.06)); balayage('stylo', [(.02, -1.2, .81), (.2, -1.04, .815)], .011, argile('st', '#1a2e6b', .3, 0, 0))
    lt = metal_use('laiton', '#c89a45', .3); boule((.62, -1.0, .79), .1, lt, None, (1, 1, .3)); balayage('l', lisser_pts([(.62, -1., .8), (.66, -1., 1.05), (.5, -1.03, 1.18)], 16), .013, lt); boule((.46, -1.04, 1.16), .13, argile('abat_v', '#1f5a45', .3, .2, 0, vernis=.6), None, (1.4, .8, .55))
    boite((-.72, -1.02, .82), (.26, .3, .1), argile('tel', '#22262b', .4, .2, 0), None, .03); balayage('combine', lisser_pts([(-.88, -1.02, .9), (-.72, -1.02, .955), (-.56, -1.02, .9)], 14), .034, argile('tel2', '#191c20', .35, .2, 0))
    for x, z, c in ((-.75, 2.0, '#b9b09a'), (-.35, 2.15, '#8e9da5'), (.85, 2.05, '#b39a6b')): boite((x, 1.64, z), (.3, .01, .4), argile('af'+c, c, .7, .1, 0), None, 0, (0, .03*math.sin(x*9), 0)); [boite((x, 1.632, z+.1-k*.055), (.2-.05*(k % 2), .004, .014), argile('lg', '#4a4a48', .8, 0, 0), None, 0) for k in range(5)]
    # horloge et banc
    boule((.3, 1.62, 2.5), .19, argile('hc', '#d8d2c0', .5, .2, 0), None, (1, .15, 1)); balayage('ai', [(.3, 1.57, 2.5), (.3, 1.57, 2.62)], .008, lt); balayage('ai', [(.3, 1.57, 2.5), (.22, 1.57, 2.45)], .01, lt)

def eau():
    n = 220; g = np.linspace(-3, 3, n); X, Y = np.meshgrid(g, np.linspace(-2.5, 7, n)); d = np.hypot(X-.02, Y-.15)
    def h(t): return .05*np.sin(X*1.7+Y*.9)+.032*np.sin(X*3.1-Y*2.3+1)+.018*np.sin(X*6.7+Y*5.2)+(.075*np.sin(d*20-t*5)*np.exp(-d*1.5)*np.clip(t*1.4-d, 0, 1) if t > 0 else 0)
    V = np.stack([X, Y, h(0)], -1).reshape(-1, 3); F = [[i*n+j, i*n+j+1, (i+1)*n+j+1, (i+1)*n+j] for i in range(n-1) for j in range(n-1)]
    N = _N('eau'); N.b.inputs['Base Color'].default_value = rgb('#04101f'); N.b.inputs['Roughness'].default_value = .06; N.l.new(N.relief(N.bruit(7, 4, .8), .28, .03), N.b.inputs['Normal']); N.b.inputs['Coat Weight'].default_value = 1; o = maillage('eau', V, F, N.m)
    def onde(t): V[:, 2] = h(t).ravel(); o.data.vertices.foreach_set('co', V.astype(np.float32).ravel()); o.data.update()
    # quai et lumières de la ville au loin
    r = random.Random(3)
    for i in range(16): x = -3+i*.4+r.uniform(-.1, .1); H = r.uniform(.5, 1.6); boite((x, 7.2, H/2), (.38, .3, H), argile('im%d' % (i % 3), ('#17243a', '#1d2a40', '#142033')[i % 3], .9, 0, 0), None, .01); [boite((x+r.uniform(-.1, .1), 7.03, r.uniform(.25, H-.1)), (.05, .02, .07), matiere('fe', '#ffae55', .5, 0, emission=5), None, 0) for _ in range(3)]
    boite((0, 9, 3), (16, .1, 9), matiere('nuit', '#0b1730', .9, 0, emission=.25), None, 0); boule((-.95, 8.5, 2.75), .28, matiere('lune', '#e4ecff', .8, 0, emission=5)); return onde

def noel():
    M = papier_peint('mur3', '#4a2a30', '#8a5a3f', .2); boite((0, 1.75, 1.9), (6, .1, 4), M, arrondi=0); boite((0, 0, -.05), (6, 6, .1), bois_use('parq3', '#3d2112', '#7a4c2c', 'y'), arrondi=0)
    na = argile('nappe', '#a8322f', .85, .1, 0, maille=image_maille()); f = lambda P: smax(smax(np.linalg.norm(P[:, :2]*np.array([.86, 1.5], np.float32), axis=-1)-1.0-.035*np.sin(np.arctan2(P[:, 1], P[:, 0])*17)*np.clip((.8-P[:, 2])*3, 0, 1)-.1*np.clip(.8-P[:, 2], 0, 1), P[:, 2]-.8, .05), .22-P[:, 2], .01)
    sculpter('nappe', f, (-1.35, -.9, .2), (1.35, .9, .86), .013, na, None, lambda v: np.stack([v[:, 0]/.06, (v[:, 1]+v[:, 2])/.055], -1))
    b = argile('faience', '#ded5c0', .2, .2, 0, vernis=.8)
    def assiette(x, y, plein):
        for r, z, e in ((.2, .81, .012), (.145, .818, .008)): boule((x, y, z), r, b, None, (1, 1, e/r)); balayage('bord', [(x+r*math.cos(a), y+r*math.sin(a), z+.012) for a in np.linspace(0, 6.283, 40)], .009, b, None, 8)
        mt = metal_use('couvert', '#c9ced6', .2); balayage('f', [(x-.27, y-.12, .812), (x-.27, y+.13, .815)], .009, mt); balayage('c', [(x+.27, y-.12, .812), (x+.27, y+.13, .815)], .009, mt)
        if plein: boule((x, y, .845), .075, argile('repas', '#8a4f24', .5, .3, 0), None, (1.2, 1, .5)); boule((x+.07, y-.05, .84), .035, argile('pois', '#5f7a34', .5, .2, 0))
    assiette(-.68, .22, True); assiette(.68, .22, True); assiette(0, -.3, False)
    T = bois_use('chaise', '#4a2a16', '#8f5c34', 'z', .4, .3)          # la chaise vide, face à nous de dos
    for x in (-.24, .24): balayage('ch', [(x, -1.12, 0), (x, -1.06, .55), (x, -1.13, 1.22)], .03, T); balayage('ch', [(x, -.68, 0), (x, -.68, .5)], .028, T)
    boite((0, -.88, .52), (.56, .5, .05), T, None, .02); [boite((0, -1.09-.03*(z-.7), z), (.46, .025, .07), T, None, .012) for z in (.78, .95, 1.14)]
    ci = argile('cire', '#e8dcc0', .4, .3, .5); fl = matiere('flamme', '#ffb347', .5, 0, emission=30)
    for x, y, h in ((-.12, .2, .24), (.1, .26, .17)): balayage('bougie', [(x, y, .8), (x, y, .8+h)], .032, ci); boule((x, y, .85+h), .02, fl, None, (1, 1, 2)); lampe((x, y-.02, .9+h), (0, 0, 0), 7, '#ffa548', .04, 'POINT', reflet=False)
    # sapin d'argile et ses ampoules
    v = argile('sapin', '#1f4a36', .8, .4, 0); sx, sy = -.95, 1.35; g = random.Random(4)
    for i in range(6): z = .5+i*.36; R = .5-i*.075; sculpter('br%d' % i, lambda P: smax(np.linalg.norm(P[:, :2], axis=-1)-(R*(1-(P[:, 2])/.52))-.03*np.sin(np.arctan2(P[:, 1], P[:, 0])*11+i), -P[:, 2], .04)*.7+bosses(P, .008, 12, i), (-.62, -.62, -.05), (.62, .62, .56), .014, v).location = (sx, sy, z)
    for i in range(34): z = g.uniform(.55, 2.6); a = g.uniform(3.3, 6.1); R = max(.05, .5*(1-(z-.5)/2.45)+.03); c = g.choice(('#ffb347', '#ffb347', '#ff5a3c', '#5f9dff')); boule((sx+R*math.cos(a), sy+R*math.sin(a), z), .022, matiere('amp'+c, c, .4, 0, emission=6))
    boule((sx, sy, 2.88), .07, matiere('etoile', '#ffd070', .4, 0, emission=5)); cadre((.75, 1.68, 2.2), .36, .44, .03, '#c7a678', ((-.05, 1.), (.05, .9)))

def parloir():
    M = argile('mur_v', '#4b5d62', .85, .2, 0); boite((0, 1.5, 1.9), (6, .1, 4), M, arrondi=0); boite((0, 1.44, .5), (6, .04, 1.), argile('bas_v', '#2c3a42', .6, .2, 0), None, 0); boite((0, 0, -.05), (6, 6, .1), argile('lino2', '#3e4648', .4, .1, 0), arrondi=0)
    m = metal_use('cadre_v', '#6d757b', .4); T = bois_use('tablette', '#4a3220', '#80583a', 'x'); boite((0, 0, .68), (3.4, .7, .06), T, None, .015); boite((0, 0, .33), (.08, .8, .66), m)
    N = _N('verre'); N.b.inputs['Base Color'].default_value = rgb('#cfe4ea'); N.b.inputs['Roughness'].default_value = .04; N.b.inputs['Alpha'].default_value = .13; N.b.inputs['Specular IOR Level'].default_value = .8; boite((0, 0, 1.7), (.02, 1.3, 1.98), N.m, None, 0)
    for z in (.73, 2.7): boite((0, 0, z), (.07, 1.4, .06), m, None, .01)
    boite((0, .68, 1.7), (.07, .07, 2.), m, None, .01); boite((0, 1.42, 2.75), (1.1, .1, .1), matiere('neon', '#dbeaff', .4, 0, emission=5), None, .03)

def horloge(p, ech=1.):
    """Horloge murale d'argile : 22 h 40. Renvoie (trotteuse, aiguille des minutes)."""
    o = vide('horloge', p); o.scale = (ech,)*3; T = bois_use('bh', '#3a2012', '#80522f', 'x', .35, .4); lt = metal_use('laiton', '#c89a45', .3); balayage('b', [(.42*math.cos(a), 0, .42*math.sin(a)) for a in np.linspace(0, 6.2832, 80)], .06, T, o, 16)
    boule((0, .03, 0), .42, argile('cadran', '#dccfae', .55, 1.4, 0), o, (1, .1, 1)); N0 = argile('chiffre', '#1a1a22', .6, .2, 0); f = bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'marque', 'polices', 'BricolageGrotesque-ExtraBold.ttf'))
    for i in range(12):
        a = math.pi/2-(i+1)*math.pi/6; c = bpy.data.curves.new('n', 'FONT'); c.body = str(i+1); c.font = f; c.size = .1; c.align_x = c.align_y = 'CENTER'; c.extrude = .006; c.materials.append(N0); e = bpy.data.objects.new('n', c); bpy.context.collection.objects.link(e); e.parent = o; e.location = (.3*math.cos(a), -.03, .3*math.sin(a)); e.rotation_euler = (math.pi/2, 0, 0)
    def aig(l, r, m, y): e = vide('aig', (0, y, 0), o); balayage('a', [(0, 0, -.05), (0, 0, l*.6), (0, 0, l)], [r, r, r*.4], m, e, 10); return e
    h = aig(.19, .016, N0, -.045); h.rotation_euler = (0, math.radians(320), 0); mi = aig(.29, .011, N0, -.058); mi.rotation_euler = (0, math.radians(240), 0); s = aig(.3, .005, argile('trot', '#c0392b', .4, 0, 0), -.07); boule((0, -.07, 0), .024, lt, o); return s, mi

def lettre(texte=True, l=.62, h=.8, ouvert=1., parent=None):
    """La lettre de maman : papier froissé, pli au milieu, écriture à la main."""
    from PIL import Image, ImageDraw, ImageFont
    import tempfile
    W, H = 1240, 1600; im = Image.new('RGB', (W, H), (214, 200, 164)); d = ImageDraw.Draw(im)
    for y in range(230, H-60, 128): d.line((0, y, W, y+4), fill=(176, 176, 176), width=3)
    if texte:
        f = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'marque', 'polices', 'Caveat.ttf'), 176); f.set_variation_by_axes([640]); g = random.Random(2)
        for k, s in enumerate(("Pardonne-moi", "de t'avoir laissé", "y aller", "à ma place.")):
            x = 150+g.randint(-10, 14)+(24 if k else 0); y = 330+k*256
            for c in s: d.text((x, y+g.randint(-6, 6)), c, font=f, fill=(28, 34, 74), anchor='ls'); x += d.textlength(c, f)*.99
    im = im.rotate(0); ch = os.path.join(CACHE, 'lettre%d.png' % texte); os.makedirs(CACHE, exist_ok=True); im.save(ch)
    N = _N('lettre%d' % texte); t = N.n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(ch); N.l.new(N.co.outputs['UV'], t.inputs['Vector']); ta = N.rampe(N.bruit(4, 5, .6), [(.3, .72), (.6, 1.05)]); ge = N.n.new('ShaderNodeNewGeometry'); N.l.new(N.mel(1., N.mel(ge.outputs['Backfacing'], t.outputs[0], '#d6c8a4'), ta, 'MULTIPLY'), N.b.inputs['Base Color'])
    N.b.inputs['Roughness'].default_value = .8; N.l.new(N.relief(N.bruit(9, 5, 1.2), .35, .008, N.relief(N.bruit(180, 2), .2, .001)), N.b.inputs['Normal']); N.b.inputs['Subsurface Weight'].default_value = .1; N.b.inputs['Subsurface Scale'].default_value = .01
    n = 70; u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n)); X = (u-.5)*l; o = maillage('lettre', np.zeros((n*n, 3)), [[i*n+j, i*n+j+1, (i+1)*n+j+1, (i+1)*n+j] for i in range(n-1) for j in range(n-1)], N.m, parent, np.stack([u, v], -1).reshape(-1, 2))
    def plier(q):   # q = 0 plié, 1 ouvert ; le haut se rabat vers toi
        a = (1-q)*2.95+.16; s = (v-.5)*h; Y = np.where(s > 0, s*np.cos(a), s); Z = np.where(s > 0, s*np.sin(a)+.022*(1-q)*np.clip(s*12, 0, 1), 0)+.010*np.sin(u*7+v*4)+.006*np.sin(u*17-v*11)+.004*(1-q)
        o.data.vertices.foreach_set('co', np.stack([X, Y, Z], -1).astype(np.float32).ravel()); o.data.update()
    plier(ouvert); return o, plier
