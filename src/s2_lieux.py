"""Série 2 : les lieux de papier. Ta chambre la nuit, l'immeuble vu de dehors, la rue vue de ta fenêtre."""
from s2_personnages import *
def ville(y, x=0., z=0., k=1., g=1, n=9, coul='#0f3b46', allume=.25, h=(1.2, 2.6), l=(.5, .9), larg=7.):
    """Une couche de ville : immeubles découpés d'une seule feuille, fenêtres évidées sur un calque jaune."""
    q = random.Random(g); P = [(-larg/2*k, -3*k)]; X = -larg/2; T = []; J = []
    while X < larg/2:
        w = q.uniform(*l); hh = q.uniform(*h); P += [(X*k, hh*k), ((X+w)*k, hh*k)]
        if q.random() < .5: P[-1:-1] = [((X+w*.3)*k, hh*k), ((X+w*.3)*k, (hh+.14)*k), ((X+w*.42)*k, (hh+.14)*k), ((X+w*.42)*k, hh*k)]
        for i in range(int(w/.16)-1):
            for j in range(int(hh/.24)):
                if q.random() < allume: a, b = X+.10+i*.16, hh-.22-j*.24; T.append(rect(a*k, b*k, (a+.075)*k, (b+.11)*k))
        X += w
    P += [(larg/2*k, -3*k)]; decoupe('ville', [P, *T], (x, y, z), papier('ville%d' % g, coul, .12, .22), .012); decoupe('calque', [[(a-.02*k if a == min(p[0] for p in t) else a+.02*k, b) for a, b in t] for t in T], (x, y+.02, z), papier('calque_j%d' % g, '#ffc45c', .0, 1.5, None), .002) if T else None
def chambre_p(lampe_allumee=True, rideau=0.):
    """Ta chambre : murs en couches vert canard, fenêtre sur la ville de papier, lit froissé, lanterne."""
    W = papier('mur_p', '#1c5f64', .10); C = papier('creme_p', CREME, .25); D = papier('mur_f', '#2f8583', .05); fx0, fz0, fx1, fz1 = .34, 1.02, 1.24, 2.28; my = 1.25
    decoupe('mur', [rect(-3, 0, 3, 3.2), rect(fx0, fz0, fx1, fz1)], (0, my, 0), W, .03); q = random.Random(5)
    for j in range(11):           # feuillage découpé, collé en relief sur le mur
        for i in range(15):
            x, z = -2.9+i*.42+(.21 if j % 2 else 0), .95+j*.235
            if fx0-.18 < x < fx1+.18 and fz0-.2 < z < fz1+.2: continue
            decoupe('tige', [feuille(x, z, .13, 1.57+.9*s, .42) for s in (-1, 0, 1)], (0, my-.022, 0), D, .004)
    decoupe('soubassement', [[(-3, 0), (3, 0), (3, .82)]+[(3-k*.12, .82+(.035 if k % 2 else 0)) for k in range(51)]+[(-3, .82)]], (0, my-.03, 0), papier('bas_p', '#c9b88f', 0), .012); decoupe('plinthe', [rect(-3, 0, 3, .13)], (0, my-.05, 0), C, .012)
    e = .065; mx = (fx0+fx1)/2; decoupe('cadre_f', [rect(fx0-e, fz0-e, fx1+e, fz1+e, .02), rect(fx0, fz0, mx-.018, 1.72), rect(mx+.018, fz0, fx1, 1.72), rect(fx0, 1.756, mx-.018, fz1), rect(mx+.018, 1.756, fx1, fz1)], (0, my-.045, 0), C, .02); boite((mx, my-.09, fz0-e-.012), (fx1-fx0+.26, .15, .026), C, None, .004)
    fond_lumineux((.8, 4.2, 1.9), 8, 5, '#e8a63a', '#134a5a', .85); decoupe('lune', [cercle(1.02, 2.12, .10)], (0, 2.9, 0), papier('lune', '#fff0c4', .3, 2.2, None), .01); ville(3.4, .8, .35, 1., 3, 9, '#2a6a70', .10, (1.1, 1.9)); ville(2.7, .7, .05, 1., 4, 9, '#17505b', .22, (1., 1.75)); ville(2.1, .9, -.1, 1., 7, 9, '#0d3541', .28, (.9, 1.6))
    lampe((.8, 2.0, .9), (.6, 0, 1.2), 70, '#ffb845', .8, reflet=False); R = papier('rideau_p', '#e2cf9f', .55); accordeon('rideau_g', fx0-.24, fx0+.10, .72, 2.46, my-.13, R, 6, .030); accordeon('rideau_d', fx1-.10, fx1+.26, .72, 2.46, my-.13, R, 6, .030, tire=-.001); balayage('tringle', [(fx0-.36, my-.13, 2.48), (fx1+.36, my-.13, 2.48)], .013, papier('carton_b', '#6a4426', 0, 0, None), None, 14)
    for i in range(22): boite((0, -4.3+i*.255, -.012), (6, .250, .024), papier('sol%d' % (i % 3), ('#8a5e36', '#99693e', '#7d5431')[i % 3], 0), None, .003)
    # lit : tête de lit découpée, matelas de carton ondulé, couette froissée
    T = papier('tete_p', '#a8683a', 0); A = [(-.72, .2), (.72, .2), (.72, .98)]+[(.72*math.cos(a), .98+.30*math.sin(a)) for a in np.linspace(0, math.pi, 30)][1:-1]+[(-.72, .98)]; decoupe('tete_lit', [A], (-.25, my-.14, 0), T, .05); decoupe('tete_lit2', [[(x*.86, .30+(z-.2)*.90) for x, z in A], *[etoile(x, z, r) for x, z, r in ((-.42, .92, .05), (.45, .95, .06), (0, 1.12, .055), (-.18, 1.02, .03), (.22, 1.06, .03))]], (-.25, my-.18, 0), papier('tete_p2', '#c98a4c', .1), .016)
    boite((-.25, -.02, .28), (1.40, 2.15, .30), papier('matelas', '#e3d6b8', .1), None, .03); O = papier('oreiller', '#f1e7d0', .3, 0, None, .5)
    for x, g in ((-.56, 3), (.08, 4)): sculpter('oreiller', lambda P, x=x, g=g: ell(P, (x, .82, .72), (.32, .15, .25))+bosses(P, .016, 9, g), (x-.4, .6, .4), (x+.4, 1.05, 1.02), .016, O).data.shade_flat()
    return dict(mur=my)
