"""Test de 10 s (240 images, 24 i/s). Usage : python src/serie3d/film.py <brouillon|final> <dossier> <début> <fin> [pas] [largeur]
Une image = une pose calculée (aucune simulation) : chaque image peut être rendue seule, dans n'importe quel ordre."""
import sys; from cour import *; import vedette; from vedette import *
from scipy.interpolate import PchipInterpolator as Pch
PI = math.pi; NX, IX, YS = -.40, .42, -7.0
M4 = lambda n: np.array([MAIN[n]]*4 if not isinstance(MAIN[n][0], tuple) else MAIN[n], float)
MAIN['plate'] = ((-.05, 0., 0.),)*4; MAIN['ecartee'] = (-.10, .05, .05); MAIN['repliee'] = (.35, .5, .3)
# ---------------------------------------------------------------- poses : tout ce qui bouge est un nombre, donc tout s'interpole
def P_(s, **k):
    """Pose complète. Mains et chevilles dans le repère du personnage (face à -Y)."""
    z, hz, zc = s.taille, s.jh[IO['upperleg01.L']][2], s.jh[IO['foot.L']][2]; b = dict(pos=(0, 0, 0), rot=0., bas=(0, 0, 0), bassin=(0, 0, 0), buste=(0, 0, 0), tete=(0, 0, 0), regard=(0, 0), D=(-.245, -.06, hz-.05), Dd=(.1, -.2, -1), Dp=(1, .1, 0), Dc=(-.35, .8, 0), Dm=M4('souple'), G=(.245, -.06, hz-.05), Gd=(-.1, -.2, -1), Gp=(-1, .1, 0), Gc=(.35, .8, 0), Gm=M4('souple'), pD=(-.105, .01, zc), pG=(.105, -.01, zc), oD=(-.15, .0), oG=(.18, .0), expr={}); b.update(k); return b
class Jeu:
    """Suite de poses : (début, fin, pose). Anticipation, déplacement bref, dépassement, retour. Regard, puis tête, puis corps, puis mains."""
    AV = dict(regard=-3, tete=-1.5, expr=-1, D=.5, G=.5, Dd=1, Gd=1, Dm=1, Gm=1, pD=0, pG=0)
    def __init__(j, base, suite): j.k = [(-99, -98, base, {})]+[(a, b, p, (o[0] if o else {})) for a, b, p, *o in suite]
    def val(j, nom, f):
        dc = j.AV.get(nom, 0); i = max(q for q, x in enumerate(j.k) if x[0]-(2.5 if not x[3].get('doux') else 0)+dc <= f or q == 0); a, b, p, o = j.k[i]
        if i == 0: return p[nom]
        A = j.k[i-1][2][nom]; B = p[nom]; a, b = a+dc, b+dc; dur = b-a
        if o.get('doux'): u = float(lis((f-a)/dur))
        elif f < a: u = -.07*math.sin(PI*min(1, (f-a+2.5)/2.5)*.5)
        elif f < b: t = (f-a)/dur; u = -.07*(1-t)+1.09*(t*t*(3-2*t))-.0*t; u = u if t > 0 else -.07
        else: t = f-b; u = 1+.09*math.exp(-t*.55)*math.cos(t*1.05)
        if nom == 'regard': u = min(1., max(0., u))
        return H_mix(A, B, u)
    def actif(j, f): return any(a-3 <= f <= b+5 for a, b, _, o in j.k[1:] if not o.get('lent'))
    def pose(j, f): return {n: j.val(n, f) for n in j.k[0][2]}
def H_mix(A, B, u):
    if isinstance(A, dict): return {k: max(0., A.get(k, 0)*(1-u)+B.get(k, 0)*u) for k in set(A) | set(B)}
    return np.asarray(A, float)*(1-u)+np.asarray(B, float)*u
def mettre(s, p):
    s.pos = np.asarray(p['pos'], float); s.rot = float(p['rot']); s.R = {}; b = p['bassin']; s.R['root'] = euler(*b); s.tourner('buste', *p['buste']); s.tourner('tete', *p['tete']); s.decal = np.asarray(p['bas'], float)+[0, 0, .006]; s.regard_ = tuple(p['regard']); e = dict(p['expr']); cl = min(1., e.pop('clin', 0.)); s.expression(e, clignement=cl) if cl > .01 else s.expression(e)
    for c in 'DG': s.bras(c, p[c], p[c+'d'], p[c+'p'], tuple(map(tuple, p[c+'m'])), p[c+'c']); s.jambe(c, p['p'+c], (p['o'+c][0]*1.2, -1, 0), abs(p['o'+c][0]), p['o'+c][1])
