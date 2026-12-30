"""Série 1, partie 3 : tous les plans. Mêmes commandes que s1_2_film.py."""
import s1_1_film as A
import s1_2_film as D2
from s1_2_film import *
from s1_3_lieux import *
from s1_3_temps import poses, PLANS
A.poses = poses; SOL_S = .47
def lum_t(c, f=1., froid=70, chaud=46): lampe((-1.7, -2.3, 2.6), c, froid*f, '#9dbdff', .9); lampe((1.6, -1.8, 1.9), c, chaud*f, '#ffab66', .5); lampe((.7, 1.2, 2.7), c, 46*f, '#ffb877', .4, reflet=False)
def salle(y=4.6, bancs=(0., 1.15, 2.3, 3.4), jour=1., allee=False):
    sol_tribunal(); mur_tribunal(y, jour=jour); [banc(q, -1.05, 2.8) if allee and (q > 0 or allee == 2) else banc(q) for q in bancs]
    for x in (-2.3, 2.3): lampe((x, y-.5, 3.4), (x*.4, 0, .8), 160, '#9dc0ff', 1., reflet=False)
def couture_devant(h):
    """De dos : le raccord du tricot passe devant, là où on ne le voit pas."""
    for o in h.objets:
        if o.name.startswith('pull') and 'patron' in o.data.attributes:
            d = o.data.attributes['patron'].data; V = np.empty(len(d)*3, np.float32); d.foreach_get('vector', V); R = V.copy(); o.data.attributes['repos'].data.foreach_get('vector', R); V[0::3] = np.mod(np.arctan2(R[0::3], -(R[1::3]-h.cy)), 2*math.pi)*.155*h.taille/1.75/.0095; d.foreach_set('vector', V); o.data.update()
def poche(h, c='R'):
    """La poche du jean : une vraie toile posée sur la cuisse et sur la main, cousue au bord."""
    from mathutils.bvhtree import BVHTree
    from scipy.ndimage import gaussian_filter, grey_dilation
    dg = bpy.context.evaluated_depsgraph_get(); w, k = h.point('wrist.'+c), h.point('finger3-1.'+c); d = (k-w).normalized(); l = d.cross(Vector((0, 0, 1))).normalized(); u = l.cross(d).normalized(); o0 = w+d*.082
    def arbre(L):
        V, F = [], []
        for o in L:
            e = o.evaluated_get(dg).to_mesh(); n = len(V); V += [o.matrix_world@v.co for v in e.vertices]; F += [[n+i for i in q.vertices] for q in e.polygons]
        return BVHTree.FromPolygons(V, F)
    J = arbre([o for o in h.objets if o.name.split('.')[0] in ('pantalon', 'jean')]); C = arbre([o for o in h.chair if o.type == 'MESH' and len(o.data.vertices) > 4000][:1]); S, T = np.linspace(0, .215, 87), np.linspace(-.105, .105, 85)
    def haut(A):
        Z = np.full((87, 85), -.30)
        for i, s_ in enumerate(S):
            for j, t_ in enumerate(T):
                q = A.ray_cast(o0+d*s_+l*t_+u*.075, -u, .36)
                if q[0] is not None: Z[i, j] = .075-q[3]
        return Z
    zj, zc = haut(J), haut(C); zc[:, :] = np.where(zc > zj-.004, zc, -.30); vide_ = zj < -.29; 
    from scipy.ndimage import distance_transform_edt
    I = distance_transform_edt(vide_, return_distances=False, return_indices=True); base = gaussian_filter(zj[tuple(I)], 1.0); D_ = distance_transform_edt(np.pad(~vide_, ((40, 40), (0, 0)), mode='edge'))[40:-40]*.0025; Z = gaussian_filter(grey_dilation(np.maximum(base, zc), size=(7, 7)), 3.2); g = lambda x: np.clip(x, 0, 1)**2*(3-2*np.clip(x, 0, 1)); m = g((.105-np.abs(T))/.040)[None, :]*g((.215-S)/.070)[:, None]*g((D_-.004)/.022)
    X, Y = np.meshgrid(T, S); plis = .0016*np.sin(Y*95+X*40)*np.exp(-Y*9)+.0012*np.sin(X*120+Y*50); Z = base-.006+m*(Z-base+.012+plis); P = [tuple(o0+d*S[i]+l*T[j]+u*Z[i, j]) for i in range(87) for j in range(85)]; j_ = H.mat_tissu('jean_p', '#26364f', '#4a6184', 'jean')
    o = maillage('poche', P, [[i*85+j, i*85+j+1, (i+1)*85+j+1, (i+1)*85+j] for i in range(86) for j in range(84) if not vide_[i:i+2, j:j+2].any()], j_); N_ = len(P); o.data.attributes.new('repos', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.array(P, np.float32).ravel()); [o.data.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', np.full(N_, x, np.float32)) for n, x in (('delave', .75), ('couture', 1.))]; o.modifiers.new('e', 'SOLIDIFY').thickness = .003
    R = [Vector(P[j]) for j in range(8, 77)]; balayage('ourlet', [tuple(q+u*.0015) for q in R], .0036, j_, None, 10); fil = argile('surpiq', '#c98b3c', .8, 0, 0)
    for r in (3, 6):
        for j in range(12, 73, 3): balayage('pt', [tuple(Vector(P[r*85+j])+u*.0012), tuple(Vector(P[r*85+j+2])+u*.0012)], .0010, fil, None, 6)
    zz = max(zc[0, 38:62].max(), base[0, 50]); return o0+u*float(zz), d, u, l
def cle_poche(c0, d, u, l, lueur=.5):
    """La clé dépasse de la poche, dressée, pour qu'on la voie de face."""
    e = (-d*.62+u*.78).normalized(); k = cle(tuple(c0+u*.004+l*.022+e*.030), (0, 0, 0), .30, lueur=lueur); k.rotation_euler = Matrix((l, e.cross(l), e)).transposed().to_euler(); return k
def lisser_ourlet(h, z=.84):
    """Le bas du pull, chiffonné par la position assise : on adoucit les pointes."""
    def bras_(V):
        D = np.full(len(V), 9.)
        for c in 'RL':
            a = np.array(h.point('wrist.'+c)); b = np.array(h.point('finger3-1.'+c)); a = a-(b-a)*2.6; q = np.clip(((V-a)@(b-a))/((b-a)@(b-a)), 0, 1)[:, None]; D = np.minimum(D, np.linalg.norm(V-a-q*(b-a), axis=1))
        return D
    for o in h.objets:
        if o.name.startswith('pull'):
            m = o.data; n = len(m.vertices); V = np.empty(n*3); m.vertices.foreach_get('co', V); V = V.reshape(-1, 3); E = np.empty(len(m.edges)*2, int); m.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); w = (np.clip((z-V[:, 2])/.05, 0, 1))[:, None]*np.clip((bras_(V)-.075)/.04, 0, 1)[:, None]; dg = np.bincount(E.ravel(), minlength=n)[:, None]+1e-9
            for _ in range(60): S = np.stack([np.bincount(E[:, 0], V[E[:, 1], c], n)+np.bincount(E[:, 1], V[E[:, 0], c], n) for c in range(3)], 1)/dg; V = V+(S-V)*w*.5
            m.vertices.foreach_set('co', V.ravel()); m.update()
