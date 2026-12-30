"""Série 1, partie 3 : le tribunal, la sortie de prison. Et les nouveaux visages : le juge, l'escorte, le public."""
from s1_2_lieux import *
from s1_personnages import *
import humains as H
from figurines import _N
def BOI(): return bois_use('boiserie', '#331b0f', '#6d4324', 'z', .4, .25)
def pupitre_lampe(p, coul='#1f5a45'):
    lt = metal_use('laiton', '#c89a45', .3); x, y, z = p; boule((x, y, z+.01), .07, lt, None, (1, 1, .3)); balayage('l', lisser_pts([(x, y, z+.01), (x+.03, y, z+.20), (x-.06, y, z+.30)], 16), .009, lt); boule((x-.09, y, z+.285), .09, argile('abat_v', coul, .3, .2, 0, vernis=.6), None, (1.4, .8, .55)); lampe((x-.09, y, z+.22), (x-.09, y, z), 4, '#ffb35c', .06, 'POINT', reflet=False)
def mur_tribunal(y, l=8., fen=(-2.3, 2.3), jour=1.):
    """Mur du fond : hautes boiseries à panneaux, plâtre bleu nuit, grandes fenêtres du matin."""
    B = BOI(); M = argile('platre', '#3a5260', .85, .5, 0); C = argile('corniche', '#b8ab8c', .7, .4, 0); boite((0, y+.10, 2.6), (l, .15, 5.2), M, None, 0); n = int(l/.62); w = l/n
    for i in range(n):
        x = -l/2+w*(i+.5); boite((x, y, 1.0), (w-.012, .06, 2.0), B, None, .008); boite((x, y-.035, 1.28), (w-.20, .03, 1.05), B, None, .014); boite((x, y-.035, .42), (w-.20, .03, .42), B, None, .014)
    boite((0, y-.03, 2.03), (l, .13, .08), B, None, .015); boite((0, y-.03, .07), (l, .1, .14), B, None, .01); boite((0, y, 4.55), (l, .2, .14), C, None, .02)
    v = matiere('jour', '#9fc0ea', .5, 0, emission=1.5*jour)
    for x in fen:
        boite((x, y+.0, 3.25), (.98, .03, 2.0), v, None, 0)
        for q, t in (((x, y-.03, 3.25), (.05, .06, 2.0)), ((x, y-.03, 3.75), (.98, .05, .04)), ((x, y-.03, 2.9), (.98, .05, .04)), ((x-.52, y-.03, 3.25), (.09, .10, 2.1)), ((x+.52, y-.03, 3.25), (.09, .10, 2.1)), ((x, y-.03, 4.28), (1.14, .12, .09)), ((x, y-.05, 2.22), (1.18, .18, .07))): boite(q, t, C, None, .012)
def sol_tribunal():
    S = bois_use('parquet_t', '#3a2214', '#7a4d2c', 'x', .32, .3)
    for i in range(34): boite((0, -7+i*.42, -.03), (10, .412, .06), S, None, .006)
def banc(y, x=0., l=3.6, face=-1):
    """Banc du public ; face = -1 : on y est assis tourné vers -Y."""
    B = bois_use('banc', '#3d2212', '#80522e', 'x', .36, .3); f = -face; boite((x, y, .445), (l, .44, .05), B, None, .018); boite((x, y+f*.24, .78), (l, .045, .40), B, None, .018, (-f*.10, 0, 0)); boite((x, y+f*.255, 1.0), (l+.02, .075, .05), B, None, .018)
    for s in (-1, -.33, .33, 1): boite((x+s*(l/2-.05), y+f*.02, .22), (.05, .44, .44), B, None, .012)
def barriere(y, l=6., z=.95, x=0.):
    B = BOI(); boite((x, y, z), (l, .11, .06), B, None, .02); boite((x, y, .06), (l, .09, .12), B, None, .01); n = int(l/.16)
    for i in range(n+1): xx = x-l/2+i*l/n; balayage('balustre', [(xx, y, .1), (xx, y, .3), (xx, y, .5), (xx, y, .72), (xx, y, z)], [.018, .030, .020, .030, .018], B, None, 12)
def balance_or(p, e=1.):
    """La balance de la justice, en laiton, sur le mur."""
    lt = metal_use('laiton', '#c89a45', .3); o = vide('balance', p); o.scale = (e,)*3; balayage('b', [(0, 0, -.42), (0, 0, .3)], .018, lt, o); boule((0, 0, .32), .035, lt, o); balayage('b', lisser_pts([(-.34, 0, .20), (-.15, 0, .25), (0, 0, .22), (.15, 0, .25), (.34, 0, .20)], 24), .014, lt, o); boite((0, 0, -.43), (.3, .06, .05), lt, o, .012)
    for s in (-1, 1): [balayage('f', [(s*.34, 0, .20), (s*.34+d, 0, -.12)], .004, lt, o, 6) for d in (-.10, .10)]; boule((s*.34, 0, -.13), .115, lt, o, (1, .5, .28))
