"""Les personnages de « Papa est en bas ». Identiques sur les 3 parties. Vrais humains : la matière papier ne touche que le décor.
L'air de famille (toi, ton père, Lou) : la même fossette au menton, le même nez un peu retroussé, les paupières rondes."""
from s2_papier import *
FAMILLE = {'chin/chin-cleft-incr': 1.5, 'nose/nose-point-up': .35, 'eyes/eye-eyefold-convex': .3, 'mouth/mouth-lowerlip-volume-incr': .25}
def TOI(pos, rot): return H.Humain(pos, rot, sexe=0, age=24, taille=1.66, ethnie={'caucasian': 1.}, muscle=.4, poids=.42, visage={**FAMILLE, 'head/head-oval': .45, 'head/head-scale-vert-incr': .22, 'cheek/cheek-bones-incr': .45, 'eyes/eye-scale-incr': .22, 'nose/nose-scale-vert-decr': .2, 'mouth/mouth-upperlip-volume-incr': .25, 'mouth/mouth-scale-horiz-decr': .35, 'chin/chin-width-decr': .15})
def LOU(pos, rot): return H.Humain(pos, rot, sexe=0, age=16, taille=1.62, ethnie={'caucasian': 1.}, muscle=.35, poids=.30, visage={**FAMILLE, 'head/head-invertedtriangular': .4, 'cheek/cheek-bones-incr': .35, 'eyes/eye-corner2-up': .3, 'nose/nose-width1-decr': .3, 'chin/chin-height-decr': .2})
def gilet(coul='#d8c8a4', coul2='#efe3c6'):
    """Grand gilet de laine crème : maille large, encolure en V, patte de boutonnage côtelée, boutons de bois."""
    ht = H.pull(coul, coul2, col=-.030, bas=-.02, ample=.030)
    def f(s, sim=True):
        ht['f'](s, sim); k = s.taille/1.75; bv = H._dessus(s, s.pull); q = s.Rm@s.G[H.IO['spine03']]; m = H.mat_tissu('patte', coul, coul2, 'toile', .9); P = []
        for z in np.linspace(s.jh[H.IO['neck01']][2]-.085*k, s.jh[H.IO['upperleg01.L']][2]+.0*k, 34):
            i = H.IO['spine03'] if z > s.jh[H.IO['spine04']][2] else H.IO['root']; p = s.monde(s.G[i]@(np.array([0, -.6, z])-s.jh[i])+s.T[i]); d = (s.Rm@s.G[i])@np.array([0, 1., 0]); h = bv.ray_cast(Vector(p), Vector(d))
            if h[0] is not None and h[3] < .75: P.append((np.array(h[0]), -d))
        if len(P) > 4:
            X = np.array([p for p, _ in P]); D = np.array([d for _, d in P]); la = s.Rm@np.array([1., 0, 0])
            for _ in range(4): X[1:-1] = .5*X[1:-1]+.25*(X[:-2]+X[2:])
            S = [(-.017, -.004), (-.0165, .0035), (-.009, .0052), (-.003, .0036), (.003, .0052), (.009, .0036), (.0165, .0050), (.017, -.004)]; V = np.concatenate([X+la*a*k+D*b for a, b in S]); n = len(X); s.objets.append(H._objet('patte', V, np.array([[j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i] for j in range(len(S)-1) for i in range(n-1)]), m, 1)[0]); H._boutons(s, [s.objets[-1]], s.jh[H.IO['neck01']][2]-.115*k, .52*s.taille, pas=.085, coul='#7a4c28', r=.0088)
    return dict(f=f, cache=ht['cache'])
def habiller_toi(h, **k):
    h.sourcil = dict(haut=.0155, arc=.0040, epais=.0075); return h.construire(dict(j=H.pantalon('#2c4a50', '#46686c', 'chino'), g=gilet()), peau=('#d9a183', '#b8605a'), iris=('#1c2416', '#4a5230'), cheveux=dict(sourcils='#24140a', coul='#33200f', melange='#5a3a20', style='bob', long=.125, n=26000, volume=1., front=.60), graine=41, **k)
def parka(coul='#d6930f', coul2='#f0b02a'):
    """La parka jaune de ton père, trop grande : corps large, bas droit, fermeture, rabats, capuche bordée."""
    ht = H.pull(coul, coul2, col=.0, bas=.02, ample=.050, typ='toile', bords=False, nom='parka'); jp = H.jupe(coul, coul2, .38)
    def f(s, sim=True): jp['f'](s, sim); ht['f'](s, sim)
    return dict(f=f, cache=lambda s: ht['cache'](s) | jp['cache'](s))
def capuche(h, coul='#d6930f'):
    """Capuche relevée : coque de toile autour de la tête, ouverte devant, bord de fausse fourrure."""
    e = (h.yeux[0].location+h.yeux[1].location)/2; o = vide('capuche', e, None); o.rotation_euler = Matrix((h.Rm@h.G[H.IO['head']]).tolist()).to_euler(); m = H.mat_tissu('capuche', coul, '#f0b02a', 'toile')
    f = lambda P: smax(np.abs(smin(ell(P, (0, .095, .015), (.128, .150, .165)), ell(P, (0, .10, -.15), (.135, .13, .09)), .05))-.006, -(P[:, 1]+.030+.10*np.clip(-P[:, 2]-.05, 0, 1)), .006)+.0025*np.sin(P[:, 2]*38+P[:, 1]*20)
    sculpter('capuche', f, (-.18, -.09, -.28), (.18, .28, .22), .006, m, o); g = random.Random(3); fo = argile('fourrure', '#8a6a3c', .95, .2, 0)
    for a in np.linspace(-.75, math.pi+.75, 150):
        c = Vector((.124*math.cos(a), -.034, .012+.160*math.sin(a))); [balayage('poil', [tuple(c), tuple(c+Vector((g.uniform(-.012, .012)+.012*math.cos(a), g.uniform(-.020, -.004), g.uniform(-.012, .012)+.012*math.sin(a))))], [.0035, .0008], fo, o, 5) for _ in range(3)]
    return o
def habiller_lou(h, **k):
    h.sourcil = dict(haut=.0150, arc=.0036); return h.construire(dict(j=H.pantalon('#23323a', '#3a5058'), p=parka(), c=H.chaussures('#c9c2b0')), peau=('#e0ab90', '#c06a62'), iris=('#24404a', '#5f8a94'), cheveux=dict(sourcils='#7a3414', coul='#8e3310', melange='#c25a20', style='court', long=.085, n=15000, front=.52), graine=42, **k)