# ---------- toi et Inès, sur le banc
def couple(sim=True, serre=.55):
    p = TOI((-.27, 0, 0), .04); q = INES((.27, 0, 0), -.04)
    for h in (p, q): h.asseoir(SOL_S, .44, .10); h.tourner('buste', x=.06)
    G = ((.45, .55, .35),)*4
    p.bras('G', p.loc((-.035, -.300, .665)), p.vers((.42, -.90, -.06)), p.vers((.15, .1, 1)), ((.35*serre*2, .55*serre*2, .3),)*4, (.8, .4, -.4)); q.bras('D', q.loc((.105, -.285, .716)), q.vers((-.50, -.86, -.12)), q.vers((-.15, -.05, -1)), ((.5*serre*2, .75*serre*2, .4),)*4, (-.8, .4, -.4)); p.mains['pouceL'] = .35; q.mains['pouceR'] = .45
    p.bras('D', p.loc((-.385, -.135, .735)), p.vers((.06, -.97, -.20)), p.vers((.35, -.2, -1)), ((.25, .3, .2),)*4, (-.8, .6, -.1)); q.bras('G', q.loc((.36, -.33, .655)), q.vers((-.35, -.85, -.2)), (0, 0, -1), 'souple', (.7, .5, -.3)); return p, q
def mains():
    sol_tribunal(); banc(0.); p, q = couple(); habiller_toi(p); lisser_ourlet(p); habiller_ines(q); P = poche(p); k = cle_poche(*P); c = Vector((-.17, -.30, .68)); a = P[0]-P[1]*.02
    lampe((-1.1, -1.5, 1.9), c, 20, '#9dbdff', .5); lampe((.8, -1.2, 1.5), (.08, -.38, .68), 15, '#ff9c4a', .3); lampe(tuple(a+Vector((-.15, -.35, .45))), a, 1.6, '#cfe0ff', .08); lampe(tuple(a+Vector((.02, -.06, .12))), a, .12, '#2f7dff', .04, 'POINT', reflet=False); vue((-1.15, -.62, 1.20), Vector((-.20, -.235, .74)), 47, a, 9)
    k0 = k.location.copy()
    def pose(i): s = interp({0: (.0,), 4: (.0,), 7: (1.,), 11: (1.,), 14: (0,), 21: (0,)}, i)[0]; k.location = k0-P[1]*.012*s+P[2]*.012*s; g = .55+.20*s; p.mains['L'] = ((.35*g*2, .55*g*2, .3),)*4; p.rejouer()
    return .5, pose, [0, 5, 6, 7, 11, 12, 13, 14], None
def duo():
    salle(); p, q = couple(); p.expression('peur', force=.5); q.expression('triste', force=.6); habiller_toi(p); lisser_ourlet(p); habiller_ines(q); P = poche(p); cle_poche(*P); f0 = [figurant(3, (-.95, 1.15, 0), .1, tz=.2), figurant(0, (.86, 1.15, 0), -.05, tz=-.1), figurant(1, (.1, 2.3, 0), 0)]; e = (pt(p)+pt(q))/2
    lum_t(e, 1.); lampe((-.2, -1.6, 1.2), (.0, -.35, .7), 7, '#ffc48a', .3); vue((.0, -4.1, 1.52), (.0, -.1, 1.02), 72, e, 4)
    def pose(i): x, z, tx, tz = interp({0: (.0, .0, .02, .04), 6: (.0, .0, .02, .04), 9: (.25, -.2, .02, .06), 15: (.25, -.25, .10, .14), 27: (.22, -.25, .12, .16)}, i); jeu(p, 'peur', .5, cl(i, 12), (tx, 0, tz), (x, z)); jeu(q, 'triste', .7, cl(i, 5, 20), (.10, 0, .03), (-.05, -.10))
    return .5, pose, seq((0, 6, 3), (6, 16, 1), (20, 23, 1)), lambda: [*tete(p), *tete(q)]
def poche_():
    sol_tribunal(); banc(0.); p, q = couple(); habiller_toi(p); lisser_ourlet(p); P = poche(p); k = cle_poche(*P, .55); a = P[0]+P[2]*.02; lampe((-1.2, -1.0, 1.7), a, 15, '#9dbdff', .4); lampe((.6, -1.2, 1.3), a, 9, '#ff9c4a', .25); lampe(tuple(a+Vector((-.10, -.25, .40))), a, 1.3, '#cfe0ff', .07); g = lampe(tuple(a+Vector((.0, -.05, .13))), a, .16, '#2f7dff', .04, 'POINT', reflet=False); vue(tuple(a+Vector((-.16, -.60, .66))), a+Vector((.01, -.02, -.01)), 84, a, 8); k0 = k.location.copy(); r0 = k.rotation_euler.copy()
    def pose(i): s = interp({0: (.0,), 7: (.0,), 10: (-1.,), 20: (-1.,), 25: (.6,), 43: (.6,)}, i)[0]; k.location = k0-P[1]*.014*s+P[2]*.014*s; k.rotation_euler = (r0.x, r0.y, r0.z+.05*s); g.data.energy = .16+.10*max(0, math.sin(i*.55)); u = .25-.10*s; p.mains['R'] = ((u, u+.05, .2),)*4; p.rejouer()
    return .5, pose, [0, 8, 9, 10, 15, 21, 22, 23, 24, 25, 32, 38], None
def horloge_():
    mur_tribunal(1.); s, mi = horloge((0, .85, 3.05), .9); o = s.parent; h = [c for c in o.children if c.name.startswith('aig') and c is not s and c is not mi][0]; h.rotation_euler = (0, math.radians(267.5), 0); mi.rotation_euler = (0, math.radians(330), 0); lampe((-1.4, -1.6, 4.0), (0, .9, 3.0), 60, '#9dbdff', .7); lampe((1.2, -1.2, 2.4), (0, .9, 3.0), 36, '#ff9c4a', .4); vue((-.05, -3.0, 2.5), (0, .85, 3.0), 92, (0, .85, 3.05), 6)
    def pose(i): q = i//6; t = i % 6; s.rotation_euler = (0, math.radians(200+q*6*2+(9 if t == 0 else 0)), 0)
    return .5, pose, [0, 1, 6, 7, 12, 13], None