def estrade(y=0., l=3.4):
    """Le bureau du juge, sur son estrade ; il regarde -Y. Plateau à 1,14 m."""
    B = BOI(); boite((0, y+.6, .15), (l+1.4, 2.6, .30), bois_use('estrade', '#2c170d', '#5d3a20', 'x', .4, .3), None, .02); boite((0, y-.38, .70), (l, .08, .84), B, None, .012); n = 5; w = l/n
    for i in range(n): boite((-l/2+w*(i+.5), y-.43, .70), (w-.16, .03, .56), B, None, .014)
    boite((0, y-.05, 1.12), (l+.16, .82, .055), B, None, .02); boite((0, y-.44, 1.07), (l+.10, .08, .06), B, None, .015); T = argile('cuir_v', '#1d3d38', .5, .5, 0, vernis=.2); boite((0, y-.02, 1.150), (1.3, .52, .008), T, None, .003)
    pa = argile('feuille', '#d9d2bd', .7, .2, 0); g = random.Random(4); [boite((.62+g.uniform(-.01, .01), y-.12+g.uniform(-.01, .01), 1.158+k*.005), (.21, .30, .004), pa, None, 0, (0, 0, g.uniform(-.08, .08))) for k in range(10)]; [boite((-.95+g.uniform(-.01, .01), y+.02, 1.165+k*.036), (.24, .32, .034), argile('dossier%d' % k, c, .8, .3, 0), None, .006, (0, 0, g.uniform(-.1, .1))) for k, c in enumerate(('#6b3a34', '#8a6a34', '#3f5662', '#7a4430'))]
def dehors():
    """La porte de la prison, côté rue, un matin de soleil. Seule scène de jour."""
    B = argile('beton_j', '#a89f8e', .9, .5, 0); S = argile('trottoir_j', '#8d8678', .95, .4, 0); A_ = argile('bitume_j', '#55565a', .95, .5, 0)
    N = _N('ciel_j'); N.b.inputs['Base Color'].default_value = (0, 0, 0, 1); sp = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(N.co.outputs['Generated'], sp.inputs[0]); N.l.new(N.mel(sp.outputs[2], '#d8dcd6', '#5f9bd0'), N.b.inputs['Emission Color']); N.b.inputs['Emission Strength'].default_value = 1.0; boite((0, 26, 9), (70, .1, 24), N.m, None, 0); g = random.Random(2)
    nu = matiere('nuage', '#ffffff', .9, 0, emission=.9)
    for cx, cz in ((-5, 8.5), (3, 10.5), (8, 7.5)): [boule((cx+g.uniform(-2, 2), 24+g.uniform(-.5, .5), cz+g.uniform(-.3, .4)), g.uniform(.5, 1.1), nu, None, (1.8, .3, .7)) for _ in range(9)]
    for i in range(-6, 7):
        for j in range(6):
            x = i*1.2+(.6 if j % 2 else 0)
            boite((x, 2.0, .26+j*.5), (1.185, .2, .488), B, None, .014)
    m = argile('porte_j', '#4d6b7a', .45, .5, 0, vernis=.3); L_ = argile('linteau', '#8f8776', .9, .4, 0); boite((.86, 1.86, 2.50), (1.30, .16, .20), L_, None, .02); [boite((.86+a*.54, 1.86, 1.2), (.20, .16, 2.42), L_, None, .02) for a in (-1, 1)]; boite((0, 1.96, 3.03), (16, .32, .10), L_, None, .02)
    boite((.86, 1.88, 1.22), (.90, .06, 2.40), m, None, .012); [boule((.86+a*.38, 1.845, z), .014, m) for a in (-1, 1) for z in np.linspace(.15, 2.3, 9)]; boite((.86, 1.84, 1.62), (.30, .03, .16), argile('judas', '#1a1f24', .3, .1, 0), None, .01); boule((.54, 1.82, 1.1), .035, metal_use('chrome', '#c9ced6', .2))
    boite((0, 1.0, -.05), (18, 2.2, .1), S, None, 0); [boite((-8+i*1.1, 1.0, .002), (.012, 2.2, .004), A_, None, 0) for i in range(16)]; boite((0, -6, -.17), (18, 11.6, .1), A_, None, 0); boite((0, -.13, -.05), (18, .16, .11), argile('bordure', '#b3ab9b', .9, .4, 0), None, .015)
    r = metal_use('fil_b', '#6d757b', .4)
    for k in range(3): balayage('barbele', [(x, 1.95+.12*math.cos(x*9+k*2), 3.24+.12*math.sin(x*9+k*2)) for x in np.linspace(-5, 5, 400)], .006, r, None, 6)
    herbe = argile('herbe', '#6f8f45', .9, .2, 0); [balayage('brin', [(x, 1.86, 0), (x+g.uniform(-.03, .03), 1.84, h*.6), (x+g.uniform(-.07, .07), 1.80, h)], [.004, .003, .001], herbe, None, 6) for x in [g.uniform(-3, -.4) for _ in range(46)] for h in (g.uniform(.05, .18),)]