def cycle(s, th, k=1.):
    """Course : th = phase. Rend les réglages à fondre sur la pose."""
    zc = s.jh[IO['foot.L']][2]; hz = s.jh[IO['upperleg01.L']][2]; o = {}
    for c, g, q in (('D', -1, th), ('G', 1, th+PI)): av = math.cos(q); o['p'+c] = np.array([g*.07, .06-.40*av, zc+.05+.30*max(0, math.sin(-q))**1.2+.05*max(0, -av)]); o['o'+c] = np.array([g*.05, .55*max(0, -av)-.35*max(0, av)])
    for c, g, q in (('D', -1, th+PI), ('G', 1, th)): av = math.cos(q); o[c] = np.array([g*(.20-.09*max(0, av)), .05-.33*av, hz+.24+.16*max(0, av)]); o[c+'d'] = np.array([-g*.25, -.8, .45*av+.1]); o[c+'p'] = np.array([-g*1., 0, .2]); o[c+'m'] = M4('repliee')*1.5; o[c+'c'] = np.array([g*.45, 1., -.25])
    o['bas'] = np.array([0, 0, -.045+.05*abs(math.sin(th))]); o['bassin'] = np.array([.10, 0, .14*math.cos(th)]); o['buste'] = np.array([.16, 0, -.30*math.cos(th)]); o['tete'] = np.array([-.18, 0, .14*math.cos(th)]); return o
SOU = {'mouth-corner-puller': .75, 'eye-left-slit': .15, 'eye-right-slit': .15, 'eyebrows-left-up': .25, 'eyebrows-right-up': .25}
GENE = {'eyebrows-left-inner-up': .75, 'eyebrows-right-inner-up': .75, 'mouth-compression': .35, 'mouth-retraction': .35}
RIRE = {'mouth-corner-puller': 1., 'mouth-open': .30, 'mouth-part-later': .35, 'eyebrows-left-up': .6, 'eyebrows-right-up': .6, 'eye-left-opened-up': .2, 'eye-right-opened-up': .2}
def clin(f, L):
    return max([max(0., 1-abs(f-c)/1.6) for c in L]+[0.])