def tremble():
    salle(bancs=(0., 1.15, 2.3)); p, q = couple(); p.expression('peur', force=.4); habiller_toi(p); habiller_ines(q); figurant(0, (.95, 1.15, 0), -.05, tz=-.1); figurant(1, (.0, 2.3, 0), 0); e = pt(q); lum_t(e, .9); lampe((-.1, -1.0, 1.5), e, 4, '#ffd0a0', .3); vue((.02, -2.6, 1.30), e+Vector((-.035, 0, -.06)), 118, e, 5)
    def pose(i): b = parle(i, (17, 21), (25, 36)); x, z, tz, tx, f = interp({0: (.0, -.25, .0, .20, 1.), 11: (.0, -.25, .0, .20, 1.), 14: (-.32, .02, .0, .10, .9), 18: (-.28, .03, -.32, .03, .8), 44: (-.28, .03, -.34, .02, .7)}, i); s = .012*math.sin(i*2.6); jeu(q, 'triste', f*(.75 if b > .1 else 1), cl(i, 8, 23, 38), (tx, s*.6, tz+s), (x, z), mouth_open=b, **({'mouth_corner_puller': .25} if i > 34 else {}))
    return .5, pose, seq((0, 9, 2), (8, 19, 1), (19, 36, 2), (36, 41, 1)), None
# ---------- Malik
MAINS_M = ((-.085, -.30, 1.02), (.085, -.30, 1.02))
def malik3(pos, rot, expr='triste', f=.7):
    q = MALIK3(pos, rot)
    for n, s, c in (('D', -1, 0), ('G', 1, 1)): q.bras(n, MAINS_M[c], (-s*.42, -.88, -.18), (-s*.55, 0, -1) if s < 0 else (.55*-1, 0, -1), ((.35, .45, .3),)*4, (s*.8, .5, -.3))
    q.expression(expr, force=f); return q