def couette(f=None, coul='#2f8584'):
    """La couette : une grande feuille froissée posée sur tes jambes."""
    g = f or (lambda x, y: .492+.235*math.exp(-((abs(x+.25)-.11)/.13)**4)*(1/(1+math.exp((y-.44)/.03)))*(1/(1+math.exp((-.42-y)/.10)))+.02*math.sin(x*7+y*4)-(.30*max(0, abs(x+.25)-.66)/.12)**1.5); o = froisse('couette', g, -1.08, .58, -1.08, .46, papier('couette', coul, .15, 0, None, .45), .062, 3, .030)
    q = random.Random(8); m = papier('etoiles_c', '#ecdcae', .1); bv = None
    return o
def rue_haut():
    """La rue vue de ta fenêtre, à l'échelle : trottoir, chaussée, lampadaire, voiture, façade d'en face."""
    P1 = papier('trottoir', '#5d7c7c', 0); P2 = papier('chaussee', '#143c46', 0); q = random.Random(2)
    boite((0, 0, -.12), (30, 30, .1), P2, None, 0)
    for j in range(5):
        for i in range(-9, 10): boite((i*1.02+(.5 if j % 2 else 0), 5.0+j*.72, -.02+q.uniform(0, .012)), (1.0, .70, .10), papier('dalle%d' % ((i*3+j) % 3), ('#5d7c7c', '#668685', '#557373')[(i*3+j) % 3], 0), None, .012)
    boite((0, 4.56, -.03), (20, .16, .12), papier('bordure', '#b9b394', 0), None, .01); [boite((-3.6+i*.95, 2.2, -.066), (.55, 3.4, .012), papier('bande', '#cfc9ae', 0), None, .003) for i in range(5)]
    fa = papier('facade_f', '#14505a', .05); T = [rect(-7.6+i*1.9, .9+j*2.6, -6.6+i*1.9, 2.4+j*2.6) for i in range(9) for j in range(3)]; decoupe('facade', [rect(-10, 0, 10, 9), *T], (0, 8.7, 0), fa, .06); decoupe('vitres', [rect(-10, 0, 10, 9)], (0, 8.9, 0), papier('vitres', '#0a2a34', .1), .01); [decoupe('volet', [rect(-7.72+i*1.9, .78+j*2.6, -6.48+i*1.9, .9+j*2.6)], (0, 8.6, 0), papier('appui_p', '#c9b88f', 0), .16) for i in range(9) for j in range(3)]
    return dict()
def lampadaire(p, h=4.2, puiss=900, k=1.):
    """Lampadaire de carton : tige, col, lanterne à facettes ; la lumière tombe en rond."""
    x, y, z = p; m = papier('fonte_p', '#2b2a26', 0, 0, None); balayage('tige', [(x, y, z), (x, y, z+.25*k), (x, y, z+.4*k), (x, y, z+h)], [.13*k, .11*k, .055*k, .045*k], m, None, 14, 7, .10); [boule((x, y, z+a), .08*k, m, None, (1, 1, .45)) for a in (.42*k, h*.72, h)]
    V, F = [], []; n = 6
    for r, a in ((.12*k, h+.04*k), (.23*k, h+.50*k)): V += [(x+r*math.cos(b), y+r*math.sin(b), z+a) for b in np.linspace(0, 2*math.pi, n, endpoint=False)]
    F = [[i, (i+1) % n, n+(i+1) % n, n+i] for i in range(n)]; maillage('verre_l', V, F, papier('verre_l', '#ffd27a', .4, 6., None), None, None, False); [balayage('ar', [V[i], V[n+i]], .012*k, m) for i in range(n)]; maillage('toit_l', [*[(x+.30*k*math.cos(b), y+.30*k*math.sin(b), z+h+.50*k) for b in np.linspace(0, 2*math.pi, n, endpoint=False)], (x, y, z+h+.74*k)], [[i, (i+1) % n, n] for i in range(n)], m, None, None, False)
    lampe((x, y, z+h+.02*k), (x, y, z), puiss, '#ffbe55', .10*k, 'SPOT', 86, reflet=False); return (x, y, z+h+.3*k)
