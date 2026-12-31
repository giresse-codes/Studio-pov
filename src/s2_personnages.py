"""Les personnages de « Papa est en bas ». Identiques sur les 3 parties. Vrais humains : la matière papier ne touche que le décor.
L'air de famille (toi, ton père, Lou) : la même fossette au menton, le même nez un peu retroussé, les paupières rondes."""
from s2_papier import *
FAMILLE = {'chin/chin-cleft-incr': 1.5, 'nose/nose-point-up': .35, 'eyes/eye-eyefold-convex': .3, 'mouth/mouth-lowerlip-volume-incr': .25}
def TOI(pos, rot): return H.Humain(pos, rot, sexe=0, age=24, taille=1.66, ethnie={'caucasian': 1.}, muscle=.4, poids=.42, visage={**FAMILLE, 'head/head-oval': .45, 'head/head-scale-vert-incr': .22, 'cheek/cheek-bones-incr': .45, 'eyes/eye-scale-incr': .22, 'nose/nose-scale-vert-decr': .2, 'mouth/mouth-upperlip-volume-incr': .25, 'mouth/mouth-scale-horiz-decr': .35, 'chin/chin-width-decr': .15})
def LOU(pos, rot): return H.Humain(pos, rot, sexe=0, age=16, taille=1.62, ethnie={'caucasian': 1.}, muscle=.35, poids=.30, visage={**FAMILLE, 'head/head-invertedtriangular': .4, 'cheek/cheek-bones-incr': .35, 'eyes/eye-corner2-up': .3, 'nose/nose-width1-decr': .3, 'chin/chin-height-decr': .2})
def _bande(s, objs, z0, z1, x, demi, mat, n=34, relief=1.):
    """Bande cousue sur le devant d'un vêtement fini (patte, fermeture, rabat de poche), posée par lancer de rayon."""
    B = [H._dessus(s, o) for o in objs]; P = []; la = s.Rm@np.array([1., 0, 0])
    for z in np.linspace(z0, z1, n):
        i = H.IO['spine03'] if z > s.jh[H.IO['spine04']][2] else H.IO['root']; p = s.monde(s.G[i]@(np.array([x, -.6, z])-s.jh[i])+s.T[i]); d = (s.Rm@s.G[i])@np.array([0, 1., 0]); q = []
        for u in np.linspace(-1, 1, 7): h = [h for h in (b.ray_cast(Vector(p+la*u*demi), Vector(d)) for b in B) if h[0] is not None and h[3] < .75]; q.append(np.array(min(h, key=lambda h: h[3])[0])-d*(.0036+.0012*(1-abs(u)))*relief if h else None)
        if all(v is not None for v in q): P.append([q[0]+d*.006, *q, q[-1]+d*.006])
    if len(P) < 3: return None
    X = np.array(P); X[1:-1] = .5*X[1:-1]+.25*(X[:-2]+X[2:]); a, b = X.shape[:2]; o = H._objet('patte', X.reshape(-1, 3), np.array([[i*b+j, i*b+j+1, (i+1)*b+j+1, (i+1)*b+j] for i in range(a-1) for j in range(b-1)]), mat, 1)[0]; s.objets.append(o); return o
def gilet(coul='#d8c8a4', coul2='#efe3c6'):
    """Grand gilet de laine crème : maille large, encolure en V, patte de boutonnage côtelée, boutons de bois."""
    ht = H.pull(coul, coul2, col=-.030, bas=-.02, ample=.021)
    def f(s, sim=True):
        ht['f'](s, sim); k = s.taille/1.75; m = H.mat_tissu('patte', coul, coul2, 'toile', .9); o = _bande(s, [s.pull], s.jh[H.IO['neck01']][2]-.085*k, s.jh[H.IO['upperleg01.L']][2], 0, .017*k, m)
        if o: H._boutons(s, [o], s.jh[H.IO['neck01']][2]-.115*k, .52*s.taille, pas=.085, coul='#7a4c28', r=.0088)
    return dict(f=f, cache=ht['cache'])