def entre():
    sol_tribunal(); B = BOI(); M = argile('platre', '#3a5260', .85, .5, 0)
    for x, l in ((-2.3, 3.4), (2.5, 3.0)): boite((x, 2.6, 2.4), (l, .16, 4.8), M, None, 0); [boite((x-l/2+.3+i*.6, 2.50, 1.0), (.585, .06, 2.0), B, None, .008) for i in range(int(l/.6))]; [boite((x-l/2+.3+i*.6, 2.465, 1.25), (.40, .03, 1.1), B, None, .012) for i in range(int(l/.6))]
    boite((.2, 2.6, 3.65), (1.8, .16, 2.4), M, None, 0); [boite((x, 2.5, 1.22), (.13, .2, 2.44), B, None, .015) for x in (-.55, .95)]; boite((.2, 2.5, 2.5), (1.7, .22, .14), B, None, .015); boite((.2, 5.4, 1.6), (4, .1, 3.4), matiere('couloir_t', '#c9a070', .9, .2, emission=.12), None, 0); d = vide('bat', (.90, 2.66, 0), None, (0, 0, 1.75)); boite((-.66, 0, 1.2), (1.32, .06, 2.38), B, d, .01)
    barriere(-.55, 5., .92); q = malik3((.10, .9, 0), .10, 'triste', .7); habiller_malik(q); av = set(bpy.data.objects); mn = menottes(q); g = ESCORTE((.62, 1.85, 0), .12); g.bras('D', (-.26, -.05, .87), (0, -.12, -1), (.9, .35, 0), 'souple', (-.3, .6, -.3)); g.bras('G', (.26, -.05, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); g.expression('froid', force=.4); habiller_escorte(g); LG = [o for o in bpy.data.objects if o not in av or o in mn]+[o for o in q.objets if o not in q.chair]     # l'escorte, les menottes, les vêtements; e = pt(q)
    lampe((.2, 4.4, 2.8), (.2, 1., 1.2), 260, '#ffb565', .7, reflet=False); lampe((-1.7, -2.2, 2.5), (0, .5, 1.5), 105, '#9dbdff', .9); lampe((1.6, -1.6, 1.9), (0, .5, 1.4), 60, '#ffab66', .5); w = q.point('wrist.R'); lampe((.1, -.6, 1.3), w, 2.2, '#cfe0ff', .15); vue((-.05, -3.7, 1.48), (.12, .5, 1.24), 72, (.08, .4, 1.55), 4)
    P0 = {}
    def pose(i):
        t = interp({0: (.95,), 20: (0,), 30: (0,)}, i)[0]; tx, tz, x, z = interp({0: (.24, 0, 0, -.2), 17: (.22, 0, 0, -.2), 20: (.14, .05, .2, .0), 24: (.04, .20, .2, .02), 28: (.04, .22, .2, .02)}, i); L = set(mn)|set(q.objets)
        q.pos = np.array([.10, .9, 0.])-np.array([0, 0, 0]); jeu(q, 'triste', .75, cl(i, 10), (tx, 0, tz), (x, z))
        for o in bpy.data.objects:
            if o.parent is None and (o in LG or o in q.objets or o in q.chair):
                if o in q.chair: P0[o.name] = o.location.copy()
                b = P0.setdefault(o.name, o.location.copy()); o.location = b+Vector((.0, t, .014*abs(math.sin(i*.52))*(t > 0)))
    return .55, pose, seq((0, 20, 2), (20, 27, 1)), None
def boxe(cam):
    """Malik dans le box, de près."""
    sol_tribunal(); mur_tribunal(2.4, fen=(-2.6, 2.6)); barriere(-.42, 5., .92); q = malik3((0, 0, 0), .06); q.appui('G', .5); habiller_malik(q); menottes(q); e = pt(q); g = ESCORTE((.78, 1.35, 0), .15); g.expression('froid', force=.4); g.bras('D', (-.26, -.05, .87), (0, -.12, -1), (.9, .35, 0), 'souple', (-.3, .6, -.3)); g.bras('G', (.26, -.05, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_escorte(g, sim=False)
    lampe((-1.6, -2.1, 2.5), e, 82, '#9dbdff', .8); lampe((1.4, -1.7, 1.75), e, 46, '#ffa560', .4); lampe((-.6, 1.1, 2.6), e, 60, '#ffc890', .4, reflet=False)
    if cam == 'a': vue((.05, -3.2, 1.62), e+Vector((.02, 0, -.10)), 128, e, 5)
    elif cam == 'b': vue((-.25, -3.2, 1.60), e+Vector((.01, 0, -.03)), 186, e, 7)
    else: vue((.12, -3.2, 1.62), e+Vector((-.01, 0, -.055)), 152, e, 6)
    return q
def malik_():
    q = boxe('a')
    def pose(i): tx, tz, x, z, f, o = interp({0: (.18, -.10, -.1, -.2, .9, 0), 12: (.18, -.10, -.1, -.2, .9, 0), 16: (.12, -.06, -.2, -.02, .9, .0), 26: (.10, -.10, -.2, -.02, .9, 0), 29: (.05, -.02, .22, .02, .8, .35), 33: (.0, .14, .14, .02, .8, .4), 42: (.0, .14, .14, .02, .8, .35)}, i); jeu(q, 'triste', f, cl(i, 6, 21), (tx, 0, tz), (x, z), **(yo(o) if o else {}))
    return .55, pose, seq((0, 12, 3), (6, 9, 1), (12, 17, 1), (21, 34, 1)), lambda: tete(q, .17)
def sourit():
    q = boxe('b')
    def pose(i): s, f, b = interp({0: (.0, .85, .0), 2: (.05, .8, 0), 9: (.55, .55, .05), 14: (.75, .45, .08), 34: (.85, .42, .10)}, i); jeu(q, 'triste', f, cl(i, 12, 27), (.01, .02*math.sin(i*.2), .13), (.12, .02), mouth_corner_puller=s, mouth_open=b, mouth_depression=.0)
    return .55, pose, seq((0, 15, 1), (15, 34, 3), (27, 30, 1)), None
def voit_main():
    sol_tribunal(); banc(0.); banc(1.15); p, q = couple(); p.expression('peur', force=.6); habiller_toi(p); lisser_ourlet(p); habiller_ines(q); P = poche(p); k = cle_poche(*P, .6); a = P[0]+P[2]*.02; e = pt(p); lampe((-1.7, -2.3, 2.6), (-.3, 0, 1.0), 85, '#9dbdff', .9); lampe((1.6, -1.8, 1.9), (0, 0, 1.), 50, '#ffab66', .5); lampe((-.7, -1.1, 1.3), a, 5, '#cfe0ff', .12, 'SPOT', 40); lampe(tuple(a+Vector((0, -.08, .12))), a, .2, '#2f7dff', .04, 'POINT', reflet=False); vue((-.50, -3.3, 2.0), a+Vector((.06, 0, .19)), 104, a, 5); k0 = k.location.copy()
    def pose(i): s = interp({0: (0,), 9: (0,), 13: (1.,), 23: (1.,)}, i)[0]; k.location = k0+P[1]*.010*s-P[2]*.010*s; x, z, tx = interp({0: (-.1, .05, .02), 8: (-.1, .05, .02), 11: (-.05, -.25, .06), 23: (-.05, -.25, .14)}, i); jeu(p, 'peur', .7, cl(i, 14), (tx, 0, -.05), (x, z)); jeu(q, 'triste', .5, 0, (.05, 0, .1), (0, 0))
    return .5, pose, seq((0, 8, 7), (9, 17, 1), (17, 23, 3)), None
def comprend():
    q = boxe('c')
    def pose(i):
        n = .15*math.sin((i-31)*.62)*(1 if 31 <= i <= 46 else 0); f, s, o, x, z, tx = interp({0: (.45, .6, .0, .10, -.12, .02), 3: (.5, .45, .3, .10, -.2, .02), 8: (.9, .0, .75, .08, -.2, .05), 15: (1., .0, .6, .08, -.2, .06), 18: (1., 0, .35, .10, .03, .03), 50: (1.05, 0, .25, .10, .03, .04)}, i); jeu(q, 'peur' if 4 <= i < 17 else 'triste', f*.9, cl(i, 13, 27), (tx, 0, .13+n), (x-n*.8, z), mouth_corner_puller=s, **yo(o))
    return .55, pose, seq((0, 9, 1), (13, 19, 1), (24, 30, 1), (30, 48, 1)), None
# ---------- le juge, la salle
def juge_():
    mur_tribunal(2.3, fen=(-3.2, 3.2)); estrade(); balance_or((0, 2.12, 3.05), .9); pupitre_lampe((-.62, .02, 1.15)); h = JUGE((0, .48, .30), 0); h.asseoir(.50, .30, .10); h.tourner('buste', x=.10); h.expression('froid', force=.4); pa = argile('feuille_j', '#e4ddc8', .7, .2, 0); L = [boite((0, .02, 1.215+0*k), (.21, .004+.0028*k, .24), pa, None, 0, (.35, 0, .02*math.sin(k*3))) for k in range(5)]
    [setattr(o, 'location', (.0, -.02+k*.004, 1.272)) for k, o in enumerate(L)]
    for n, s in (('D', -1), ('G', 1)): h.bras(n, h.loc((s*.150, .095, 1.210)), (-s*.25, -.90, .35), (-s*1, -.1, .0), ((.25, .3, .2),)*4, (s*.9, .4, -.3))
    habiller_juge(h); e = pt(h); lampe((-1.7, -1.9, 3.0), e, 92, '#9dbdff', .8); lampe((1.5, -1.5, 2.2), e, 50, '#ffab66', .5); lampe((.6, 1.5, 3.2), e, 50, '#ffc890', .4, reflet=False); vue((.10, -3.7, 1.70), (0, .3, 1.50), 108, e, 5); L0 = [o.location.copy() for o in L]
    def pose(i): dz = interp({0: (.0,), 4: (.03,), 6: (-.002,), 9: (.025,), 11: (-.002,), 26: (-.002,)}, i)[0]; [setattr(o, 'location', l+Vector((.004*math.sin(k*5)*(i < 10), -.55*max(0, dz), dz*.6))) for k, (o, l) in enumerate(zip(L, L0))]; tx, z, tz = interp({0: (.26, -.25, 0), 13: (.26, -.25, 0), 16: (.20, .06, 0), 21: (.02, .02, .06), 27: (.02, .02, .06)}, i); jeu(h, 'froid', .45, cl(i, 12), (tx, 0, tz), (0, z)); h.lunettes('#1b1b1e', av=.031); h.chair += h.objets[-5:]
    return .5, pose, seq((0, 12, 1), (12, 22, 1)), None
def plongee():
    sol_tribunal(); mur_tribunal(7.2, fen=(-2.6, 2.6)); o = set(bpy.data.objects); estrade(5.0); balance_or((0, 7.0, 3.1)); pupitre_lampe((-.62, 5.02, 1.15)); barriere(1.6, 5.6)
    for y in (0., -1.15, -2.3): banc(y, 0, 4.2, 1)
    j = JUGE((0, 5.48, .30), 0); j.asseoir(.50, .30, .10); [j.bras(n, j.loc((s*.2, 5.1, 1.19)), (-s*.3, -.9, 0), (0, 0, -1), 'souple', (s*.9, .4, -.3)) for n, s in (('D', -1), ('G', 1))]; habiller_juge(j, sim=False)
    p = TOI((.27, 0, 0), math.pi); q = INES((-.27, 0, 0), math.pi)
    for h in (p, q): h.asseoir(SOL_S, .44, .10); h.bras('D', (-.12, -.32, .66), (.45, -.8, -.25), (0, 0, -1), 'souple', (-.7, .5, -.3)); h.bras('G', (.12, -.32, .66), (-.45, -.8, -.25), (0, 0, -1), 'souple', (.7, .5, -.3))
    habiller_toi(p, sim=False); habiller_ines(q, sim=False); B = BOI(); [boite(c, t, B, None, .015) for c, t in (((-2.9, 3.0, .5), (1.5, .10, 1.0)), ((-2.15, 3.7, .5), (.10, 1.5, 1.0)))]; m = malik3((-2.75, 3.7, 0), 1.0); habiller_malik(m, sim=False); menottes(m); g = ESCORTE((-3.2, 4.3, 0), .8); bras_ballants(g); habiller_escorte(g, sim=False)
    for i, (x, y) in enumerate(((1.25, 0), (-1.4, -1.15), (.75, -1.15), (-.55, -2.3), (1.5, -2.3))): figurant(i, (x, y, 0), math.pi)
    lampe((-3.5, 2, 6.5), (0, 2, 0), 1150, '#9dbdff', 2.2, reflet=False); lampe((3.2, 0, 5.5), (0, 2, .5), 620, '#ffab66', 1.4, reflet=False); lampe((0, 4.2, 4.8), (0, 5.4, 1.2), 420, '#ffd9a4', .3, 'SPOT', 50, reflet=False); lampe((.2, -.6, 4.6), (.27, 0, .8), 420, '#ffc890', .15, 'SPOT', 24, reflet=False); vue((.6, -6.2, 7.6), (-.10, 2.1, .55), 40, (0, 1.5, .8), 11)
    def pose(i): pass
    return .6, pose, [0], None
def leve():
    salle(); p = TOI((-.27, -.10, 0), .02); p.appui('D', .5); p.expression('peur', force=.7); p.tourner('buste', x=.06); p.bras('D', (-.25, -.10, .93), (.12, -.75, -.65), (.6, .1, -.6), 'poing', (-.6, .6, -.3)); p.bras('G', (.29, -.16, .86), (.25, -.35, -.9), (-.9, .1, -.1), 'souple', (.5, .6, -.2)); habiller_toi(p); LT = list(p.objets); P0 = {o.name: o.location.copy() for o in p.objets if o.parent is None}
    q = INES((.30, .0, 0), -.02); q.asseoir(SOL_S, .44, .10); q.bras('D', (-.10, -.32, .66), (.45, -.8, -.25), (0, 0, -1), 'souple', (-.7, .5, -.3)); q.bras('G', (.12, -.32, .66), (-.45, -.8, -.25), (0, 0, -1), 'souple', (.7, .5, -.3)); q.expression('triste', force=.4); habiller_ines(q); figurant(3, (-.98, 1.15, 0), .1, tz=.15); figurant(0, (.95, 1.15, 0), -.1); figurant(1, (.05, 2.3, 0), 0); e = pt(p); lum_t(e+Vector((0, 0, -.2)), 1.05); vue((.02, -4.3, 1.45), (-.04, 0, 1.34), 76, e, 4.5)
    def pose(i):
        t = interp({0: (.42,), 2: (.40,), 11: (.0,), 29: (0,)}, i)[0]; x, tz, f, o = interp({0: (.0, .0, .6, .1), 16: (.0, .0, .7, .1), 18: (.4, .0, .9, .6), 23: (.35, .30, 1., .75), 29: (.35, .36, 1., .75)}, i); jeu(p, 'peur', f, cl(i, 12), (.02+.2*t, 0, tz), (x, .0), **yo(o))
        for o_ in p.chair: P0[o_.name] = o_.location.copy()
        for o_ in set(LT)|set(p.objets)|set(p.chair):
            try: n_ = o_.name
            except ReferenceError: continue
            if n_ in P0: o_.location = P0[n_]+Vector((0, .10*t, -t))
        if i < 24: jeu(q, 'triste', .4+.02*i, 0, (.05-.18*min(1, i/12), 0, .02-.30*min(1, i/12)), (-.2, .15))
    return .5, pose, seq((0, 12, 1), (12, 24, 1)), None
def chaise():
    sol_tribunal(); mur_tribunal(3.6); banc(-1.35, .0, 3.4); m = MAMAN((.0, .55, 0), .10); m.appui('D', .5); m.bras('D', (-.24, -.08, .82), (0, -.2, -1), (.9, .35, 0), 'crispee', (-.3, .6, -.3)); m.bras('G', (.24, -.08, .82), (0, -.2, -1), (-.9, .35, 0), 'crispee', (.3, .6, -.3)); habiller_maman(m); T = bois_use('chaise', '#4a2a16', '#8f5c34', 'z', .4, .3); c = vide('chaise', (.03, .95, 0))
    boite((0, 0, .45), (.44, .42, .045), T, c, .02); [balayage('p', [(x, y, 0), (x*.94, y*.94, .44)], .019, T, c) for x in (-.19, .19) for y in (-.18,)]; [balayage('p', [(x, .18, 0), (x*.97, .19, .45), (x, .26, .98)], .019, T, c) for x in (-.19, .19)]; [boite((0, .20+.10*(z-.45), z), (.38, .022, .07), T, c, .01) for z in (.62, .78, .94)]
    lampe((-1.3, -.9, 1.5), (0, .7, .2), 44, '#9dbdff', .5); lampe((1.2, -.3, .9), (.0, .7, .2), 30, '#ff9c4a', .3); lampe((.4, 2.6, 1.6), (0, .8, .1), 46, '#ffb877', .4, reflet=False); bpy.data.objects.remove([o for o in bpy.data.objects if o.name.startswith('Cube')][-1]) if False else None; vue((-.55, -.95, .30), (.03, .78, .30), 46, (.03, .75, .2), 4)
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and -1.7 < o.location.y < -.9 and o.location.z > .1: bpy.data.objects.remove(o)
    def pose(i): d = interp({0: (.0,), 5: (.0,), 7: (.07,), 9: (.12,), 11: (.24,), 14: (.27,), 28: (.27,)}, i)[0]; c.location = (.03+.006*(-1)**i*(5 < i < 14), .80+d, 0); c.rotation_euler = (.03*(5 < i < 13)*(-1)**i, 0, .12+.35*d)
    return .5, pose, [0, 6, 7, 8, 9, 10, 11, 12, 13, 14], None
def publics(assis=True, tz=None):
    R = []; T = tz or {}
    for i, (x, y) in enumerate(((-1.0, 2.3), (-.25, 3.4), (.06, 1.15), (-1.5, 1.15), (.0, 2.3))): R.append(figurant(i, (x, y, 0), 0, assis, 'choc' if not assis else 'neutre', .6, T.get(i, 0)))
    return R
def maman_debout(pos=(.72, 2.9, 0), rot=-.10):
    m = MAMAN(pos, rot); m.appui('G', .5); m.expression('triste', force=.9); m.bras('D', (-.085, -.235, .905), (.80, -.12, -.55), (.25, .95, .1), ((.35, .45, .3),)*4, (-.75, .5, -.4)); m.bras('G', (.075, -.262, .935), (-.80, -.10, -.55), (-.25, .95, .1), ((.45, .55, .35),)*4, (.75, .5, -.4)); habiller_maman(m); return m
def debout():
    salle(4.6, allee=2); m = maman_debout(); publics(tz={0: .8, 1: .9, 2: 1.0, 3: .7, 4: .9}); p = TOI((.20, -.1, 0), .75); p.appui('D', .5); p.expression('peur', force=.9, eye_left_opened_up=.6, eye_right_opened_up=.6, mouth_open=.18); p.tourner('buste', z=.25).tourner('tete', z=.75); p.regard(.4, .0); bras_ballants(p); habiller_toi(p); e = pt(m); lampe((-.4, 1.0, 3.0), e, 105, '#ffd3a0', .4, 'SPOT', 34, reflet=False); lampe((1.9, .9, 2.2), e, 48, '#ffab66', .5, reflet=False); lampe((-1.7, -2.3, 2.6), (.2, 0, 1.4), 66, '#9dbdff', .9); lampe((1.4, -1.6, 1.8), (.2, 0, 1.5), 16, '#ffab66', .5); vue((.78, -3.6, 1.62), (.53, 2.9, 1.10), 66, e, 3.6)
    def pose(i): z, tx = interp({0: (-.22, .18), 5: (-.22, .18), 8: (.02, .10), 12: (.02, .02), 22: (.02, .02)}, i); jeu(m, 'triste', 1., cl(i, 6), (tx, 0, .0), (-.10, z))
    return .55, pose, seq((0, 13, 2), (5, 12, 1)), lambda: tete(m, .2)
def dit():
    salle(4.6, (1.15, 2.3, 3.4), allee=True); m = maman_debout(); figurant(3, (.0, 3.4, 0), .0, tz=.8); e = pt(m); lampe((-.9, 1.3, 2.6), e, 60, '#9dbdff', .6); lampe((1.9, 1.7, 1.9), e, 44, '#ffab66', .4); lampe((1.1, 4.5, 2.7), e, 50, '#ffc890', .4, reflet=False); vue((.52, -.2, 1.60), e+Vector((-.01, 0, -.045)), 152, e, 6)
    def pose(i): b = parle(i, (0, 7), (14, 19)) if i != 0 else .12; tx, z, f = interp({0: (.02, .02, .8), 9: (.02, .02, .9), 13: (.03, .02, 1.), 19: (.03, .02, 1.1), 28: (.10, .0, 1.2)}, i); jeu(m, 'triste', f*(.75 if b > .1 else 1), cl(i, 10, 23), (tx, 0, .0), (-.08, z), mouth_open=b)
    return .55, pose, seq((0, 20, 1), (22, 27, 1)), lambda: tete(m, .2)
def explose():
    salle(4.6, allee=True); m = maman_debout(); L = [figurant(i, (x, y, 0), r, a, 'choc', .8, tz, 0) for i, x, y, r, a, tz in ((0, -1.35, 1.15, .9, False, .7), (1, -.55, 2.3, 1.2, False, .5), (2, .10, 1.15, 1.0, False, .7), (3, -1.35, 3.4, 1.0, False, .3), (4, .02, 3.4, .9, False, .4))]; p = TOI((-.52, -.1, 0), .75); p.appui('D', .5); p.expression('peur', force=1., mouth_open=.3); p.tourner('buste', z=.25).tourner('tete', z=.75); bras_ballants(p); habiller_toi(p); q = INES((.42, .0, 0), .10); q.asseoir(SOL_S, .44, .10); q.expression('choc', force=.8); q.tourner('buste', z=.2).tourner('tete', z=.35, x=-.1); q.bras('D', (-.14, -.32, .68), (.45, -.8, -.25), (0, 0, -1), 'crispee', (-.7, .5, -.3)); q.bras('G', (.12, -.32, .66), (-.45, -.8, -.25), (0, 0, -1), 'crispee', (.7, .5, -.3)); habiller_ines(q)
    P0 = {}
    for h in L: P0[h] = {o.name: o.location.copy() for o in h.objets if o.parent is None}
    c = (.2, 1., 1.3); lampe((-2.2, -2.3, 3.0), c, 190, '#9dbdff', 1.); lampe((2.2, -1.4, 2.2), c, 90, '#ffab66', .6); lampe((-.4, 1.0, 3.2), pt(m), 260, '#ffd3a0', .4, 'SPOT', 34, reflet=False); vue((.40, -4.6, 2.35), (.06, .8, 1.14), 52, pt(m), 8)
    def pose(i):
        for j, h in enumerate(L):
            t = max(0, min(1, (i-j*.8)/4)); 
            for o in h.objets:
                if o.name in P0[h]: o.location = P0[h][o.name]+Vector((0, 0, -.30*(1-t) if j else .012*math.sin(i*2)))
    return .6, pose, seq((0, 9, 1), (9, 17, 3)), None
def lache():
    sol_tribunal(); banc(0.); p, q = couple(); av0 = set(p.objets); habiller_toi(p); lisser_ourlet(p); habiller_ines(q); c = (p.point('finger3-1.L')+q.point('finger3-1.R'))/2; P0 = {o.name: o.location.copy() for o in q.objets if o.parent is None}; LI = list(q.objets); lampe(tuple(c+Vector((-.7, -.6, .7))), c, 8.5, '#9dbdff', .3); lampe(tuple(c+Vector((.6, -.5, .35))), c, 5.5, '#ff9c4a', .2); lampe(tuple(c+Vector((.1, .5, .6))), c, 4, '#cfe0ff', .2, reflet=False); vue(tuple(c+Vector((-.03, -.85, .42))), c+Vector((.03, 0, .0)), 88, c, 9)
    def pose(i):
        o, d = interp({0: (0, 0), 3: (0, 0), 8: (.8, .0), 13: (1., .055), 18: (1., .13), 26: (1., .21)}, i); q.mains['R'] = ((.55*(1-o)+.10*o, .82*(1-o)+.18*o, .4*(1-o)+.1*o),)*4; q.mains['pouceR'] = .45*(1-o); q.rejouer(); s = min(1, max(0, (i-12)/10)); p.mains['L'] = ((.38-.18*s, .6-.3*s, .3-.15*s),)*4; p.rejouer()
        for e in q.chair: P0[e.name] = e.location.copy()
        for e in list(q.chair)+[e for e in LI if e not in q.chair]:
            try: n = e.name
            except ReferenceError: continue
            if n in P0: e.location = P0[n]+Vector((d, d*.35, d*.45))
    return .5, pose, seq((0, 6, 3), (4, 20, 1), (20, 26, 2)), None
# ---------- six mois plus tard
def dehors_malik(cam):
    dehors(); q = MALIK((-.12 if cam == 'large' else 0, -.2, 0), .10); q.appui('G', .8); q.expression('triste', force=.4); q.bras('D', (-.29, -.05, .90), (0, -.12, -1), (.9, .35, 0), 'tient', (-.3, .6, -.3)); q.bras('G', (.27, -.02, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_malik(q); e = pt(q); w = q.point('finger3-1.R'); s = vide('sac', w+Vector((0, 0, -.02))); t = argile('sac_t', '#5a4a36', .9, .4, 0); f = lambda P: smax(np.maximum(np.abs(P[:, 0])-.05, np.maximum(np.abs(P[:, 1])-.16, np.abs(P[:, 2]+.30)-.12)), -1., .01)-.03+.006*np.sin(P[:, 1]*30+P[:, 2]*22)+bosses(P, .006, 9, 3); sculpter('sac', f, (-.12, -.24, -.50), (.12, .24, -.10), .009, t, s); [balayage('anse', lisser_pts([(x, -.09, -.17), (x*.4, -.05, -.05), (0, 0, .0), (x*.4, .05, -.05), (x, .09, -.17)], 20), .008, t, s) for x in (-.03, .03)]
    so = lampe((2.4, -4.6, 4.0), (0, 0, 1), 5.0, '#ffe2b4', .03, 'SUN', reflet=False); so.data.angle = .02; lampe((-3.0, -3.5, 3.0), e, 330, '#dce8ff', 2.); lampe((.6, -2.6, .3), e, 60, '#ffdcae', 1.2); return q, e
def soleil():
    q, e = dehors_malik('large'); vue((-.35, -6.2, 1.05), (.10, .3, 1.72), 58, e, 6)
    def pose(i): tx, x, z, o = interp({0: (.22, 0, -.2, 0), 9: (.22, 0, -.2, 0), 13: (.10, .0, .1, .3), 19: (-.10, .1, .15, .1), 34: (-.16, .1, .12, .0)}, i); jeu(q, 'triste', .4, cl(i, 6, 23), (tx, 0, .06), (x, z), **(yo(o) if o else {}))
    return .3, pose, seq((0, 9, 4), (9, 20, 1), (23, 26, 1)), lambda: tete(q, .2)
def yeux():
    q, e = dehors_malik('gros'); vue((-.25, -3.4, 1.60), e+Vector((.01, 0, -.03)), 150, e, 5)
    def pose(i): c, tx, f, s = interp({0: (.15, -.04, .5, .0), 12: (.2, -.05, .5, .0), 15: (.55, -.07, .45, .0), 19: (1., -.12, .4, .05), 28: (1., -.20, .3, .25), 38: (1., -.22, .2, .42), 47: (1., -.22, .15, .5)}, i); jeu(q, 'triste', f, c, (tx+.012*math.sin(i*.35), 0, .10), (.05, .05), mouth_corner_puller=s, mouth_depression=.2*(1-s*2))
    return .3, pose, seq((0, 12, 4), (12, 20, 1), (20, 39, 2), (39, 47, 4)), lambda: tete(q, .2)
def attend():
    coin_lit(allume=False); m = maman_assise(expr='triste', f=.3); bpy.data.materials['nuitv'].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = rgb('#c9dcf0'); bpy.data.materials['nuitv'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .75; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('bk')]; e = pt(m); c0 = (m.point('finger3-1.R')+m.point('finger3-1.L'))/2; o = boite(tuple(c0+Vector((0, -.05, .025))), (.16, .23, .0025), argile('convoc', '#e6dfca', .7, .2, 0), None, 0, (.22, 0, -.25))
    lampe((-1.0, -.2, 2.5), e, 60, '#cfe0ff', .7); lampe((-1.4, -2.3, 2.2), e, 74, '#b9d2ff', .9); lampe((1.6, -1.6, 1.7), e, 40, '#ffc08a', .5); vue((.10, -4.2, 1.42), (.10, .1, .98), 82, e, 5)
    def pose(i): tx, tz, x, z, f, s = interp({0: (.22, .0, 0, -.22, .7, 0), 8: (.22, 0, 0, -.22, .7, 0), 11: (.14, -.05, -.25, .05, .55, 0), 17: (-.02, -.40, -.25, .06, .35, .15), 29: (-.03, -.42, -.25, .06, .3, .25)}, i); jeu(m, 'triste', f, cl(i, 6, 21), (tx, 0, tz), (x, z), mouth_corner_puller=s)
    return .45, pose, seq((0, 6, 3), (6, 18, 1), (21, 24, 1)), lambda: tete(m)
def barre():
    salle(5.2, (1.6, 2.8)); m = MAMAN((0, 0, 0), .05); m.bras('D', (-.17, -.30, 1.0), (.25, -.9, -.2), (0, 0, -1), ((.4, .6, .4),)*4, (-.8, .5, -.4)); m.bras('G', (.15, -.30, 1.0), (-.25, -.9, -.2), (0, 0, -1), ((.4, .6, .4),)*4, (.8, .5, -.4)); m.expression('triste', force=.8); habiller_maman(m); B = BOI(); boite((0, -.40, .955), (1.5, .12, .06), B, None, .022); boite((0, -.38, .47), (1.4, .05, .92), B, None, .012); figurant(1, (-.75, 1.6, 0), 0); figurant(2, (.8, 1.6, 0), 0); e = pt(m); lum_t(e, 1.05); vue((.12, -3.5, 1.50), e+Vector((-.02, 0, -.17)), 104, e, 4.5)
    def pose(i): b = parle(i, (18, 25)); tx, tz, x, z, f = interp({0: (.04, .02, .0, .04, .8), 7: (.04, .02, .0, .04, .8), 9: (.04, .02, .30, -.10, .9), 14: (.12, -.04, .25, -.18, 1.), 17: (.05, .0, .0, .03, .8), 25: (.05, .0, .02, .03, .9)}, i); jeu(m, 'triste', f*(.75 if b > .1 else 1), cl(i, 7, 15), (tx, 0, tz), (x, z), mouth_open=b)
    return .5, pose, seq((0, 7, 3), (6, 25, 1)), lambda: tete(m)
# ---------- ce soir, à ta porte
def frappe():
    r = chambre(); d = r['porte']; d.rotation_euler = (0, 0, 0); p = TOI((-.42, -.55, 0), math.pi-.35); p.appui('D', .7); p.expression('peur', force=.7); p.bras('D', (-.21, -.26, 1.14), (.25, -.85, .05), (.55, .1, -.75), 'pince', (-.7, .4, -.6)); p.bras('G', (.27, -.03, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_toi(p); couture_devant(p); a = Vector((.8, 1.75, 1.2)); boite((.84, 1.80, .012), (1.0, .03, .016), matiere('rai', '#ffb765', .5, 0, emission=9), None, 0); lampe((.84, 1.70, .05), (.8, .2, 0), 9, '#ffab55', .3, reflet=False); fenetre_pluie(2300, cible=(-.55, 2, 2.7), k=.42); lampe((-1.9, -2.7, 2.4), (0, .2, 1.2), 95, '#86adff', .9); lampe((1.6, -1.2, 2.2), a, 30, '#ffb877', .5, reflet=False); vue((-.12, -4.4, 1.55), (.10, .6, 1.28), 62, a, 5)
    def pose(i): k = i in (1, 4, 7); d.rotation_euler = (0, 0, .010 if k else 0); d.location.y = 1.8+(-.006 if k else 0); tz = interp({0: (.35,), 2: (.35,), 7: (-.10,), 20: (-.12,)}, i)[0]; jeu(p, 'peur', .7, 0, (.04, 0, tz), (0, 0))
    return .55, pose, seq((0, 9, 1)), None
def seuil(cam):
    chambre(); q = INES((.80, 1.72, 0), -.18); q.appui('G', .6); q.expression('triste', force=.7)
    G = ((.08, .12, .06), (.09, .13, .07), (.11, .15, .08), (.14, .18, .10)); DM, NM = (.42, -.80, -.30), (.05, -.42, .90)
    if cam == 'fin': q.bras('D', (-.170, -.300, 1.225), DM, NM, G, (-.7, .3, -.7)); q.bras('G', (.170, -.300, 1.225), (-.42, -.80, -.30), (-.05, -.42, .90), G, (.7, .3, -.7)); [q.mains.__setitem__('pouce'+c, .0) for c in 'RL']
    else: q.bras('D', (-.075, -.215, .925), (.80, -.12, -.45), (.25, .95, .1), ((.35, .45, .3),)*4, (-.75, .5, -.4)); q.bras('G', (.075, -.245, .955), (-.80, -.10, -.45), (-.25, .95, .1), ((.45, .55, .35),)*4, (.75, .5, -.4))
    habiller_ines(q); e = pt(q); contre_jour(2600); lampe((1.45, 2.6, 2.3), e, 34, '#ffb066', .25, reflet=False); fenetre_pluie(2300, cible=(-.45, 2, 2.6), k=.42); lampe((-.55, -.4, 2.2), e, 30, '#9dbdff', .5); lampe((1.6, -.2, 1.8), e, 26, '#ffb272', .4); return q, e
def ines_porte():
    q, e = seuil('a'); vue((.42, -2.6, 1.52), (.80, 1.72, 1.20), 74, e, 5)
    def pose(i): x, z, tx, tz = interp({0: (.0, -.2, .22, .05), 6: (.0, -.2, .22, .05), 10: (-.05, .02, .16, .05), 14: (-.04, .02, .02, .02), 40: (-.04, .02, .02, .0)}, i); jeu(q, 'triste', interp({0: (.9,), 14: (.8,), 30: (.6,)}, i)[0], cl(i, 4, 19, 33), (tx, 0, tz), (x, z))
    return .5, pose, seq((0, 4, 3), (4, 15, 1), (19, 22, 1), (33, 36, 1)), lambda: tete(q)
def ines_dit():
    q, e = seuil('a'); vue((.50, -1.4, 1.52), e+Vector((-.01, 0, -.045)), 138, e, 6)
    def pose(i): b = parle(i, (1, 5), (8, 18)); tx, tz, x, z, f = interp({0: (.03, .0, -.02, .02, .7), 8: (.03, .0, -.02, .02, .8), 14: (.02, -.05, -.02, .02, .9), 26: (.03, -.06, .0, .03, 1.)}, i); jeu(q, 'triste', f*(.8 if b > .1 else 1), cl(i, 6, 20), (tx, .03, tz), (x, z), mouth_open=b)
    return .5, pose, seq((0, 19, 1), (20, 23, 1)), None
def fin3():
    q, e = seuil('fin'); m_ = lambda c: (q.point('wrist.'+c)+q.point('finger3-1.'+c))/2; c0, c1 = m_('R'), m_('L'); d = (q.point('finger3-1.R')-q.point('wrist.R')).normalized(); n = Vector(q.monde((.05, -.42, .90))-q.pos).normalized(); n = (n-d*n.dot(d)).normalized(); k = cle(tuple(c0+n*.030-d*.045), (0, 0, 0), .27, lueur=.5); l = d.cross(n); k.rotation_euler = Matrix((l, -n, -d)).transposed().to_euler() if False else Matrix((-l, -n, -d)).transposed().to_euler()
    lampe(tuple(c0+Vector((-.25, -.55, .45))), c0, 2.4, '#cfe0ff', .12); lampe(tuple(c0+Vector((0, -.12, .16))), c0, .20, '#2f7dff', .05, 'POINT', reflet=False); lampe(tuple(c1+Vector((.30, -.5, .40))), c1, 3.2, '#ff9c4a', .15); vue((.50, -1.7, 1.78), (e+(c0+c1)/2)/2+Vector((-.01, .0, -.01)), 106, e+Vector((0, -.12, 0)), 8)
    def pose(i): x, z, tx, tz, f = interp({0: (-.10, -.25, .16, .0, .8), 5: (-.10, -.25, .16, .0, .8), 8: (-.03, .02, .10, .0, .9), 12: (-.03, .02, .03, .0, .9), 42: (-.03, .02, .03, .0, 1.)}, i); jeu(q, 'triste', f, cl(i, 6), (tx, 0, tz), (x, z), **yo(.15 if i > 8 else 0.0))
    return .5, pose, seq((0, 4, 3), (4, 13, 1), (27, 28, 1)), None
F = dict(mains=mains, duo=duo, poche=poche_, horloge=horloge_, tremble=tremble, entre=entre, malik=malik_, sourit=sourit, voit_main=voit_main, comprend=comprend, juge=juge_, plongee=plongee, leve=leve, chaise=chaise, debout=debout, dit=dit, explose=explose, lache=lache, soleil=soleil, yeux=yeux, attend=attend, barre=barre, frappe=frappe, ines_porte=ines_porte, ines_dit=ines_dit, fin=fin3)
A.F = F
if __name__ == '__main__':
    if sys.argv[1] == 'rendre': _, _, nom, D, l, h, e = sys.argv; rendre_plan(nom, D, int(l), int(h), int(e))
    else:
        _, _, nom, I, s, l, h, e = sys.argv; vider(); t = time.time(); ex, pose, U, zo = F[nom]()
        for i in I.split(','):
            pose(int(i)); print('construit', nom, i, round(time.time()-t))
            if zo: print('zone', [round(q, 2) for q in cadre_ecran(zo())])
            rendre(s.replace('#', i), int(l), int(h), int(e), exposition=ex, rebonds=4); bpy.context.scene.render.use_border = False; print('fini', nom, i, round(time.time()-t), flush=True)