# ---------- visages
def maigri(v): return {**v, 'cheek/cheek-volume-decr': .65, 'eyes/eye-bag-incr': .45, 'head/head-fat-decr': .35, 'cheek/cheek-inner-decr': .3}
def MALIK3(pos, rot):
    """Malik au tribunal : le même visage, creusé."""
    return H.Humain(pos, rot, sexe=1, age=31, taille=1.83, ethnie={'african': .72, 'caucasian': .28}, muscle=.48, poids=.28, visage=maigri({**FAMILLE, 'head/head-rectangular': .5, 'chin/chin-width-incr': .4, 'chin/chin-prominent-incr': .3, 'nose/nose-hump-incr': .35, 'nose/nose-scale-horiz-incr': .2, 'eyes/eye-eyefold-down': .3, 'forehead/forehead-temple-decr': .2}))
def JUGE(pos, rot): return H.Humain(pos, rot, sexe=1, age=63, taille=1.74, ethnie={'caucasian': .92, 'african': .08}, muscle=.4, poids=.60, visage={'head/head-square': .5, 'nose/nose-scale-vert-incr': .4, 'nose/nose-hump-incr': .3, 'chin/chin-width-incr': .4, 'eyes/eye-bag-incr': .5, 'eyes/eye-eyefold-down': .4, 'mouth/mouth-lowerlip-volume-decr': .4, 'mouth/mouth-upperlip-volume-decr': .4, 'forehead/forehead-scale-vert-incr': .3, 'cheek/cheek-volume-incr': .2})
def habiller_juge(h, **k):
    h.construire(dict(p=H.pull('#101116', '#191a20', col=.004, ample=.030, typ='toile', bords=False)), peau=('#c08a6a', '#94554b'), iris=('#22303a', '#5a7380'), cheveux=dict(sourcils='#6d6a66', coul='#8d8b88', melange='#5c5a58', style='court', long=.04, n=15000, front=.64), barbe=dict(coul='#8d8b88', ombre=.10), graine=31, **k); h.lunettes('#1b1b1e', av=.031); h.chair += h.objets[-5:]
    c = h.point('neck01'); u = Vector(h.Rm@h.G[H.IO['spine01']]@np.array([0, 0, 1.])); f = Vector(h.Rm@h.G[H.IO['spine01']]@np.array([0, -1., 0])); l = f.cross(u); bv = H._dessus(h, h.pull); bl = argile('rabat', '#e9e4d6', .8, .2, .05); V = []; nx, nz = 33, 14
    for j in range(nz):
        t = j/(nz-1); w = .022+.030*t
        for i in range(nx): a = (i/(nx-1)-.5)*2; p = c+u*(.030-.23*t)+l*(a*w); q = bv.ray_cast(p+f*.3, -f); d = (q[0]-c).dot(f) if q[0] is not None else .06; V.append(tuple(c+u*(.030-.23*t)+l*(a*w)+f*(max(d, .05)+.012+.0045*math.cos(a*17)*(.3+t))))
    o = maillage('rabat', V, [[j*nx+i, j*nx+i+1, (j+1)*nx+i+1, (j+1)*nx+i] for j in range(nz-1) for i in range(nx-1)], bl); o.modifiers.new('e', 'SOLIDIFY').thickness = .003; h.objets.append(o); return h