def habiller_toi(h, **k):
    h.sourcil = dict(haut=.0155, arc=.0040, epais=.0075); return h.construire(dict(j=H.pantalon('#2c4a50', '#46686c', 'chino'), g=gilet()), peau=('#d9a183', '#b8605a'), iris=('#1c2416', '#4a5230'), cheveux=dict(sourcils='#24140a', coul='#33200f', melange='#5a3a20', style='bob', long=.125, n=26000, volume=1., front=.60), graine=41, **k)
def parka(coul='#d6930f', coul2='#f0b02a'):
    """La parka jaune de ton père, trop grande : corps large, bas droit, fermeture, rabats, capuche bordée."""
    ht = H.pull(coul, coul2, col=.0, bas=.02, ample=.045, typ='toile', bords=False, nom='parka'); jp = H.jupe(coul, coul2, .335)
    def f(s, sim=True):
        jp['f'](s, sim); ju = s.objets[-1]; ht['f'](s, sim); k = s.taille/1.75; n = s.jh[H.IO['neck01']][2]; O = [s.pull, ju]; mr = H.mat_tissu('rabat', '#b87a08', '#d6930f', 'toile'); mz = matiere('zip', '#6b5a34', .35, .05, vernis=.3); cor = H.mat_tissu('cordon', '#7a5208', '#8a6010', 'toile')
        _bande(s, O, n-.05*k, .35*s.taille, .0, .020*k, mr, 44); _bande(s, O, n-.05*k, .35*s.taille, .0, .0045*k, mz, 60, 2.2); hz = s.jh[H.IO['upperleg01.L']][2]
        for x in (-.105, .105): _bande(s, O, hz+.085*k, hz+.035*k, x*k, .052*k, mr, 6, 2.); _bande(s, O, hz+.035*k, hz-.10*k, x*k, .048*k, H.mat_tissu('poche', coul, coul2, 'toile'), 9, 1.2)
        _bande(s, [s.pull], n-.17*k, n-.205*k, .085*k, .045*k, mr, 5, 2.)
    return dict(f=f, cache=lambda s: ht['cache'](s) | jp['cache'](s))
def capuche(h, coul='#d6930f'):
    """Capuche relevée : coque de toile autour de la tête, ouverte devant, bord de fausse fourrure."""
    e = (h.yeux[0].location+h.yeux[1].location)/2; o = vide('capuche', e, None); o.rotation_euler = Matrix((h.Rm@h.G[H.IO['head']]).tolist()).to_euler(); m = H.mat_tissu('capuche', coul, '#f0b02a', 'toile')
    f = lambda P: smax(np.abs(smin(ell(P, (0, .095, .015), (.128, .150, .165)), ell(P, (0, .10, -.15), (.135, .13, .09)), .05))-.006, -(P[:, 1]-.012+.10*np.clip(-P[:, 2]-.05, 0, 1)), .006)+.0025*np.sin(P[:, 2]*38+P[:, 1]*20)
    sculpter('capuche', f, (-.18, -.09, -.28), (.18, .28, .22), .006, m, o); g = random.Random(3); fo = argile('fourrure', '#8a6a3c', .95, .2, 0)
    for a in np.linspace(-.9, math.pi+.9, 230):
        c = Vector((.112*math.cos(a), .010, .012+.146*math.sin(a))); [balayage('poil', [tuple(c), tuple(c+Vector((g.uniform(-.012, .012)+.012*math.cos(a), g.uniform(-.030, -.004), g.uniform(-.012, .012)+.012*math.sin(a))))], [.0035, .0008], fo, o, 5) for _ in range(4)]
    return o
def habiller_lou(h, **k):
    h.sourcil = dict(haut=.0150, arc=.0036); return h.construire(dict(j=H.pantalon('#23323a', '#3a5058'), p=parka(), c=H.chaussures('#c9c2b0')), peau=('#e0ab90', '#c06a62'), iris=('#24404a', '#5f8a94'), cheveux=dict(sourcils='#7a3414', coul='#8e3310', melange='#c25a20', style='court', long=.085, n=15000, front=.52), graine=42, **k)