class Film:
    def __init__(F, brouillon=False):
        F.b = brouillon; vider(); cour(); F.cour = [fondre([o for o in bpy.data.objects if o.type in ('MESH', 'CURVE')])]; F.sol = soleil(); ciel(); F.monde = bpy.context.scene.world; F.n = creer_nora(); F.i = creer_ilyes(); [s.appliquer() for s in (F.n, F.i)]; F.lum = eclairer(np.zeros(3)); F.lum0 = [(np.array(l.location), l.data.energy, tuple(l.data.color)) for l in F.lum]; F._fonds(); F._jeu(); F.trace()
    # --- fonds : ciel étoilé, écran coupé, éclat
    def _fonds(F):
        def emis(nom, f): N = Noeuds(nom, 'ShaderNodeEmission'); f(N); return N.m
        F.rayon = []
        def nuit(N):
            t = N.co.outputs['Object']; sp = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(t, sp.inputs[0]); X, Z = sp.outputs[0], sp.outputs[2]; c = N.mel(N.plage(Z, -1.6, 2.2), '#a04fc0', '#241660'); c = N.mel(N.plage(N.bruit(.8, 4, .6), .45, .75, 0, .55), c, '#e65fae'); et = None
            for ech, r in ((3.2, .060), (6.5, .055)): v = N.voro(ech); c = N.mel(N.plage(v, r, r*.35), c, '#fff3fb')
            d = N.op('SQRT', N.op('ADD', N.op('POWER', X, 2.), N.op('POWER', Z, 2.))); v = N.n.new('ShaderNodeValue'); v.outputs[0].default_value = 0; F.rayon.append(v); an = N.op('ARCTAN2', Z, X); bo = N.op('ADD', v.outputs[0], N.op('MULTIPLY', N.op('SINE', N.op('MULTIPLY', an, 9.)), .05)); br = N.op('LESS_THAN', N.op('ABSOLUTE', N.op('SUBTRACT', d, bo)), .035); c = N.mel(br, c, '#ff9fd0'); N.l.new(c, N.b.inputs[0]); N.b.inputs[1].default_value = 1.1
            tr = N.n.new('ShaderNodeBsdfTransparent'); mx = N.n.new('ShaderNodeMixShader'); N.l.new(N.op('LESS_THAN', d, bo), mx.inputs[0]); N.l.new(tr.outputs[0], mx.inputs[1]); N.l.new(N.b.outputs[0], mx.inputs[2]); N.l.new(mx.outputs[0], N.o.inputs[0])
        def uni(c1, c2):
            def f(N): sp = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(N.co.outputs['Object'], sp.inputs[0]); r = N.op('ADD', sp.outputs[0], N.op('MULTIPLY', sp.outputs[2], .8)); N.l.new(N.mel(N.op('MULTIPLY', N.op('GREATER_THAN', N.op('SINE', N.op('MULTIPLY', r, 9.)), .0), .30), c1, c2), N.b.inputs[0]); N.b.inputs[1].default_value = 1.
            return f
        def plan(nom, V, m, y): o = maille(nom, [(x, 0, z) for x, z in V], [list(range(len(V)))], m, False); o.location = (0, y, 0); o.visible_diffuse = o.visible_shadow = o.visible_glossy = False; o.hide_render = True; return o
        F.nuit = plan('nuit', [(-6, -6), (6, -6), (6, 6), (-6, 6)], emis('nuit', nuit), YS+1.3); F.gau = plan('gauche', [(-9, -9), (-.45, -9), (.45, 9), (-9, 9)], emis('jaune', uni('#ffd23f', '#ffe27c')), 0); F.dro = plan('droite', [(-.45, -9), (9, -9), (9, 9), (.45, 9)], emis('vert', uni('#58cdb6', '#86e2cf')), 0); F.fil_ = plan('filet', [(-.475, -9), (-.425, -9), (.475, 9), (.425, 9)], emis('blanc', lambda N: N.b.inputs[1].__setattr__('default_value', 1.5)), -.02)
        a = np.linspace(0, 2*PI, 48, endpoint=False); F.ecl = plan('eclat', [((1. if i % 2 else (.34 if i % 4 else .22))*math.cos(t), (1. if i % 2 else (.34 if i % 4 else .22))*math.sin(t)) for i, t in enumerate(a)], emis('eclat', lambda N: [N.b.inputs[0].__setattr__('default_value', rgb('#fff6d0')), N.b.inputs[1].__setattr__('default_value', 3.)]), 0); F.flash = lampe((0, 0, 0), (0, 0, -1), 0, '#fff0c8', .1, 'POINT', False); F.scene2 = [F.gau, F.dro, F.fil_]
        w = bpy.data.worlds.new('plat'); w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = rgb('#b9b4f2'); b.inputs[1].default_value = .75; F.plat = w
    # --- jeu des acteurs
    def _jeu(F):
        n, i = F.n, F.i; hz = n.jh[IO['upperleg01.L']][2]; hi = i.jh[IO['upperleg01.L']][2]; zn = n.jh[IO['foot.L']][2]; zi = i.jh[IO['foot.L']][2]; ep = n.jh[IO['upperarm01.L']][2]; ei = i.jh[IO['upperarm01.L']][2]; N0 = np.array([NX, YS, 0.]); I0 = np.array([IX, YS, 0.])
        ap = lambda s, g: dict(bas=(g*.040, .005, -.007), bassin=(0, -g*.075, 0), buste=(.02, g*.10, 0))        # poids sur une jambe
        A = P_(n, pos=N0, rot=.10, **ap(n, -1), G=(.165, -.10, hz+.07), Gd=(-.75, -.35, -.6), Gp=(-.5, .9, 0), Gc=(.9, .55, 0), tete=(-.03, .05, -.06), pG=(.15, -.10, zn), oG=(.42, 0))
        S_ = {**A, 'expr': SOU, 'tete': (.02, .13, -.10)}; ent = {**S_, 'expr': {'eyebrows-left-up': .7, 'eyebrows-right-up': .7, 'eye-left-opened-up': .35, 'eye-right-opened-up': .35, 'mouth-part-later': .3}, 'regard': (.45, 0), 'tete': (0, 0, .45), 'buste': (.0, -.02, .20)}
        cot = P_(n, pos=N0, rot=PI/2, buste=(-.05, 0, 0), D=(-.20, -.12, hz+.02), G=(.20, -.12, hz+.02), Dd=(.3, -.5, -.8), Gd=(-.3, -.5, -.8), expr={'eyebrows-left-up': .8, 'eyebrows-right-up': .8, 'eye-left-opened-up': .5, 'eye-right-opened-up': .5, 'mouth-open': .14})
        g1 = {**cot, 'buste': (.05, .03, -.10), 'bassin': (0, .05, 0), 'bas': (.02, 0, -.005), 'tete': (.10, .10, -.30), 'regard': (-.35, -.18), 'expr': GENE, 'G': (-.10, -.05, hz+.10), 'Gd': (-1, -.15, -.25), 'Gp': (0, 1, .2), 'Gc': (.6, .5, -.4)}; g2 = {**g1, 'regard': (.05, .05), 'tete': (.06, .06, -.12)}
        cr = P_(n, pos=N0, rot=0., bas=(-.035, .0, -.007), bassin=(0, .07, 0), buste=(-.04, -.08, .08), tete=(-.06, .10, .42), regard=(.42, .10), D=(.055, -.215, ep-.215), Dd=(.86, .48, .16), Dp=(-.4, .9, -.1), Dc=(-.75, -.15, -.75), Dm=M4('repliee'), G=(-.045, -.175, ep-.275), Gd=(-.80, .60, .10), Gp=(.55, .8, -.1), Gc=(.75, -.15, -.75), Gm=M4('repliee'), pG=(.16, -.09, zn), oG=(.45, 0), expr={'eyebrows-left-down': .45, 'eyebrows-right-up': .35, 'mouth-pursing': .45, 'mouth-depression': .25, 'eye-left-slit': .15, 'eye-right-slit': .15})
        cr2 = {**cr, 'regard': (-.30, .02), 'tete': (-.03, .06, .26), 'expr': {'mouth-corner-puller': .35, 'eyebrows-right-up': .6, 'eyebrows-left-up': .2, 'mouth-compression': .3}}; cr3 = {**cr, 'tete': (-.08, .13, .50)}
        dos = {**cr, 'pos': (-.17, -1.4, 0), 'rot': -PI/2, 'tete': (-.05, .05, .10), 'regard': (0, .1)}; d0 = {**dos, 'pos': (-1.25, -1.4, 0)}; oeil = {**dos, 'tete': (-.02, .02, .62), 'regard': (.55, .02), 'expr': cr2['expr']}
        T = lambda s, x, r, c, z: P_(s, pos=(x, -1.4, 0), rot=r, expr=RIRE)
        main = np.array([0., 0, ep+.24]); tour = P_(n, pos=(-.37, -1.4, 0), rot=PI/2-.25, buste=(-.12, 0, -.45), tete=(-.02, 0, .20), D=(-.26, .16, ep+.16), Dd=(0, .25, 1), Dp=(0, -1, 0), Dc=(-.8, .4, -.5), Dm=M4('plate'), G=(.22, -.05, hz+.12), expr=RIRE, pG=(.10, -.14, zn), pD=(-.10, .16, zn)); tape = {**tour, 'buste': (.10, 0, .42), 'tete': (-.06, .03, -.20), 'D': (-.02, -.338, ep+.15), 'Dd': (0, -.12, 1), 'Dp': (0, -1, 0), 'bas': (0, -.05, .015), 'expr': {**RIRE, 'mouth-open': .45}}
        F.jn = Jeu(A, [(50, 54, S_), (76, 79, ent), (88, 92, cot), (109, 113, g1), (122, 124, g2), (127, 129, g1), (133, 136, cr), (158, 161, cr2), (168, 171, cr3), (175, 176, d0), (180, 184, dos), (198, 201, oeil), (208, 211, dos), (215, 219, tour), (224, 227, tape)])
        arr = P_(i, pos=I0+[.10, 0, 0], rot=-PI/2, bas=(0, .10, -.07), buste=(-.18, 0, 0), tete=(.12, 0, 0), pG=(.09, -.34, zi+.03), oG=(.1, .45), pD=(-.10, .10, zi), D=(-.42, -.12, hi+.18), Dd=(-.6, -.5, .5), Dp=(0, 0, -1), Dm=M4('ecartee'), G=(.42, -.12, hi+.18), Gd=(.6, -.5, .5), Gp=(0, 0, -1), Gm=M4('ecartee'), expr={'eyebrows-left-up': 1, 'eyebrows-right-up': 1, 'eye-left-opened-up': .7, 'eye-right-opened-up': .7, 'mouth-open': .3})
        nuq = P_(i, pos=I0, rot=-PI/2, bas=(-.03, 0, -.006), bassin=(0, .05, 0), buste=(.04, -.05, .06), tete=(.12, -.12, .22), regard=(.35, -.12), D=(-.085, .095, ei+.095), Dd=(.75, .55, .30), Dp=(.2, -1, 0), Dc=(-1, .0, .55), Dm=M4('repliee')*.8, expr={**GENE, 'mouth-corner-puller': .45}); nu2 = {**nuq, 'regard': (0, 0), 'tete': (.04, -.05, .04), 'D': (-.095, .095, ei+.075)}
        idos = P_(i, pos=(.17, -1.4, 0), rot=PI/2, bas=(.03, 0, -.007), bassin=(0, -.06, 0), buste=(.05, .05, 0), tete=(.05, .04, -.10), regard=(0, -.1), D=(-.135, -.135, hi+.115), Dd=(.80, -.10, -.35), Dp=(0, 1, 0), Dc=(-.8, .5, -.2), Dm=M4('repliee'), G=(.135, -.135, hi+.115), Gd=(-.80, -.10, -.35), Gp=(0, 1, 0), Gc=(.8, .5, -.2), Gm=M4('repliee'), pG=(.14, -.10, zi), oG=(.4, 0), expr=GENE); id0 = {**idos, 'pos': (1.25, -1.4, 0)}; ioe = {**idos, 'tete': (0, 0, -.62), 'regard': (-.55, 0), 'expr': {**GENE, 'mouth-corner-puller': .5}}
        ito = P_(i, pos=(.37, -1.4, 0), rot=-PI/2+.25, buste=(-.12, 0, .45), tete=(0, 0, -.20), G=(.28, .16, ep+.12), Gd=(0, .25, 1), Gp=(0, -1, 0), Gc=(.8, .4, -.5), Gm=M4('plate'), D=(-.22, -.05, hi+.12), expr=RIRE, pD=(-.10, -.14, zi), pG=(.10, .16, zi)); ita = {**ito, 'buste': (.10, 0, -.42), 'tete': (.0, -.03, .20), 'G': (.02, -.338, ep+.15), 'Gd': (0, -.12, 1), 'bas': (0, -.05, .0), 'expr': {**RIRE, 'mouth-open': .45}}
        F.arr = arr; F.ji = Jeu(arr, [(107, 111, nuq), (119, 122, nu2), (126, 129, nuq), (175, 176, id0), (180, 184, idos), (201, 204, ioe), (209, 212, idos), (215, 219, ito), (224, 227, ita)])
        F.clN = [49, 62, 90, 112, 125, 141, 157, 190, 206, 217]; F.clI = [106, 116, 128, 188, 199, 212]
    def _brut(F, f):
        """Réglages des deux personnages à l'instant f (nombre à virgule possible)."""
        g = f if F.jn.actif(f) else math.floor(f/2)*2+(f-math.floor(f))*0; n = F.jn.pose(g); g2 = f if (F.ji.actif(f) or f < 108) else math.floor(f/2)*2; i = F.ji.pose(g2)
        n['expr'] = {**n['expr'], 'clin': clin(f, F.clN)}; i['expr'] = {**i['expr'], 'clin': clin(f, F.clI)}
        re = math.sin(f*.14)*.006; n['buste'] = np.asarray(n['buste'])+[re*.8, 0, 0]; i['buste'] = np.asarray(i['buste'])+[-re, 0, 0]
        if 74 <= f < 106:     # course puis freinage en dérapage
            f1 = 99.; x = IX+.10+max(0., (f1-f))*.262+(.10*math.exp(-(f-f1)*.7) if f >= f1 else .10); i['pos'] = np.array([x, YS, 0.]); w = float(lis((f1+.5-f)/3.)); c = cycle(F.i, (f1-f)*.80+.4)
            if w > 0: i.update({k: np.asarray(i[k], float)*(1-w)+v*w for k, v in c.items()}); i['expr'] = {'mouth-open': .22, 'eyebrows-left-up': .5, 'eyebrows-right-up': .5}
        return n, i
    def trace(F):
        """Retard des cheveux et des vêtements : un ressort amorti suit chaque point pendant tout le film."""
        ns = 2; T = np.arange(0, 240, 1/ns); F.T = T; F.lags = []
        for q, s in enumerate((F.n, F.i)):
            C = []
            for f in T: mettre(s, F._brut(f)[q]); s._squelette(); ih = IO['head']; C.append([s.monde(s.G[ih]@(np.array([0, .03, s.jh[ih][2]-.02])-s.jh[ih])+s.T[ih]), s.monde(s.G[0]@(np.array([0, -.13, s.jh[0][2]])-s.jh[0])+s.T[0]), np.array(s.point('foot.L')), np.array(s.point('foot.R'))])
            C = np.array(C); L = np.zeros_like(C); k_, am = np.array([.16, .13, .22, .22])[:, None], np.array([.62, .66, .55, .55])[:, None]; v = np.zeros((4, 3)); X = C[0].copy()
            for t in range(1, len(T)):
                if np.linalg.norm(C[t]-C[t-1], axis=1).max() > .5: X = C[t].copy(); v *= 0
                v = (v+(C[t]-X)*k_)*am; X = X+v+(C[t]-C[t-1])*.35; d = X-C[t]; m = np.linalg.norm(d, axis=1, keepdims=True); mx = np.array([.045, .055, .05, .05])[:, None]; L[t] = d*np.where(m > 1e-6, mx*np.tanh(m/mx*.8)/m.clip(1e-6), 0)
            F.lags.append(L)
    def acteurs(F, f):
        r = []
        for q, (s, p) in enumerate(zip((F.n, F.i), F._brut(f))): L = F.lags[q]; g = [np.array([np.interp(f, F.T, L[:, a, b]) for b in range(3)]) for a in range(4)]; mettre(s, p); s.lag = dict(cheveux=g[0], veste=g[1], jambeL=g[2], jambeR=g[3]); r.append((s.formes(), s._yeux()))
        return r
    # --- caméra continue
    def camera(F, f):
        """Rend (position, cible, focale, roulis, point net). Les coupes tombent dans les filés (f = 132, 178, 214)."""
        s = F.n; mettre(s, F.jn.pose(f if f < 90 else 90)) if f < 96 else None; s._squelette() if f < 96 else None; oe = s.monde(s.G[IO['head']]@(s._oc['L']-s.jh[IO['head']])+s.T[IO['head']]) if f < 96 else np.array([NX, YS-.1, 1.5]); te = oe+[-.04, .06, -.02]
        def suivre(K, f): t = [k[0] for k in K]; return [Pch(t, np.array([np.atleast_1d(np.asarray(k[j], float)) for k in K]))(f) for j in range(1, len(K[0]))]
        if f < 68:
            K = [(0, (13, -33, 25), (0, 2, 7), 26, -.10), (7, (12, -29, 22.5), (0, 1, 6), 26, -.09), (16, (6.5, -20, 12), (0, -2, 3.2), 25, .10), (25, (.8, -14, 3.4), (NX, YS, 1.3), 27, .04), (33, (NX+.1, -11.0, 1.55), (NX, YS, 1.30), 48, 0), (37, (NX+.05, -10.7, 1.52), (NX, YS, 1.32), 50, 0), (43, oe+[.10, -.62, .01], oe, 60, -.05), (46, oe+[.055, -.42, .005], oe+[-.002, 0, 0], 165, -.07), (56, oe+[.045, -.40, .0], oe+[-.006, 0, -.002], 150, -.05), (69, oe+[.03, -.38, -.004], oe+[-.022, 0, -.018], 78, -.02)]; p, c, l, r = suivre(K, f); return p, c, l[0], r[0], np.linalg.norm(p-oe)-.012 if f > 40 else np.linalg.norm(p-te)
        if f < 132:      # tour de joue en coordonnées polaires, puis plan large à deux
            K = [(68, 4, .395, 1.0, 74, 0, -.02), (73, -22, .40, 1.0, 58, 0, -.05), (79, -64, .60, .6, 46, 0, -.08), (85, -56, .85, .35, 50, .1, -.05), (92, -14, 3.6, 0, 40, 1, .05), (97, 0, 4.0, 0, 46, 1, 0), (108, 2, 3.7, 0, 68, 1, 0), (129, 4, 3.4, 0, 74, 1, 0), (133, 2, 3.2, 0, 74, 1, 0)]; a, d, h, l, m, r = (q[0] for q in suivre(K, f)); mi = np.array([(NX+IX)/2, YS, 1.08+.14*float(lis((f-97)/12))]); c0 = oe if f < 96 else np.array([NX, YS, 1.45]); c = c0*(1-m)+mi*m; a = math.radians(a); p = c+d*np.array([math.sin(a), -math.cos(a), .02+.06*m]); xi = np.array([IX+.1+max(0., 99-f)*.262, YS, 1.15]); w = float(lis((f-73)/5.))*(1-float(lis((f-86)/5.))); c = c*(1-w)+(p+(xi-p)*.9)*w; return p, c, l, r, max(.36, np.linalg.norm(p-(c0*(1-min(1, m*2))+mi*min(1, m*2)))*(1-w)+np.linalg.norm(p-xi)*w)
        if f < 178:
            te = np.array([NX, YS-.06, 1.42]); K = [(132, te+[.7, -3.0, -.1], te+[.75, 0, -.2], 50, .10), (136, te+[.06, -2.35, .0], te+[0, 0, -.16], 74, -.02), (152, te+[.02, -2.2, .02], te+[0, 0, -.13], 80, -.01), (173, te+[-.05, -2.0, .03], te+[0, 0, -.10], 86, .01), (178, te+[-.6, -2.0, .03], te+[-1.5, 0, -.08], 58, .10)]; p, c, l, r = suivre(K, f); return p, c, l[0], r[0], np.linalg.norm(p-te)
        mi = np.array([0, -1.4, 1.22]); K = [(178, mi+[.6, -4.6, .15], mi+[.5, 0, 0], 50, .06), (183, mi+[0, -4.2, .12], mi, 92, 0), (212, mi+[0, -4.0, .10], mi+[0, 0, .03], 98, 0), (216, mi+[0, -4.3, .0], mi+[0, 0, -.02], 88, 0), (224, mi+[0, -4.2, .0], mi+[0, 0, .0], 88, 0), (227, mi+[0, -3.3, .12], mi+[0, 0, .20], 76, .03), (240, mi+[0, -3.15, .12], mi+[0, 0, .22], 78, .02)]; p, c, l, r = suivre(K, f); t = 0.
        if 227 <= f < 233: t = .03*math.exp(-(f-227)*.6)*math.cos((f-227)*3.1)
        return p+[0, 0, t], c+[t, 0, 0], l[0], r[0], np.linalg.norm(p-mi)
    # --- une image
    def image(F, f, flou=True):
        sc = bpy.context.scene; sc.frame_set(1); d = .25 if flou else 0; A = F.acteurs(f-d if f > 0 else f); B = F.acteurs(f+d) if flou else A
        # une coupe ne traverse jamais le flou
        if f in (176, 177, 178): A = B
        for (s, a, b) in zip((F.n, F.i), A, B): s.appliquer(a[0], b[0], a[1], b[1])
        c = bpy.context.scene.camera or camera((0, 0, 0), (0, 1, 0)); c.animation_data_clear(); c.data.animation_data_clear(); f0, f1 = (f-d, f+d) if f not in (68, 132, 178) else (f, f+d); f0, f1 = (f0, min(f1, {67: 67.99, 131: 131.99, 177: 177.99}.get(f, 999)))
        for t, g in ((.75, f0), (1.25, f1)):
            p, ci, l, r, net = F.camera(g); camera(p, ci, l, r, float(net), (9. if f < 68 else 2.8) if 44 <= f < 80 else 2.0 if f < 178 else 8.)
            for k, o in (('location', c), ('rotation_quaternion', c), ('lens', c.data)): o.keyframe_insert(k, frame=t)
        sc.render.use_motion_blur = flou; sc.render.motion_blur_shutter = .5 if f not in range(26, 46) else .8
        deux = f >= 178; ray = 0. if f < 140 else 7.*float(lis((f-140)/6.))**1.6; vi = float(lis((f-140)/7.)) if 132 <= f < 178 else 0.
        for o in F.cour: o.hide_render = deux or 143 <= f < 178
        F.nuit.hide_render = not (140 <= f < 178); F.nuit.location = (NX, YS+1.3, 1.25); [v.outputs[0].__setattr__('default_value', ray) for v in F.rayon]
        for o in F.scene2: o.hide_render = not deux
        F.i.montrer(f >= 74 and not 132 <= f < 182); F.n.montrer(not 178 <= f < 182); sc.world = F.plat if deux else F.monde; [n_.inputs[1].__setattr__('default_value', .80*(1-.55*vi)) for n_ in F.monde.node_tree.nodes if n_.type == 'BACKGROUND' and n_.inputs[0].links and n_.inputs[0].links[0].from_node.type == 'VALTORGB']
        F.sol.data.energy = 4.7*(1-.82*vi) if not deux else 2.6; ce = np.array([NX, YS, 1.42]) if f < 100 or 132 <= f < 178 else np.array([0, YS if f < 178 else -1.4, 1.45]); rose = np.array(rgb('#ff5fae')[:3]); lil = np.array(rgb('#8f7bff')[:3])
        for q, (l, (p, w, co)) in enumerate(zip(F.lum, F.lum0)): l.location = ce+p; co = np.array(co); l.data.energy = w*(1+(4.5 if q < 2 else .9)*vi)*(1.25 if deux else 1); l.data.color = tuple(co*(1-vi)+(rose if q < 2 else lil*.6+co*.4)*vi)
        e = max(0., f-227); on = f >= 227; F.ecl.hide_render = not on; k = (.25+1.25*(1-math.exp(-e*.9)))*(1 if f < 233 else max(.55, 1-(f-233)*.08)); F.ecl.scale = (k, k, k); F.ecl.location = (0, -1.15, 1.62*F.n.taille/1.68); F.ecl.rotation_euler = (0, e*.02, 0); F.flash.location = (0, -1.75, 1.6); F.flash.data.energy = 22*math.exp(-e*.35) if on else 0
    def argile(F):
        """Brouillon sans matières : chaque objet garde une couleur unie."""
        C = {'peau': '#b07a5a', 'cils': '#201018', 'sourcils': '#201018', 'veste': '#ffc107', 'tshirt': '#ffffff', 'pantalon': '#2b3a70', 'sweat': '#55c8ac', 'capuche': '#4bbca0', 'bord': '#e8e0d0'}; cache = {}
        def mt(c):
            if c not in cache: m = bpy.data.materials.new('argile'); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = rgb(c); b.inputs['Roughness'].default_value = .9; cache[c] = m
            return cache[c]
        gar = [o for o in F.scene2+[F.nuit, F.ecl]]+list(F.n.yeux.values())+list(F.i.yeux.values()); ni = set(F.i.tous()); nn = set(F.n.tous())
        for o in bpy.data.objects:
            if o in gar or o.type not in ('MESH', 'CURVE'): continue
            b = o.name.split('.')[0]; c = C.get(b, '#c9c3c9') if o in ni or o in nn else '#cfc8c6'; c = {'meches': '#8a2038', 'calotte': '#8a2038'}.get(b, c) if o in nn else ({'meches': '#26222e', 'calotte': '#26222e', 'pantalon': '#a9c4e4', 'peau': '#d3a684', 'bord': '#4bbca0'}.get(b, c) if o in ni else c)
            for q in o.material_slots: q.material = mt(c)
if __name__ == '__main__':
    mode, dos, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); pas = int(sys.argv[5]) if len(sys.argv) > 5 else 1; l = int(sys.argv[6]) if len(sys.argv) > 6 else (360 if mode == 'brouillon' else 1080); os.makedirs(dos, exist_ok=True); F = Film(mode == 'brouillon')
    if mode == 'brouillon': F.argile()
    for f in range(a, b, pas):
        out = f'{dos}/{f:04d}.png'
        if os.path.exists(out): continue
        t = time.time(); F.image(f); print('pose', f, round(time.time()-t, 2), flush=True); rendre(out, l, l*16//9, 5 if mode == 'brouillon' else int(os.environ.get('ECH', 24)), 2 if mode == 'brouillon' else 4)