def ESCORTE(pos, rot): return H.Humain(pos, rot, sexe=1, age=41, taille=1.81, ethnie={'caucasian': .85, 'african': .15}, muscle=.7, poids=.55, visage={'head/head-square': .6, 'chin/chin-width-incr': .5, 'chin/chin-cleft-incr': .5, 'nose/nose-scale-horiz-incr': .3, 'eyes/eye-scale-decr': .2, 'forehead/forehead-nubian-incr': .2})
def habiller_escorte(h, **k): return h.construire(dict(j=H.pantalon('#151a26', '#1f2636', 'chino'), p=H.pull('#1a2334', '#232e44', col=.004, typ='toile'), c=H.chaussures('#15120f', '#0c0a09', .06)), peau=('#b07a5a', '#8a4a42'), iris=('#1d130c', '#4a3018'), cheveux=dict(sourcils='#241c17', coul='#1f1814', style='court', long=.028, n=15000, front=.58), barbe=dict(ombre=.3), graine=33, **k)
PUBLIC = [dict(sexe=0, age=62, taille=1.60, caucasian=.9, poids=.62, visage={'head/head-round': .5, 'nose/nose-point-up': .3, 'cheek/cheek-volume-incr': .4}, haut='#5d5570', peau='#c39474', cheveux=dict(coul='#a8a39a', melange='#7d7a75', style='chignon', n=11000, haut=.3, chignon=.03)),
          dict(sexe=1, age=47, taille=1.79, caucasian=.2, poids=.5, visage={'head/head-rectangular': .5, 'nose/nose-flaring-incr': .5, 'chin/chin-height-incr': .3}, haut='#39505c', peau='#4c2e20', cheveux=dict(coul='#0a0706', style='ras', long=.006, n=30000)),
          dict(sexe=0, age=33, taille=1.68, caucasian=.55, poids=.4, visage={'head/head-diamond': .5, 'nose/nose-hump-incr': .3, 'eyes/eye-corner2-up': .4}, haut='#7a5a3a', peau='#9a6446', cheveux=dict(coul='#1c1210', style='carre', n=15000)),
          dict(sexe=1, age=70, taille=1.70, caucasian=.95, poids=.45, visage={'head/head-oval': .6, 'nose/nose-scale-vert-incr': .5, 'ears/ear-scale-incr': .5}, haut='#4a5140', peau='#c69678', cheveux=dict(coul='#c9c6c0', melange='#9d9a95', style='court', long=.03, n=9000, front=.70)),
          dict(sexe=1, age=28, taille=1.82, caucasian=.75, poids=.4, visage={'head/head-triangular': .4, 'chin/chin-prominent-incr': .4, 'nose/nose-width1-decr': .4}, haut='#6a3a34', peau='#b98566', cheveux=dict(coul='#3a2416', style='court', long=.06, n=15000, front=.56))]
def figurant(i, pos, rot, assis=True, expr='neutre', f=1., tz=0., tx=0.):
    d = PUBLIC[i]; h = H.Humain(pos, rot, sexe=d['sexe'], age=d['age'], taille=d['taille'], ethnie={'caucasian': d['caucasian'], 'african': 1-d['caucasian']}, muscle=.45, poids=d['poids'], visage=d['visage'])
    if assis: h.asseoir(.47, .42, .10); h.bras('D', (-.12, -.32, .66), (.45, -.8, -.25), (0, 0, -1), 'souple', (-.7, .5, -.3)); h.bras('G', (.12, -.32, .66), (-.45, -.8, -.25), (0, 0, -1), 'souple', (.7, .5, -.3))
    else: h.bras('D', (-.26, -.05, .84*d['taille']/1.75), (0, -.12, -1), (.9, .35, 0), 'souple', (-.3, .6, -.3)); h.bras('G', (.26, -.05, .84*d['taille']/1.75), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3))
    h.expression(expr, force=f); h.tourner('tete', x=tx, z=tz); h.construire(dict(j=H.pantalon('#23262e', '#343843', 'chino'), p=H.pull(d['haut'], d['haut'], col=.0, typ='toile'), c=H.chaussures('#2a1d18', '#15100e', .06)), peau=(d['peau'], '#8a4a42'), cheveux=dict(sourcils=d['cheveux']['coul'], **d['cheveux']), graine=40+i, sim=False); return h
def menottes(h):
    """Les menottes : deux bracelets d'acier et leur chaîne."""
    m = metal_use('menotte', '#c3c9d1', .22); P = []
    for c in 'RL':
        w = h.point('wrist.'+c); d = (h.point('finger3-1.'+c)-w).normalized(); w = w-d*.022; a = d.orthogonal().normalized(); b = d.cross(a); P.append((w, d)); [balayage('bracelet', [tuple(w+d*e+(a*math.cos(t)+b*math.sin(t))*.0365) for t in np.linspace(0, 6.2832, 48)], .0042, m, None, 10) for e in (-.005, .005)]
    p, q = P[0][0], P[1][0]; u = (q-p).normalized(); p, q = p+u*.040, q-u*.040; n = max(3, int((q-p).length/.017)); O = []
    for i in range(n):
        t = (i+.5)/n; c = p.lerp(q, t)-Vector((0, 0, .030*math.sin(math.pi*t))); s = Vector((0, 0, 1)) if i % 2 else Vector((0, 1, 0)); O.append(balayage('maillon', [tuple(c+u*math.cos(a)*.0125+s*math.sin(a)*.0065) for a in np.linspace(0, 6.2832, 20)], .0021, m, None, 8))
    return O
