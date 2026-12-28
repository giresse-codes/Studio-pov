"""À ta place : vrais humains adultes (proportions réelles, visage sculpté, expressions, cheveux, vêtements simulés).
Base anatomique libre (CC0, MakeHuman) dans outils/humain/base_cc0.npz. Tout le reste est calculé ici.
Unités : mètres. Le personnage regarde vers -Y. Droite du personnage = -X."""
import bpy, json, math, os, random
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
_B = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'humain', 'base_cc0.npz'), allow_pickle=False)
OS = [str(x) for x in _B['os']]; PAR = _B['par']; IO = {b: i for i, b in enumerate(OS)}
JH = [json.loads(str(x)) for x in _B['jh']]; JT = [json.loads(str(x)) for x in _B['jt']]
WI, WW = _B['wi'].astype(int), _B['ww']; WW = WW/WW.sum(1, keepdims=True).clip(1e-9); F = {k[2:]: _B[k] for k in _B.files if k.startswith('F|')}
CIBLES = {k[2:] for k in _B.files if k.startswith('I|')}
def rgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]; return [(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c]+[1]
def _repere(v): return np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)*.1
def _ajoute(V, nom, w):
    if nom not in CIBLES: raise KeyError('réglage inconnu : '+nom)
    if abs(w) > 1e-4: np.add.at(V, _B['I|'+nom].astype(int), _B['D|'+nom].astype(np.float32)*w)
def masque(nom, seuil=.0):
    m = np.zeros(len(WI), np.float32); d = np.linalg.norm(_B['D|'+nom].astype(np.float32), axis=1); m[_B['I|'+nom].astype(int)] = d/d.max(); return m
def _rot(a, b):
    a, b = Vector(a).normalized(), Vector(b).normalized(); return np.array(a.rotation_difference(b).to_matrix())
def euler(x=0, y=0, z=0): return np.array(Matrix.Rotation(z, 3, 'Z') @ Matrix.Rotation(y, 3, 'Y') @ Matrix.Rotation(x, 3, 'X'))
def axe(a, t): return np.array(Matrix.Rotation(t, 3, Vector(a)))
def _objet(nom, V, Fa, mat=None, sub=0, attr=None, lisse=True):
    Fa = np.asarray(Fa); u = np.unique(Fa); r = np.full(len(V), -1); r[u] = np.arange(len(u)); m = bpy.data.meshes.new(nom)
    fl = [list(dict.fromkeys(f)) for f in r[Fa].tolist()]; m.from_pydata(np.asarray(V)[u].tolist(), [], [f for f in fl if len(f) > 2]); m.update()
    for k, a in (attr or {}).items(): m.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(a, np.float32)[u])
    if lisse: m.shade_smooth()
    o = bpy.data.objects.new(nom, m); bpy.context.collection.objects.link(o)
    if mat: m.materials.append(mat)
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    o['u'] = u.tolist() if len(u) < 100 else 0; return o, u

# ---------------------------------------------------------------- matières
class Noeuds:
    def __init__(s, nom, typ='ShaderNodeBsdfPrincipled'):
        s.m = bpy.data.materials.new(nom); s.m.use_nodes = True; s.n, s.l = s.m.node_tree.nodes, s.m.node_tree.links; s.n.clear()
        s.o = s.n.new('ShaderNodeOutputMaterial'); s.b = s.n.new(typ); s.l.new(s.b.outputs[0], s.o.inputs[0]); s.co = s.n.new('ShaderNodeTexCoord')
    def bruit(s, ech, det=4, rug=.55, v=None, et=None):
        t = s.n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = ech; t.inputs['Detail'].default_value = det; t.inputs['Roughness'].default_value = rug; v = v or s.co.outputs['Object']
        if et: p = s.n.new('ShaderNodeMapping'); p.inputs['Scale'].default_value = et; s.l.new(v, p.inputs[0]); v = p.outputs[0]
        s.l.new(v, t.inputs['Vector']); return t.outputs[0]
    def voro(s, ech, v=None):
        t = s.n.new('ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value = ech; s.l.new(v or s.co.outputs['Object'], t.inputs['Vector']); return t.outputs[0]
    def plage(s, x, a, b, c=0, d=1):
        r = s.n.new('ShaderNodeMapRange'); [setattr(r.inputs[i], 'default_value', q) for i, q in ((1, a), (2, b), (3, c), (4, d))]; s.l.new(x, r.inputs[0]); return r.outputs[0]
    def mel(s, f, a, b):
        m = s.n.new('ShaderNodeMix'); m.data_type = 'RGBA'; 
        if hasattr(f, 'links'): s.l.new(f, m.inputs[0])
        else: m.inputs[0].default_value = f
        for i, q in ((6, a), (7, b)):
            if isinstance(q, str): m.inputs[i].default_value = rgb(q)
            else: s.l.new(q, m.inputs[i])
        return m.outputs[2]
    def attr(s, k): a = s.n.new('ShaderNodeAttribute'); a.attribute_name = k; return a.outputs['Fac']
    def op(s, o, a, b=None):
        m = s.n.new('ShaderNodeMath'); m.operation = o
        for i, q in enumerate((a, b)):
            if q is None: continue
            if hasattr(q, 'links'): s.l.new(q, m.inputs[i])
            else: m.inputs[i].default_value = q
        return m.outputs[0]
    def relief(s, h, force, dist, n=None):
        b = s.n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = force; b.inputs['Distance'].default_value = dist; s.l.new(h, b.inputs['Height'])
        if n: s.l.new(n, b.inputs['Normal'])
        return b.outputs[0]
    def met(s, k, v):
        if hasattr(v, 'links'): s.l.new(v, s.b.inputs[k])
        else: s.b.inputs[k].default_value = rgb(v) if isinstance(v, str) else v

def mat_peau(coul, levres, chaud='#a8472c', barbe=None, ombre_barbe=0., rides=0.):
    N = Noeuds('peau'); n1 = N.bruit(9, 5); n2 = N.bruit(45, 4)
    c = N.mel(N.plage(n1, .35, .7, 0, .10), coul, chaud); c = N.mel(N.plage(n2, .45, .75, 0, .14), c, levres)
    c = N.mel(N.op('MULTIPLY', N.attr('rouge'), .13), c, chaud)
    if barbe: c = N.mel(N.op('MULTIPLY', N.attr('barbe'), ombre_barbe), c, barbe)
    c = N.mel(N.plage(N.voro(420), .0, .35, .16, 0), c, levres)   # pores légèrement plus sombres
    tn = N.bruit(120, 2); c = N.mel(N.op('MULTIPLY', N.plage(tn, .66, .74), .22), c, levres)   # petites taches naturelles
    c = N.mel(N.op('MULTIPLY', N.attr('levres'), .62), c, levres); N.met('Base Color', c)
    N.met('Roughness', N.op('SUBTRACT', N.plage(n2, .3, .7, .42, .60), N.op('MULTIPLY', N.attr('levres'), .14)))
    N.met('Subsurface Weight', .10); N.b.inputs['Subsurface Radius'].default_value = (.012, .005, .003); N.met('Subsurface Scale', 1.); N.met('Coat Weight', .03); N.met('Coat Roughness', .35)
    r = N.relief(N.voro(900), .16, .0006); r = N.relief(N.bruit(260, 3), .18+.2*rides, .0008, r)
    if rides: r = N.relief(N.bruit(38, 4, .6, et=(.5, 1, 3.2)), .3*rides, .0035, r)
    r = N.relief(N.op('MULTIPLY', N.attr('rides'), 1.), .55, .0016, r)   # plis du front, pattes d'oie, sillons
    r = N.relief(N.op('MULTIPLY', N.bruit(300, 2, .5, et=(1, 1, .16)), N.attr('levres')), .5, .0012, r)   # stries des lèvres
    N.met('Normal', r); return N.m
def mat_oeil(iris='#3a1f10', iris2='#7a4a22'):
    """Œil : blanc veiné, iris strié, pupille, vernis. L'œil regarde vers -Y local, rayon 1."""
    N = Noeuds('oeil'); sp = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(N.co.outputs['Object'], sp.inputs[0])
    d = N.op('SQRT', N.op('ADD', N.op('POWER', sp.outputs[0], 2.), N.op('POWER', sp.outputs[2], 2.))); av = N.op('LESS_THAN', sp.outputs[1], 0.)
    an = N.op('ARCTAN2', sp.outputs[2], sp.outputs[0]); w = N.n.new('ShaderNodeCombineXYZ'); N.l.new(N.op('MULTIPLY', an, 9.), w.inputs[0]); N.l.new(N.op('MULTIPLY', d, 2.), w.inputs[1])
    st = N.bruit(2.2, 4, .6, w.outputs[0]); ir = N.mel(N.plage(st, .35, .68), iris, iris2); ir = N.mel(N.plage(d, .20, .34, .55, 0), ir, iris2)
    ir = N.mel(N.plage(d, .40, .485), ir, '#0d0705'); ir = N.mel(N.plage(d, .205, .19), ir, '#020101')
    bl = N.mel(N.plage(d, .5, 1., 0, .55), '#e9e2d8', '#c79a86'); f = N.op('MULTIPLY', N.plage(d, .505, .48), av); N.met('Base Color', N.mel(f, bl, ir))
    N.met('Roughness', .22); N.met('Coat Weight', 1.); N.met('Coat Roughness', .02); N.met('Subsurface Weight', .1); N.b.inputs['Subsurface Radius'].default_value = (.3, .1, .1); return N.m
def mat_tissu(nom, coul, coul2=None, typ='maille', rug=.85):
    N = Noeuds(nom); uv = N.co.outputs['UV']; ob = N.co.outputs['Object']; g = N.bruit(14, 5); c2 = coul2 or coul
    c = N.mel(N.plage(g, .3, .75), coul, c2)
    if typ in ('maille', 'cotes'):   # tricot : colonnes de V, calculées dans l'espace du corps au repos
        sp = N.n.new('ShaderNodeSeparateXYZ'); a = N.n.new('ShaderNodeAttribute'); a.attribute_name = 'patron'; a2 = N.n.new('ShaderNodeAttribute'); a2.attribute_name = 'patronb'; mv_ = N.n.new('ShaderNodeMix'); mv_.data_type = 'VECTOR'; N.l.new(N.op('GREATER_THAN', N.attr('bras'), .5), mv_.inputs[0]); N.l.new(a.outputs['Vector'], mv_.inputs[4]); N.l.new(a2.outputs['Vector'], mv_.inputs[5]); N.l.new(mv_.outputs[1], sp.inputs[0]); u, v = sp.outputs[0], sp.outputs[1]
        pu = N.op('PINGPONG', u, .5); vv = N.op('ADD', v, N.op('MULTIPLY', pu, 1.1)); mv = N.op('SINE', N.op('MULTIPLY', vv, 6.2832)); col = N.op('SINE', N.op('MULTIPLY', pu, 6.2832))
        h = N.op('ADD', N.op('MULTIPLY', mv, .35 if typ == 'maille' else .12), N.op('MULTIPLY', col, .8 if typ == 'maille' else 1.)); c = N.mel(N.plage(h, -.9, .5, .55, 0), c, '#120a06'); r = N.relief(h, .75, .0022); r = N.relief(N.bruit(420, 3), .35, .001, r)
        N.met('Sheen Weight', .35); N.met('Sheen Roughness', .4)
    elif typ == 'jean':
        w = N.n.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 260; w.bands_direction = 'DIAGONAL'; N.l.new(ob, w.inputs[0]); c = N.mel(N.plage(w.outputs[1], .2, .9, 0, .3), c, '#8fa3bd'); r = N.relief(w.outputs[1], .3, .0006); r = N.relief(N.bruit(60, 4), .25, .002, r)
    else:
        r = N.relief(N.voro(700), .3, .0006); r = N.relief(N.bruit(26, 4), .2, .003, r); N.met('Sheen Weight', .25)
    N.met('Base Color', c); N.met('Roughness', rug); N.met('Normal', r); return N.m
def mat_simple(nom, coul, rug=.5, vernis=0, relief=0, ech=60, metal=0):
    N = Noeuds(nom); N.met('Base Color', N.mel(N.plage(N.bruit(ech*.3, 4), .3, .7, 0, .35), coul, '#%02x%02x%02x' % tuple(int(int(coul[i:i+2], 16)*.7) for i in (1, 3, 5)))); N.met('Roughness', rug); N.met('Coat Weight', vernis); N.met('Metallic', metal)
    if relief: N.met('Normal', N.relief(N.bruit(ech, 4), relief, .002))
    return N.m
def mat_cheveux(coul, rug=.32, melange=None):
    N = Noeuds('cheveux', 'ShaderNodeBsdfHairPrincipled'); N.b.parametrization = 'COLOR'; i = N.n.new('ShaderNodeHairInfo')
    c = N.mel(i.outputs['Random'], coul, melange or coul); N.l.new(c, N.b.inputs['Color']); N.b.inputs['Roughness'].default_value = rug; N.b.inputs['Radial Roughness'].default_value = .4
    N.b.inputs['Random Roughness'].default_value = .3; N.b.inputs['Coat'].default_value = .1 if 'Coat' in N.b.inputs else 0; return N.m
def meches(nom, P, rayon, mat, pointe=.25):
    """P : (n, k, 3). Cheveux rendus un par un par Cycles."""
    P = np.asarray(P, np.float32); n, k = P.shape[:2]; h = bpy.data.hair_curves.new(nom); h.add_curves([k]*n); h.points.foreach_set('position', P.reshape(-1)) if hasattr(h.points[0], 'position') else None
    t = np.linspace(0, 1, k)[None]; R = np.broadcast_to(np.asarray(rayon, np.float32).reshape(-1, 1)*(1-(1-pointe)*t**1.5), (n, k)).astype(np.float32)
    a = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', R.reshape(-1)); h.materials.append(mat)
    o = bpy.data.objects.new(nom, h); bpy.context.collection.objects.link(o); return o

# ---------------------------------------------------------------- expressions : combinaisons réalistes des muscles du visage
def _2(k, w): return {k % 'left': w, k % 'right': w}
EXPR = {
 'neutre': {},
 'choc': {**_2('eyebrows-%s-up', .75), **_2('eyebrows-%s-inner-up', .55), **_2('eye-%s-opened-up', .62), 'mouth-open': .30, 'mouth-part-later': .25},
 'peur': {**_2('eyebrows-%s-inner-up', 1.), **_2('eyebrows-%s-up', .35), **_2('eye-%s-opened-up', .38), 'mouth-open': .16, 'mouth-retraction': .45},
 'triste': {**_2('eyebrows-%s-inner-up', 1.), **_2('eye-%s-slit', .3), 'mouth-depression': .6, 'mouth-compression': .2},
 'froid': {**_2('eyebrows-%s-down', .35), **_2('eye-%s-slit', .32), 'mouth-compression': .5, 'mouth-depression': .25},
 'colere': {**_2('eyebrows-%s-down', 1.), **_2('eye-%s-slit', .35), 'mouth-compression': .7, **_2('nose-%s-elevation', .4)},
 'sourire': {'mouth-corner-puller': .7, **_2('eye-%s-slit', .35), 'mouth-part-later': .15},
 'parle_a': {'mouth-open': .42}, 'parle_o': {'mouth-open': .3, 'mouth-pursing': .6}, 'parle_e': {'mouth-open': .16, 'mouth-retraction': .4}, 'parle_m': {'mouth-compression': .45},
}
MAIN = {'repos': (.25, .35, .25), 'poing': (1.25, 1.55, 1.), 'tient': (.75, 1.0, .6), 'ouverte': (.05, .08, .05), 'crispee': (.55, .8, .5)}

class Humain:
    """h = Humain(sexe=1, age=20, ...); h.pose(...); h.bras(...); h.expression('choc'); h.construire()"""
    def __init__(s, pos=(0, 0, 0), rot=0., sexe=1., age=25, taille=1.78, ethnie=None, muscle=.5, poids=.5, visage=None, stylise=.35):
        s.pos, s.rot, s.taille, s.age, s.sexe = np.array(pos, float), rot, taille, age, sexe; V = _B['V'].astype(np.float32).copy(); e = ethnie or {'african': .8, 'caucasian': .2}
        ag = {'young': 1-max(0, (age-25)/65), 'old': max(0, (age-25)/65)} if age >= 25 else ({'young': (age-12)/13, 'child': 1-(age-12)/13} if age >= 12 else {'child': max(0, (age-1)/11), 'baby': 1-max(0, (age-1)/11)}); sx = {'male': sexe, 'female': 1-sexe}
        s.race = max(e, key=e.get)
        def tri(x, n): return {'min'+n: max(0, 1-2*x), 'average'+n: 1-abs(2*x-1), 'max'+n: max(0, 2*x-1)}
        for a, wa in ag.items():
            for g, wg in sx.items():
                for r, wr in e.items(): _ajoute(V, f'macrodetails/{r}-{g}-{a}', wa*wg*wr)
                for m, wm in tri(muscle, 'muscle').items():
                    for p, wp in tri(poids, 'weight').items():
                        if wa*wg*wm*wp > 0 and f'macrodetails/universal-{g}-{a}-{m}-{p}' in CIBLES: _ajoute(V, f'macrodetails/universal-{g}-{a}-{m}-{p}', wa*wg*wm*wp)
        for k, w in (visage or {}).items():
            L = [k] if '/' in k and k in CIBLES else [k.replace('/', '/l-', 1), k.replace('/', '/r-', 1)]
            for q in L: _ajoute(V, q, w)
        if stylise:   # très légère signature de la chaîne : yeux un peu plus grands
            for c in 'lr': _ajoute(V, f'eyes/{c}-eye-scale-incr', stylise)
        s.V0 = V; s.expr = {}; s.R = {}; s.mains = {'L': 'repos', 'R': 'repos'}; s.regard_ = (0, 0); s.objets = []; s._ik = {}
        Vb = _repere(V); bas = Vb[:13380, 2].min(); h = Vb[:13380, 2].max()-bas; s.k = taille/h; s.bas = bas; s._rest()
    def _rest(s):
        V = s.V0.copy()
        for k, w in s.expr.items(): _ajoute(V, f"expression/units/{s.race if s.race != 'asian' else 'asian'}/{k}", w)
        s.Vr = (_repere(V)-[0, 0, s.bas])*s.k; N = (_repere(s.V0)-[0, 0, s.bas])*s.k
        s.jh = np.array([N[j].mean(0) for j in JH]); s.jt = np.array([N[j].mean(0) for j in JT]); s.Vn = N
    # --- jeu
    def expression(s, nom=None, **k):
        """expression('choc') ou expression({...}), avec dosage : expression('peur', force=.6). clignement de 0 à 1."""
        f = k.pop('force', 1.); c = k.pop('clignement', 0); d = dict(EXPR[nom]) if isinstance(nom, str) else dict(nom or {}); s.expr = {a: b*f for a, b in d.items()}
        for a, b in k.items(): s.expr[a.replace('_', '-')] = b
        if c: s.expr.update({a: c for a in ('eye-left-closure', 'eye-right-closure')}); [s.expr.pop(f'eye-{q}-opened-up', 0) for q in ('left', 'right')]
        s._rest(); return s
    def tourner(s, os_, x=0, y=0, z=0):
        """Rotation d'une partie du corps en radians. x : pencher en avant (+). z : tourner vers sa gauche (+). y : incliner."""
        G = {'tete': [('neck02', .25), ('neck03', .25), ('head', .5)], 'buste': [('spine03', .35), ('spine02', .35), ('spine01', .3)], 'bassin': [('spine05', 1)]}
        for b, w in G.get(os_, [(os_, 1)]): s.R[b] = euler(x*w, y*w, z*w)
        return s
    def appui(s, cote='D', force=1.):
        """Poids sur une jambe : bassin incliné, genou libre plié, buste qui compense."""
        g = 1 if cote == 'D' else -1; f = force; a, l = ('R', 'L') if cote == 'D' else ('L', 'R'); q = .055*f; s.sol = True
        s.R.update({'root': euler(y=g*q), 'spine05': euler(y=-g*q*.9), 'spine03': euler(y=-g*q*.75), 'spine02': euler(y=-g*q*.45), 'neck01': euler(y=g*q*.5), 'upperleg01.'+a: euler(y=g*(-.075-q), x=.03), 'foot.'+a: euler(y=g*.075, z=-g*-.10),
                    'upperleg01.'+l: euler(y=g*(.045-q), x=-.30*f, z=g*.14*f), 'lowerleg01.'+l: euler(x=.46*f), 'foot.'+l: euler(x=-.15*f, y=-g*.045, z=g*.16*f)}); return s
    def saisir(s, cote, diam=.011):
        """Pince réelle : cherche la flexion du pouce et de l'index pour que leurs pulpes touchent l'objet. Rend (milieu, direction)."""
        c = 'R' if cote == 'D' else 'L'; k = s.taille/1.75; best = (9, None); g0 = dict(s.mains)
        for i1 in (.35, .55, .75, .95):
            for kp in (.15, .35, .55, .8):
                for op in (0., .3, .6):
                    s.mains[c] = ((i1, i1*1.1, i1*.55), (i1+.12, i1*1.1+.1, i1*.6), (1.05, 1.15, .7), (1.15, 1.2, .75)); s.mains['pouce'+c] = kp; s.mains['oppose'+c] = op; s._squelette(); a, b = s.point('finger1-3.'+c, True), s.point('finger2-3.'+c, True); e = abs((a-b).length-(diam+.016)*k)
                    if e < best[0]: best = (e, (s.mains[c], kp, op))
        s.mains[c], s.mains['pouce'+c], s.mains['oppose'+c] = best[1]; s._squelette(); return s.pince(cote)
    def pince(s, cote):
        c = 'R' if cote == 'D' else 'L'; a, b, i0 = s.point('finger1-3.'+c, True), s.point('finger2-3.'+c, True), s.point('finger2-2.'+c); m = (a+b)/2; return m, ((b-i0).normalized()+(a-s.point('finger1-2.'+c)).normalized()).normalized()
    def regard(s, x=0, z=0): s.regard_ = (x, z); return s
    def bras(s, cote, cible, doigts=(0, 0, -1), paume=None, main='repos', coude=(0, .6, -.5)):
        """Pose un bras par cinématique inverse. cible : poignet, dans le repère du personnage. cote 'D' ou 'G' (les siens)."""
        c = 'R' if cote == 'D' else 'L'; s._ik[c] = (np.array(cible, float), np.array(doigts, float), np.array(paume if paume is not None else ((1, 0, 0) if c == 'R' else (-1, 0, 0)), float), np.array(coude, float)); s.mains[c] = main; return s
    def _squelette(s):
        n = len(OS); G = np.zeros((n, 3, 3)); T = np.zeros((n, 3)); s.G, s.T = G, T; ov = {'upperleg01.L': euler(y=.085, x=-.07), 'upperleg01.R': euler(y=-.085, x=.02), 'lowerleg01.L': euler(x=.13), 'foot.L': euler(y=-.085, z=-.12), 'foot.R': euler(y=.085, z=.12), **s.R}
        def fk(i):
            p = PAR[i]; Rp = G[p] if p >= 0 else np.eye(3); hp = (Rp@(s.jh[i]-s.jh[p])+T[p]) if p >= 0 else s.jh[i]
            G[i] = ov_g[i] if i in ov_g else Rp@ov.get(OS[i], np.eye(3)); T[i] = hp
        ov_g = {}
        for i in range(n): fk(i)
        for c, (W, dg, pm, cd) in s._ik.items():
            iu, il, iw = (IO[f'{q}.{c}'] for q in ('upperarm01', 'lowerarm01', 'wrist')); cl = IO['clavicle.'+c]
            S, E, P = s.jh[iu], s.jh[il], s.jh[iw]; Sp = T[iu]; lever = np.clip((W[2]-Sp[2]+.05)*.9, 0, .35)
            if lever > 0: ov['clavicle.'+c] = euler(y=lever*(1 if c == 'R' else -1)); [fk(i) for i in range(n)]; Sp = T[iu]
            a, b = np.linalg.norm(E-S), np.linalg.norm(P-E); d = W-Sp; L = min(np.linalg.norm(d), (a+b)*.995); u = d/np.linalg.norm(d); x = (a*a-b*b+L*L)/(2*L); h = math.sqrt(max(0, a*a-x*x))
            v = cd-u*(cd@u); v /= np.linalg.norm(v); Ep = Sp+u*x+v*h; Wp = Sp+u*L
            # repères : axe du bras + plan du coude
            def rep(p, q, nn): X = (q-p)/np.linalg.norm(q-p); Z = np.cross(X, nn); Z /= np.linalg.norm(Z); return np.stack([X, np.cross(Z, X), Z], 1)
            n0 = np.array([0, .25, -1.]) ; n0 = np.array([0., -1., 0.]) if False else n0; ch0 = np.cross((E-S), (P-E)); ch0 = ch0/np.linalg.norm(ch0) if np.linalg.norm(ch0) > 1e-3 else np.array([0, 0, 1.]); chp = np.cross(Ep-Sp, Wp-Ep); nz = np.linalg.norm(chp)
            chp = chp/nz if nz > 1e-4 else np.cross(u, v)
            ov_g[iu] = rep(Sp, Ep, chp)@rep(S, E, ch0).T; [fk(i) for i in range(n)]
            G2 = rep(Ep, Wp, chp)@rep(E, P, ch0).T
            f0 = s.jh[IO['finger3-1.'+c]]-P; f0 /= np.linalg.norm(f0); t0 = s.jh[IO['finger2-1.'+c]]-s.jh[IO['finger5-1.'+c]]; pn0 = np.cross(f0, t0)*(1 if c == 'L' else -1); pn0 /= np.linalg.norm(pn0)
            s.pn0 = getattr(s, 'pn0', {}); s.pn0[c] = pn0
            def rf(f, q): f = f/np.linalg.norm(f); q = q-f*(q@f); q /= np.linalg.norm(q); return np.stack([f, q, np.cross(f, q)], 1)
            Gm = rf(dg, pm)@rf(f0, pn0).T; ov_g[il] = G2
            # torsion de l'avant-bras répartie vers la main
            ax = (Wp-Ep)/np.linalg.norm(Wp-Ep); D = Gm@G2.T; q = Matrix(D.tolist()).to_quaternion(); tw = 2*math.atan2(float(np.dot([q.x, q.y, q.z], ax)), q.w); tw = (tw+math.pi) % (2*math.pi)-math.pi
            ov_g[il] = axe(ax, tw*.3)@G2; ov_g[IO['lowerarm02.'+c]] = axe(ax, tw*.7)@G2; ov_g[iw] = Gm; [fk(i) for i in range(n)]
        for c in 'LR':
            k = MAIN[s.mains[c]] if isinstance(s.mains[c], str) else s.mains[c]; iw = IO['wrist.'+c]; f0 = s.jh[IO['finger3-1.'+c]]-s.jh[iw]; t0 = s.jh[IO['finger2-1.'+c]]-s.jh[IO['finger5-1.'+c]]; pn = np.cross(f0, t0)*(1 if c == 'L' else -1); pn /= np.linalg.norm(pn)
            for d in range(2, 6):
                kd = k[d-2] if isinstance(k[0], (tuple, list)) else k
                for j in (1, 2, 3):
                    i = IO[f'finger{d}-{j}.{c}']; dr = s.jt[i]-s.jh[i]; dr /= np.linalg.norm(dr); ov[OS[i]] = axe(np.cross(dr, pn), kd[j-1]*(1+.06*(d-3)))
            kp = s.mains.get('pouce'+c, .35 if s.mains[c] in ('tient', 'poing') else .12)
            for j in (1, 2, 3):
                i = IO[f'finger1-{j}.{c}']; dr = s.jt[i]-s.jh[i]; dr /= np.linalg.norm(dr); ov[OS[i]] = axe(np.cross(dr, pn*.6-t0/np.linalg.norm(t0)), kp*(1 if j > 1 else .8))@(axe(np.cross(dr, pn), s.mains.get('oppose'+c, 0)) if j == 1 else np.eye(3))
        for i in range(n): fk(i)
        if getattr(s, 'sol', False): ids = np.where((s.Vn[:13380, 2] < .05*s.taille) & (np.abs(s.Vn[:13380, 0]) < .3*s.taille))[0]; s.T -= [0, 0, s.peau(s.Vn, None)[ids][:, 2].min()]
    def peau(s, V=None, ids=None):
        V = s.Vr if V is None else V; ids = np.arange(len(V)) if ids is None else ids; R = np.zeros_like(V, dtype=float)
        for j in range(WI.shape[1]):
            b = WI[ids, j]; R += WW[ids, j][:, None]*(np.einsum('nij,nj->ni', s.G[b], V-s.jh[b])+s.T[b])
        return R
    def monde(s, P):
        c, q = math.cos(s.rot), math.sin(s.rot); P = np.asarray(P, float); return P@np.array([[c, q, 0], [-q, c, 0], [0, 0, 1]])+s.pos
    def point(s, os_, bout=False):
        i = IO[os_]; return Vector(s.monde((s.G[i]@(s.jt[i]-s.jh[i])+s.T[i]) if bout else s.T[i]))
    # --- fabrication
    def construire(s, tenue=None, peau=('#7a4a30', '#6a2c28'), chaud='#a8472c', iris=('#2c160b', '#6b3d1c'), cheveux=None, barbe=None, sub=2, sim=True, graine=1):
        s._squelette(); s.rng = np.random.default_rng(graine); s.Vp = s.monde(s.peau()); s.tenue = tenue or {}; Vn = s.Vn; Fb = F['body']
        lev = np.clip(sum(masque(f'mouth/mouth-{q}lip-volume-incr') for q in ('upper', 'lower'))*1.5, 0, 1); rouge = np.clip(sum(masque(f'cheek/{c}-cheek-volume-incr') for c in 'lr'), 0, 1)+masque('nose/nose-volume-incr')*.6
        s._tete(); h, b, l = s.hb; bz = np.clip(np.clip((.0-h)/.22, 0, 1)*np.clip((b+.05)/.2, 0, 1)*np.clip((h+1.25)/.2, 0, 1), 0, 1)*(1-lev)*np.clip((np.abs(l)-.16)/.12+np.clip((-.42-h)/.1, 0, 1)+(np.abs(h+.30) < .07), 0, 1)
        m = mat_peau(peau[0], peau[1], chaud, (barbe or {}).get('coul', cheveux['coul'] if cheveux else '#1a1210'), (barbe or {}).get('ombre', 0), max(0, (s.age-35)/40)); s.barbe_m = bz
        garde = np.ones(len(Fb), bool); cache = np.zeros(len(Vn), bool)
        for k, t in s.tenue.items():
            if 'cache' in t: cache |= t['cache'](s)
        garde = ~cache[Fb].all(1); o, u = _objet('peau', s.Vp, Fb[garde], m, sub, dict(levres=lev, rouge=rouge, barbe=bz, rides=s._rides())); s.objets.append(o); s.corps = o
        # yeux
        me = mat_oeil(*iris); s.yeux = []
        for c, g in (('L', 'helper-l-eye'), ('R', 'helper-r-eye')):
            ids = np.unique(F[g]); P = s.peau(s.Vn, None)[ids]; ce = (P.min(0)+P.max(0))/2; r = (P.max(0)-P.min(0))[[0, 2]].mean()/2; ih = IO['head']; ctr = s.monde(ce)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=1, location=ctr); e = bpy.context.object; e.data.shade_smooth(); e.data.materials.append(me)
            R = euler(z=s.rot)@s.G[ih]@euler(x=s.regard_[1]*-1, z=s.regard_[0]); e.rotation_euler = Matrix(R.tolist()).to_euler(); e.scale = (r*1.0,)*3; s.yeux.append(e); s.objets.append(e)
        # dents, langue
        md = mat_simple('dents', '#d9cfbd', .25, .6); ml = mat_simple('langue', '#8a3f3a', .4, .4)
        for g, mm in (('helper-upper-teeth', md), ('helper-lower-teeth', md), ('helper-tongue', ml)): s.objets.append(_objet(g, s.Vp, F[g], mm, 1)[0])
        s._cils(); s._sourcils((cheveux or {}).get('sourcils', (cheveux or {}).get('coul', '#1a1210')))
        if cheveux: s._cheveux(**{k: v for k, v in cheveux.items() if k != 'sourcils'})
        if barbe and barbe.get('long', 0): s._barbe(**{k: v for k, v in barbe.items() if k != 'ombre'})
        s.args = dict(tenue=tenue, peau=peau, chaud=chaud, iris=iris, cheveux=cheveux, barbe=barbe, sub=sub, sim=sim, graine=graine); s.chair = list(s.objets)
        if sim is not None:
            for k, t in s.tenue.items(): t['f'](s, sim=sim)
        return s
    def rejouer(s):
        """Nouvelle pose de tête, regard, expression ou main : refait la peau et les cheveux, garde les vêtements déjà simulés (moins de 3 s)."""
        for o in s.chair: d = o.data; bpy.data.objects.remove(o, do_unlink=True)
        s.objets = [o for o in s.objets if o not in s.chair] if False else []; a = dict(s.args); a['sim'] = None; sim = s.args['sim']; bpy.data.orphans_purge(do_recursive=True); s.construire(**a); s.args['sim'] = sim; return s
    def _rides(s):
        """Fines rides d'expression (relief), dosées par l'âge et par les sourcils levés."""
        h, b, l = s.hb; ex = abs(s.jh[IO['eye.L']][0]/s.dp); al = np.abs(l); av = np.clip(b/.3, 0, 1); a = np.clip((s.age-22)/45, .05, 1)+.5*max(0, s.expr.get('eyebrows-left-up', 0)-.25)
        fr = np.sin((h+.02*np.sin(l*9))*2*math.pi/.075)*np.exp(-((h-.40)/.13)**2)*np.exp(-(al/.42)**4); d = np.hypot((al-ex*1.62)/.10, (h+.0)/.16); po = np.sin(np.arctan2(h, al-ex*1.25)*11)*np.exp(-d*d); return (fr*.6+po*.5)*av*a*.2
    def _tete(s):
        """Coordonnées de tête : h hauteur (0 = yeux, 1 = sommet), b avant(+)/arrière, l côté."""
        V = s.Vn; oe = (s.jh[IO['eye.L']]+s.jh[IO['eye.R']])/2; T = V[:13380][:, 2].max(); s.dh = T-oe[2]; av = V[:13380][np.abs(V[:13380][:, 2]-oe[2]) < .02][:, 1].min(); ar = V[:13380][np.abs(V[:13380][:, 2]-oe[2]) < .02][:, 1].max(); s.cy = (av+ar)/2; s.dp = (ar-av)/2
        s.hb = ((V[:, 2]-oe[2])/s.dh, -(V[:, 1]-s.cy)/s.dp, V[:, 0]/s.dp); s.oe = oe; ih = [IO[x] for x in OS if x in IO]; s.wt = s.hb[0] > -1.6
    def _semer(s, poids, n):
        """n racines sur la peau, au hasard selon un poids par sommet. Rend (faces, coordonnées) pour suivre les expressions."""
        T = np.concatenate([F['body'][:, [0, 1, 2]], F['body'][:, [0, 2, 3]]]); V = s.Vn; a = np.linalg.norm(np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]), axis=1)*poids[T].mean(1); a[a < 1e-12] = 0
        i = s.rng.choice(len(T), n, p=a/a.sum()); r1, r2 = np.sqrt(s.rng.random(n)), s.rng.random(n); B = np.stack([1-r1, r1*(1-r2), r1*r2], 1); return T[i], B
    def _suivre(s, T, B, V): return (V[T]*B[:, :, None]).sum(1)
    def _normales(s, T, V): n = np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]); return n/np.linalg.norm(n, axis=1, keepdims=True).clip(1e-12)
    def _dir(s, v): return np.asarray(v)@(euler(z=s.rot)@s.G[IO['head']]).T
    def _cils(s):
        P = []; arr = np.arange(13380); from scipy.spatial import cKDTree; kd = cKDTree(s.Vn[:13380]); m = mat_cheveux('#0a0605', .3)
        for g in F:
            if 'eyelash' not in g: continue
            f = F[g]; d = kd.query(s.Vn[np.unique(f)])[0]; D = dict(zip(np.unique(f).tolist(), d))
            for q in f:
                e = [(q[i], q[(i+1) % 4]) for i in range(4)]; k = min(range(4), key=lambda i: D[e[i][0]]+D[e[i][1]]); a, b = e[k]; c, dd = e[(k+2) % 4]
                for t in s.rng.random(5): p0 = s.Vp[a]*(1-t)+s.Vp[b]*t; p1 = s.Vp[dd]*(1-t)+s.Vp[c]*t; P.append((p0, p1))
        P = np.array(P); L = np.linalg.norm(P[:, 1]-P[:, 0], axis=1); P = P[(L > .0008)]; t = np.linspace(0, 1, 5)[None, :, None]; up = s._dir([[0, 0, 1.]])
        s.objets.append(meches('cils', P[:, :1]*(1-t)+P[:, 1:]*t+up*0, np.full(len(P), .00013), m, .2))
    def _sourcils(s, coul, n=620, epais=1.25):
        """Poil par poil : dressés et clairsemés vers le nez, couchés vers la tempe, longueurs irrégulières."""
        ex = abs(s.jh[IO['eye.L']][0]/s.dp); m = mat_cheveux(coul, .42); bv = BVHTree.FromPolygons(s.Vn.tolist(), F['body'].tolist()); T4 = F['body']; roots = []; k = s.taille/1.75
        for c in (-1, 1):
            for i in range(n):
                q = s.rng.random(); xx = .34+q*1.26+s.rng.normal()*.02; ep = (.062*(1-q)**.55+.010)*(1 if s.sexe > .5 else .66)*epais; hh = .178+.050*math.sin(min(1, q/.70)*math.pi/2)-.105*max(0, q-.64)/.36+np.clip(s.rng.normal(), -1.7, 1.7)*.30*ep
                if s.rng.random() > np.interp(q, [0, .12, .3, .85, 1], [.35, .75, 1, .85, .35]): continue
                z = bv.ray_cast(Vector((c*xx*ex*s.dp, s.cy-s.dp*2, s.oe[2]+hh*s.dh)), Vector((0, 1, 0)))
                if z[0] is None: continue
                tri = T4[z[2]][:3]; A = np.stack([s.Vn[j] for j in tri], 1); w = np.linalg.lstsq(np.vstack([A, np.ones(3)*.1]), np.append(np.array(z[0]), .1), rcond=None)[0]; roots.append((tri, w, c, q, hh))
        T = np.array([x[0] for x in roots]); B = np.array([x[1] for x in roots]); p = s._suivre(T, B, s.Vp); N = s._normales(T, s.Vp); c = np.array([x[2] for x in roots]); q = np.array([x[3] for x in roots]); nn = len(q); j = s.rng.normal(size=nn)
        d = s._dir(np.stack([c*(.30+q*1.1), np.zeros(nn), np.interp(q, [0, .2, .6, 1], [1.15, .7, .08, -.5])+j*.16], 1)); d /= np.linalg.norm(d, axis=1, keepdims=True); d = d-N*(d*N).sum(1, keepdims=True)*.9
        L = (.0088*k*(1-.32*q)*s.rng.uniform(.5, 1.2, nn))[:, None]; u = np.linspace(0, 1, 6); up = s._dir([[0, 0, 1.]])
        s.objets.append(meches('sourcils', np.stack([p+N*.0002+d*L*x-up*L*.22*x*x+N*.0022*k*math.sin(x*2.5) for x in u], 1), s.rng.uniform(.00009, .00015, nn)*k, m, .2))
    def _cuir(s, front=.62, tempe=.34, nuque=-.62):
        h, b, l = s.hb; al = np.abs(l); lim = np.interp(b, [-1.1, -.55, -.12, .12, .3, .52, .72, .95], [nuque, nuque+.02, -.12, .1, tempe-.04, tempe+.12, front-.03, front]); w = np.clip((h-lim)/.07, 0, 1)
        w[(h < .3) & (h > -.62) & (b > -.34) & (b < .22) & (al > .735)] = 0; w[13380:] = 0; w *= WW[:, 0] > 0; return w
    def _cheveux(s, coul='#120c0a', style='boucles', long=.05, n=26000, melange=None, front=.62, **k):
        P = None; w = s._cuir(front, k.get('tempe', .34)); m = mat_cheveux(coul, k.get('rug', .34), melange); up = s._dir([[0, 0, 1.]]); av = s._dir([[0, -1., 0]]); r = s.rng
        if style == 'ras':
            T, B = s._semer(w, n); p = s._suivre(T, B, s.Vp); N = s._normales(T, s.Vp); h = s._suivre(T, B, np.stack(s.hb, 1)); L = (long*np.interp(h[:, 0], [-.4, .15, .55, 1], [.25, .45, .9, 1.])*r.uniform(.75, 1.1, n))[:, None]; j = r.normal(size=(n, 3))*.5; d = N+j; d /= np.linalg.norm(d, axis=1, keepdims=True)
            P = np.stack([p+d*L*q+np.cross(d, j)*L*.45*math.sin(q*3) for q in np.linspace(0, 1, 5)], 1); ra = np.full(n, .00011)
        elif style == 'boucles':   # chaque boucle est un ressort de cheveux fins
            nb = k.get('boucles', 1500); T, B = s._semer(w, nb); p = s._suivre(T, B, s.Vp); N = s._normales(T, s.Vp); h = s._suivre(T, B, np.stack(s.hb, 1)); q = n//nb; M = 26; t = np.linspace(0, 1, M)
            L = long*np.interp(h[:, 0], [-.6, -.1, .35, .75], [.28, .42, .9, 1.12])*r.uniform(.75, 1.25, nb); dd = N+.35*r.normal(size=(nb, 3))+av*.18*np.clip(h[:, 1:2], 0, 1); dd /= np.linalg.norm(dd, axis=1, keepdims=True)
            a1 = np.cross(dd, r.normal(size=(nb, 3))); a1 /= np.linalg.norm(a1, axis=1, keepdims=True); a2 = np.cross(dd, a1); R = r.uniform(.0042, .0072, nb); to = r.uniform(1.5, 2.6, nb)*np.sign(r.uniform(-1, 1, nb)); ph = r.uniform(0, 6.28, nb); X = []
            for j in range(q):
                o = r.normal(size=(nb, 3))*.0011; e = r.uniform(.8, 1.1, nb); an = ph[:, None]+r.normal(size=nb)[:, None]*.16+to[:, None]*2*math.pi*t[None]; rr = (R*r.uniform(.82, 1.15, nb))[:, None]*np.clip(t[None]*5, 0, 1)
                c = p[:, None]+dd[:, None]*(L*e)[:, None, None]*(t[None, :, None])-up[:, None]*((L*.42)[:, None, None]*t[None, :, None]**2)+o[:, None]*np.clip(t*4, 0, 1)[None, :, None]
                X.append(c+a1[:, None]*(np.cos(an)*rr)[..., None]+a2[:, None]*(np.sin(an)*rr)[..., None])
            P = np.concatenate(X); ra = np.full(len(P), .00012)
        elif style == 'coupe':   # court sur les côtés, dessus long balayé, en vraies mèches
            from scipy.spatial import cKDTree
            kk = s.taille/1.75; T, B = s._semer(w, n); p0 = s._suivre(T, B, s.Vn); Nn = s._normales(T, s.Vn); hb = s._suivre(T, B, np.stack(s.hb, 1)); tete = np.where((s.hb[0] > -.9) & (np.arange(len(s.Vn)) < 13380))[0]; Fb = F['body']; NV = np.zeros_like(s.Vn)
            for a_, b_, c_ in ((0, 1, 2), (0, 2, 3)): z = np.cross(s.Vn[Fb[:, b_]]-s.Vn[Fb[:, a_]], s.Vn[Fb[:, c_]]-s.Vn[Fb[:, a_]]); [np.add.at(NV, Fb[:, i], z) for i in (a_, b_, c_)]
            NV /= np.linalg.norm(NV, axis=1, keepdims=True).clip(1e-9); kd = cKDTree(s.Vn[tete]); dessus = np.clip((hb[:, 0]-.50+.12*np.abs(hb[:, 2]))/.22, 0, 1); av_ = np.clip(hb[:, 1], -1, 1)
            L = kk*(k.get('cote', .013)*np.clip(1.1+hb[:, 0]*.9, .35, 1.6)*(1-dessus)+long*dessus*(1+.28*av_))*r.uniform(.84, 1.08, n); se = k.get('sens', 1)
            pg = np.stack([se*(.46+.2*av_)*dessus, .55-.25*av_*dessus, .62*dessus*np.clip(.55+av_, .25, 1.2)-.75*(1-dessus)], 1); X = np.empty((n, 16, 3)); X[:, 0] = p0; v = Nn*(.55+.75*dessus)[:, None]*k.get('racine', 1.)+pg*.55; cur = p0.copy(); ep = (.0012+.010*dessus*r.random(n))*kk
            for j in range(1, 16):
                v += pg*.13+np.array([0, 0, -1.])*k.get('poids', .10); v /= np.linalg.norm(v, axis=1, keepdims=True); cur = cur+v*(L/15)[:, None]; i = tete[kd.query(cur)[1]]; sg = ((cur-s.Vn[i])*NV[i]).sum(1); x = np.clip(ep-sg, 0, None)[:, None]; cur = cur+NV[i]*x; tch = (x[:, 0] > 0)[:, None]; v = np.where(tch, v-NV[i]*np.minimum(0, (v*NV[i]).sum(1, keepdims=True)), v); X[:, j] = cur
            ce = r.choice(n, k.get('meches', 520), replace=False); _, cl = cKDTree(p0[ce]*[1, 1, 1.2]).query(p0*[1, 1, 1.2]); q = np.linspace(0, 1, 16)[None, :, None]; ser = (.18+.62*dessus)[:, None, None]; X = X+(X[ce[cl]]+(p0-p0[ce[cl]])[:, None]*(1-q)-X)*ser*q**1.2
            X += (r.normal(size=(n, 1, 3))*.0016+r.normal(size=(n, 1, 3))*.0035*(r.random((n, 1, 1)) > .93))*kk*q*(.4+dessus[:, None, None]); P = s.monde(np.einsum('ij,nkj->nki', s.G[IO['head']], X-s.jh[IO['head']]).reshape(-1, 3)+s.T[IO['head']]).reshape(n, 16, 3); ra = np.full(n, .00013*kk)
        elif style in ('chignon', 'tresse', 'court', 'carre'):
            T, B = s._semer(w, n); pn = s._suivre(T, B, s.Vn); hb = s._suivre(T, B, np.stack(s.hb, 1)); ct = np.array([0, s.cy+s.dp*.05, s.oe[2]+s.dh*.22]); bv = BVHTree.FromPolygons(s.Vn.tolist(), F['body'].tolist()); M = 22; t = np.linspace(0, 1, M)
            pos = lambda X: s.monde(np.einsum('ij,nj->ni', s.G[IO['head']], X-s.jh[IO['head']])+s.T[IO['head']])
            def sur(D, e):
                out = np.empty_like(D)
                for i, d in enumerate(D):
                    q = bv.ray_cast(Vector(ct+d*.4), Vector(-d)); dst = (np.linalg.norm(np.array(q[0])-ct) if q[0] is not None else .1); out[i] = ct+d*(min(dst, .135)+e[i])
                return out
            d0 = pn-ct; d0 /= np.linalg.norm(d0, axis=1, keepdims=True); mid = r.integers(0, 260, n); ep = .002+.012*k.get('volume', .5)*r.random(n)
            if style in ('chignon', 'tresse'):
                cb = np.array([0, .88, k.get('haut', .35)]); cb /= np.linalg.norm(cb); fin = cb+r.normal(size=(n, 3))*.06; X = np.empty((n, M, 3)); onde = r.normal(size=(260, 2))
                for j, q in enumerate(t):
                    u = q**.92; D = d0*(1-u)+fin*u+np.array([0, 0, 1.])*(.55*math.sin(math.pi*u))*np.clip(1.1*hb[:, 1:2]+.15, 0, 1)*.55; D /= np.linalg.norm(D, axis=1, keepdims=True); X[:, j] = sur(D, ep*min(1, q*7)+.0012*np.sin(q*9+onde[mid, 0]*3)*min(1, q*5)+(.006*np.clip(q-.8, 0, 1)*5))
                P = pos(X.reshape(-1, 3)).reshape(n, M, 3); cc = pos((ct+cb*(.112+.03))[None])[0]; ax = s._dir([cb])[0]
                if style == 'chignon':   # cheveux enroulés
                    q = 9000; a = r.uniform(0, 6.28, q); rb = k.get('chignon', .034); v1 = np.cross(ax, [1, 0, .2]); v1 /= np.linalg.norm(v1); v2 = np.cross(ax, v1); tt = np.linspace(0, 1, 30); of_ = np.clip(r.normal(size=q)*.42, -1, 1); b_ = r.integers(0, 8, q)*math.pi/4+of_*.40; rr = rb*(.66+.36*np.sqrt(1-of_**2*.96))*np.sqrt(r.uniform(.8, 1, q))*np.where(r.random(q) > .985, 1.12, 1); Y = np.empty((q, 30, 3))
                    for j, z in enumerate(tt):
                        A = a+z*2.6; Bx = b_+A*.5+.12*np.sin(A*2); R1 = rb*.95+rr*.72*np.cos(Bx); Y[:, j] = cc+v1*(np.cos(A)*R1)[:, None]+v2*(np.sin(A)*R1)[:, None]+ax*(rr*.85*np.sin(Bx))[:, None]
                    s.objets.append(meches('chignon', Y, np.full(q, .00016), m, .8))
                else:
                    q = 9000; tt = np.linspace(0, 1, 46); LT = k.get('tresse', .42); br = r.integers(0, 3, q); of = r.normal(size=(q, 3))*.0052; Y = np.empty((q, 46, 3)); lat = s._dir([[1., 0, 0]])[0]; ar = -s._dir([[0, -1., 0]])[0]
                    for j, z in enumerate(tt):
                        A = z*26+br*2.094; e_ = (1-.55*z); Y[:, j] = cc-ax*.02+ar*(.02*math.sin(z*2))+np.array([0, 0, -1.])*LT*z+lat*(np.sin(A)*.015*e_)[:, None]+ar*(np.sin(2*A)*.008*e_)[:, None]+of*e_
                    s.objets.append(meches('tresse', Y, np.full(q, .00016), m, .8))
            else:
                bas = k.get('bas', -.9 if style == 'carre' else -.1); X = np.empty((n, M, 3)); cote = np.where(pn[:, 0] > -.018, 1, -1); L = long*r.uniform(.85, 1.08, n)*(np.interp(hb[:, 0], [-.6, 0, .6], [.35, .6, 1]) if style == 'court' else 1.)
                cur = pn.copy(); Nn = s._normales(T, s.Vn); el = np.stack([cote*.8, np.where(hb[:, 1] > .2, -.55, .5), np.full(n, .3)], 1) if style == 'carre' else np.stack([cote*.12+.35, np.full(n, k.get('sens', .75)), np.full(n, .15)], 1); vel = Nn*k.get('racine', .8)+el; X[:, 0] = cur; tou = r.normal(size=(260, 3))*.22
                for j in range(1, M):
                    vel = vel+np.array([0, 0, -1.])*(.16 if style == 'carre' else k.get('poids', .10)); vel /= np.linalg.norm(vel, axis=1, keepdims=True); cur = cur+(vel+tou[mid]*.5)*(L/(M-1))[:, None]
                    for i in range(n):
                        q = bv.find_nearest(Vector(cur[i])); dv = np.array(cur[i])-np.array(q[0]); sg = dv@np.array(q[1])
                        if sg < ep[i]: cur[i] = np.array(q[0])+np.array(q[1])*ep[i]; vv = vel[i]-np.array(q[1])*(vel[i]@np.array(q[1])); vel[i] = vv/(np.linalg.norm(vv)+1e-6)
                    X[:, j] = cur
                P = pos(X.reshape(-1, 3)).reshape(n, M, 3)
            ra = np.full(n, .00015)
        if P is not None: s.objets.append(meches('cheveux', P, ra, m, .35))
    def lunettes(s, coul='#17171a', r=.0265, ep=.0019):
        """Lunettes rondes posées sur le vrai nez, branches jusqu'aux oreilles."""
        m = mat_simple('lunettes', coul, .3, .25); R = euler(z=s.rot)@s.G[IO['head']]; X, Y, Z = R[:, 0], R[:, 1], R[:, 2]; kd = BVHTree.FromPolygons(s.Vp.tolist(), F['body'].tolist()); C = [np.array(e.location)-Z*.0055*s.taille/1.75 for e in s.yeux]; av = .018*s.taille/1.75
        for _ in range(60):   # avance la monture jusqu'à ce que tout le cercle soit hors du visage
            pire = 1.
            for c in C:
                for a_ in np.linspace(0, 6.283, 40, endpoint=False): q_ = Vector(c-Y*av+X*math.cos(a_)*r*1.04+Z*math.sin(a_)*r); z_ = kd.find_nearest(q_); pire = min(pire, (q_-z_[0]).dot(z_[1]))
            if pire > ep*1.1 or av > .06: break
            av += .001
        C = [c-Y*av for c in C]; s.avance = av
        def fil(P, e=ep, ferme=False):
            c = bpy.data.curves.new('l', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = e; c.bevel_resolution = 5; q = c.splines.new('POLY'); q.points.add(len(P)-1); q.use_cyclic_u = ferme; [setattr(q.points[i], 'co', (*p, 1)) for i, p in enumerate(P)]; o = bpy.data.objects.new('l', c); bpy.context.collection.objects.link(o); c.materials.append(m); s.objets.append(o)
        for c, g in zip(C, (1, -1)):
            fil([c+X*math.cos(t)*r*1.04+Z*math.sin(t)*r for t in np.linspace(0, 2*math.pi, 60, endpoint=False)], ferme=True); d = c+X*g*r*1.04+Z*.006; ks = s.taille/1.75; or_ = s.Vp[np.where((s.hb[2]*g > .72) & (np.abs(s.hb[1]) < .25) & (np.abs(s.hb[0]) < .25))[0]]; o_ = or_[(or_@(X*g)).argmin()] if len(or_) else d+Y*.09; pr = float((o_-d)@Y)+.004; ec = max(.004, float((o_-d)@(X*g))+.004*ks); fil([d, d+X*g*ec*.6+Y*.005, d+X*g*ec+Y*pr*.3, d+X*g*ec+Y*pr*.85, d+X*g*ec*.95+Y*(pr+.012*ks)-Z*.012*ks])
        a, b = C[0]-X*r*1.03+Z*.004, C[1]+X*r*1.03+Z*.004; fil([a, (a+b)/2+Z*.004-Y*.002, b])
    def _barbe(s, coul='#120c0a', long=.008, n=9000, **k):
        T, B = s._semer(np.clip(s.barbe_m*1.3-.25, 0, 1), n); p = s._suivre(T, B, s.Vp); N = s._normales(T, s.Vp); d = N*.6+s._dir([[0, 0, -1.]])*.7+s.rng.normal(size=(n, 3))*.35; d /= np.linalg.norm(d, axis=1, keepdims=True); L = (long*s.rng.uniform(.5, 1.2, n))[:, None]
        s.objets.append(meches('barbe', np.stack([p+d*L*q+N*L*.2*math.sin(q*3) for q in np.linspace(0, 1, 5)], 1), np.full(n, .00011), mat_cheveux(coul, .4), .3))

# ---------------------------------------------------------------- vêtements : patron pris sur le corps, puis vraie simulation de tissu
def _region(s, noms, Fa):
    I = [IO[b] for b in OS if any(b.startswith(n) for n in noms)]; m = np.isin(WI, I)*WW; w = m.sum(1); return w[Fa].mean(1)
def _tissu(s, nom, faces, ecart, mat, sim, epais=.004, fixe=None, sub=1, raid=8, ample=.04, images=26, plis=.0, lissage=4):
    Vt = s.Vp; N = np.zeros_like(Vt); 
    for a, b, c in ((0, 1, 2), (0, 2, 3)):
        n = np.cross(Vt[faces[:, b]]-Vt[faces[:, a]], Vt[faces[:, c]]-Vt[faces[:, a]]); [np.add.at(N, faces[:, i], n) for i in (a, b, c)]
    N /= np.linalg.norm(N, axis=1, keepdims=True).clip(1e-9); X = Vt.copy(); u = np.unique(faces); X[u] = Vt[u]+N[u]*ecart(s.Vn[u])[:, None]
    A = {}; [A.setdefault(f[i], set()).update((f[(i+1) % 4], f[(i-1) % 4])) for f in faces.tolist() for i in range(4)]
    for _ in range(lissage): Y = X.copy(); [Y.__setitem__(i, .5*X[i]+.5*X[[q for q in v if q != i]].mean(0)) for i, v in A.items()]; X = Y
    X[u] += N[u]*(ecart(s.Vn[u])*.35)[:, None]
    P = s.Vn; ang = np.arctan2(P[:, 0], -(P[:, 1]-s.cy))
    o, uu = _objet(nom, X, faces, mat, 0); Q = P[uu]; k = s.taille/1.75; sg = np.where(Q[:, 0] > 0, 1, -1); E, W, S0 = (s.jh[IO[q+'.L']] for q in ('lowerarm01', 'wrist', 'upperarm01')); Qa = Q*[1, 1, 1]; Qa[:, 0] = np.abs(Qa[:, 0]); ax = (W-S0)/np.linalg.norm(W-S0); d = Qa-S0; t = d@ax; ra = d-t[:, None]*ax; e1 = np.cross(ax, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1)
    bw = (WW[uu]*np.isin(WI[uu], [IO[b] for b in OS if b.startswith(('upperarm', 'lowerarm', 'wrist'))])).sum(1)
    for nm, v in (('patron', np.stack([ang[uu]*90/(2*math.pi), (Q[:, 2]-np.abs(Q[:, 0])*.8*np.clip((Q[:, 2]-(S0[2]-.07*k))/(.09*k), 0, 1))/k/.0108, 0*sg], 1)), ('patronb', np.stack([np.arctan2(ra@e2, ra@e1)*33/(2*math.pi), t/k/.0108, 0*sg], 1))): 
        # par coin de face : le motif se referme sans couture (nombre entier de colonnes)
        li = np.empty(len(o.data.loops), np.int32); o.data.loops.foreach_get('vertex_index', li); vc = v[li].astype(np.float64); pi_ = np.repeat(np.arange(len(o.data.polygons)), [len(q_.vertices) for q_ in o.data.polygons]); mx = np.full(len(o.data.polygons), -1e9); np.maximum.at(mx, pi_, vc[:, 0]); T_ = 90 if nm == 'patron' else 33; vc[:, 0] += T_*(mx[pi_]-vc[:, 0] > T_/2)
        o.data.attributes.new(nm, 'FLOAT_VECTOR', 'CORNER').data.foreach_set('vector', vc.astype(np.float32).ravel())
    o.data.attributes.new('bras', 'FLOAT', 'POINT').data.foreach_set('value', bw.astype(np.float32))
    bpy.context.view_layer.objects.active = o; q = o.modifiers.new('d', 'SUBSURF'); q.levels = q.render_levels = sub
    if sim:
        c = bpy.data.objects.get('collision') 
        if not c or c.get('h') != id(s) % 100000:
            c, _ = _objet('collision', s.Vp, F['body']); c['h'] = id(s) % 100000; k = c.modifiers.new('c', 'COLLISION'); c.collision.thickness_outer = .004; c.collision.cloth_friction = 12; c.hide_render = True
        g = o.vertex_groups.new(name='fixe'); w = fixe(s.Vn[uu]) if fixe is not None else np.zeros(len(uu)); [g.add([i], float(x), 'REPLACE') for i, x in enumerate(w) if x > .01]
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); cl = o.modifiers.new('t', 'CLOTH'); e = cl.settings; e.quality = 5; e.mass = .25; e.tension_stiffness = 18; e.compression_stiffness = 12; e.shear_stiffness = 6; e.bending_stiffness = raid*.1; e.air_damping = 3; e.vertex_group_mass = 'fixe'; e.shrink_min = -ample
        cl.collision_settings.distance_min = .004; cl.collision_settings.use_self_collision = False; cl.point_cache.frame_start = 1; cl.point_cache.frame_end = images; sc = bpy.context.scene
        for f in range(1, images+1): sc.frame_set(f)
        dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); co = np.empty(len(ev.data.vertices)*3, np.float32); ev.data.vertices.foreach_get('co', co); o.modifiers.remove(cl); o.data.vertices.foreach_set('co', co); o.data.update(); sc.frame_set(1)
        k = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .005; o.collision.cloth_friction = 8
        l = o.modifiers.new('l', 'SMOOTH'); l.factor = .5; l.iterations = 2
    if plis:
        m_ = o.data; n_ = len(m_.vertices); C_ = np.empty(n_*3, np.float32); N_ = np.empty(n_*3, np.float32); m_.vertices.foreach_get('co', C_); m_.vertices.foreach_get('normal', N_); C_, N_ = C_.reshape(-1, 3), N_.reshape(-1, 3); k_ = s.taille/1.75; from scipy.spatial import cKDTree; R_ = s.Vn[cKDTree(s.Vp).query(C_)[1]]; o.data.vertices.foreach_set('co', (C_+N_*plis(R_/k_, C_/k_)[:, None]*k_).astype(np.float32).ravel()); m_.update()
    so = o.modifiers.new('e', 'SOLIDIFY'); so.thickness = epais; so.offset = 1; so.use_rim = True; f = o.modifiers.new('f', 'SUBSURF'); f.levels = f.render_levels = 1; o.data.shade_smooth(); s.objets.append(o); return o
def _bord(s, o, cotes, prend=lambda c, n: True):
    """Bord-côte tricoté : suit chaque ouverture du vêtement simulé. cotes(centre, rayon) -> (largeur, épaisseur, matière, rabat) ou None."""
    dg = bpy.context.evaluated_depsgraph_get(); m = o.evaluated_get(dg).data if not o.modifiers.get('e') else None
    A = o.modifiers['e'].show_viewport; o.modifiers['e'].show_viewport = False; dg.update(); m = o.evaluated_get(dg).to_mesh(); V = np.array([v.co for v in m.vertices]); C = {}
    for f in m.polygons:
        q = list(f.vertices)
        for a, b in zip(q, q[1:]+q[:1]): C.setdefault((min(a, b), max(a, b)), []).append(f.index)
    E = {}; inter = {}
    for (a, b), fs in C.items():
        if len(fs) == 1:
            E.setdefault(a, []).append(b); E.setdefault(b, []).append(a); ce = V[list(m.polygons[fs[0]].vertices)].mean(0); inter[a] = ce; inter[b] = ce
    vus = set(); o.modifiers['e'].show_viewport = A
    for d in list(E):
        if d in vus: continue
        L = [d]; vus.add(d)
        while True:
            n = [x for x in E[L[-1]] if x not in vus]
            if not n: break
            L.append(n[0]); vus.add(n[0])
        if len(L) < 12: continue
        P = V[L]; I = np.array([inter[x] for x in L]); c = P.mean(0); ry = np.linalg.norm(P-c, axis=1).mean(); g = cotes(c, ry)
        if not g: continue
        la, ep, mat, rab = g; dl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.vstack([P, P[:1]]), axis=0), axis=1))]; M = 6*max(18, int(dl[-1]/.0075)); t = np.linspace(0, dl[-1], M, endpoint=False); X = np.stack([np.interp(t, dl, np.r_[P[:, j], P[0, j]]) for j in range(3)], 1); Y = np.stack([np.interp(t, dl, np.r_[I[:, j], I[0, j]]) for j in range(3)], 1)
        nh = 5 if ry > .1*s.taille/1.75 else 3
        def passe(Z): f_ = np.fft.rfft(Z, axis=0); f_[nh+1:] = 0; return np.fft.irfft(f_, len(Z), axis=0)
        X, Y = passe(X), passe(Y); k_ = s.taille/1.75; tr = X-Y
        if ry > .1*k_ and X[:, 2].mean() < s.point('spine03').z:   # bas du vêtement : ourlet droit, sans vagues
            f_ = np.fft.rfft(X[:, 2]); f_[2:] = 0; X[:, 2] = np.fft.irfft(f_, M); X[:, :2] = X[:, :2].mean(0)+(X[:, :2]-X[:, :2].mean(0))*1.05
        if ry < .08*k_ and min(np.linalg.norm(np.array(s.point('wrist.'+q))-c) for q in 'LR') < .11*k_:   # poignet : resserré autour du bras
            w_ = min((np.array(s.point('wrist.'+q)) for q in 'LR'), key=lambda q: np.linalg.norm(q-c)); ax_ = s.G[IO['lowerarm02.'+('L' if np.allclose(w_, s.point('wrist.L')) else 'R')]]; ce_ = X.mean(0); a_ = np.array(w_)-ce_; dr_ = tr.mean(0); dr_ /= np.linalg.norm(dr_); a_ -= dr_*(a_@dr_); X = X+a_*.8; e_ = X-X.mean(0); X = X.mean(0)+e_*np.clip(.032*k_/np.linalg.norm(e_, axis=1), .55, 1)[:, None]
        Y = X-tr; de = np.stack([np.interp(dl[:-1], t, X[:, j]) for j in range(3)], 1)-P   # le tissu voisin suit son bord
        from scipy.spatial import cKDTree
        n_ = len(o.data.vertices); W_ = np.empty(n_*3, np.float32); o.data.vertices.foreach_get('co', W_); W_ = W_.reshape(-1, 3); q_, i_ = cKDTree(P).query(W_); g_ = np.clip(1-q_/((.13 if ry > .1*k_ else .07)*k_), 0, 1); g_ = g_*g_*(3-2*g_); o.data.vertices.foreach_set('co', (W_+de[i_]*g_[:, None]).astype(np.float32).ravel()); o.data.update()
        D = X-Y; T = np.roll(X, -1, 0)-np.roll(X, 1, 0); T /= np.linalg.norm(T, axis=1, keepdims=True); D -= T*(D*T).sum(1, keepdims=True); D /= np.linalg.norm(D, axis=1, keepdims=True); D = .6*D+.4*D.mean(0); D = D*[.0, .0, 1]+(X.mean(0)-X)*[.9, .9, 0] if ry > .1*k_ and D.mean(0)[2] < 0 else D; D /= np.linalg.norm(D, axis=1, keepdims=True); N = np.cross(T, D); N *= np.sign(((X-c)*N).sum(1).mean()); co = .5+.5*np.cos(np.arange(M)/6*2*math.pi)
        S = [(-.10, .15), (-.05, .8), (.1, 1), (.5, 1.12), (.88, 1), (1., .55), (1.03, 0), (1., -.5), (.5, -.7), (-.05, -.6)]; vv = np.concatenate([X+D*(la*a)-N*(rab*a*a)+N*(ep*b*(.62+.38*co) if b > 0 else ep*b)[:, None] if b > 0 else X+D*(la*a)-N*(rab*a*a)+N*(ep*b) for a, b in S]); K = len(S)
        ff = [[j*M+i, j*M+(i+1) % M, ((j+1) % K)*M+(i+1) % M, ((j+1) % K)*M+i] for j in range(K) for i in range(M)]; s.objets.append(_objet('cote', vv, np.array(ff), mat, 1)[0])
HAUT = ('spine', 'clavicle', 'shoulder', 'upperarm', 'lowerarm', 'breast', 'root', 'pelvis', 'neck01'); JAMBE = ('upperleg', 'lowerleg', 'pelvis', 'root', 'spine05')
def pull(coul='#c98a2a', coul2=None, col=.0, bas=.0, ample=.015, mat=None, typ='maille', manche=1.):
    def f(s, sim=True):
        Ft = F['helper-tights']; V = s.Vn; c = V[Ft].mean(1); hw = s.jh[IO['wrist.L']]; hz = s.jh[IO['upperleg01.L']][2]; nz = s.jh[IO['neck01']]; k = s.taille/1.75
        br = _region(s, ('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'), Ft) > .5; dax = np.abs(c[:, 0])
        L = s.jh[IO['wrist.L']]-s.jh[IO['lowerarm01.L']]; cm = c*np.array([1, 1, 1]); cm[:, 0] = np.abs(cm[:, 0]); t = ((cm-s.jh[IO['lowerarm01.L']])@L)/(L@L)
        ok = (br & (t < (.97 if manche >= 1 else manche*2-1))) | (~br & (c[:, 2] > hz-.03*k+bas) & (c[:, 2] < nz[2]+.035*k+col-.9*np.clip(-(c[:, 1]-nz[1])-.02, 0, .08)*.35)); Fg = Ft[ok]
        def ec(P): d = np.clip((1.32*k-P[:, 2])/(.34*k), 0, 1); return .008+.010*d*(np.abs(P[:, 0]) < .2*k)+.004*d
        def fx(P): P = np.abs(P*[1, 0, 1])+P*[0, 1, 0]; tt = ((P-s.jh[IO['lowerarm01.L']])@L)/(L@L); w = np.clip((P[:, 2]-(nz[2]-.01*k))/.02, 0, 1)*(P[:, 0] < .12); return np.maximum(w, ((tt > .9) & (P[:, 0] > .3)).astype(float))
        m = mat or mat_tissu('pull', coul, coul2 or coul, typ); s.pull = _tissu(s, 'pull', Fg, ec, m, sim, .005 if typ in ('maille', 'cotes') else .003, fx, 1, 6 if typ in ('maille', 'cotes') else 3, ample)
        if typ in ('maille', 'cotes') or mat:
            mc = mat_tissu('cote', coul, coul2 or coul, 'toile', .9); cz = s.point('neck01').z
            _bord(s, s.pull, lambda c, ry: (.026*k, .0045*k, mc, .010*k) if c[2] > cz-.12*k and ry < .14*k and np.linalg.norm((c-s.pos)[:2]) < .14*k else ((.05*k, .0042*k, mc, .006*k) if ry < .08*k else (.055*k, .005*k, mc, .008*k)))
    def cache(s): P = s.Vn; w = _region(s, HAUT, np.arange(len(P))[:, None]); br = _region(s, ('upperarm', 'lowerarm'), np.arange(len(P))[:, None]); L = s.jh[IO['wrist.L']]-s.jh[IO['lowerarm01.L']]; Q = P.copy(); Q[:, 0] = np.abs(Q[:, 0]); t = ((Q-s.jh[IO['lowerarm01.L']])@L)/(L@L); return ((w > .6) & (P[:, 2] < s.jh[IO['neck01']][2]-.015) & (br < .5) & (P[:, 2] > .55*s.taille)) | ((br > .5) & (t < (.70 if manche >= 1 else manche*2-1.12)))
    return dict(f=f, cache=cache)
def _plis_jean(R, C):
    """Hauteur des plis (m) selon la place sur la jambe au repos."""
    z, x, y = R[:, 2], np.abs(R[:, 0]), R[:, 1]; sg = np.sign(R[:, 0]); a = np.arctan2(x-.11, -(y-.0)); o = .35*np.sin(a*1.+sg)+.12*np.sin(a*3+2*sg); vif = lambda q: np.sign(np.sin(q))*np.abs(np.sin(q))**.7
    bas = vif((z+o*.05)*2*math.pi/.052)*np.exp(-((z-.13)/.075)**2)*.0085; gen = vif((z+o*.09+.02*np.cos(a))*2*math.pi/.058)*np.exp(-((z-.47)/.075)**2)*(.35+.65*(np.cos(a) < .2))*.0065; ha = np.sin((z*1.1+x*.9)*2*math.pi/.06+sg)*np.exp(-((z-.80)/.07)**2)*np.clip(-y*12+.4, 0, 1)*.0050
    return bas+gen+ha+.0022*np.sin(C[:, 2]*41+C[:, 0]*23+3*np.sin(C[:, 0]*17))
def pantalon(coul='#26364f', coul2='#4a6184', typ='jean', ample=.035):
    def f(s, sim=True):
        Ft = F['helper-tights']; c = s.Vn[Ft].mean(1); k = s.taille/1.75; ok = (c[:, 2] < s.jh[IO['upperleg01.L']][2]+.10*k) & (c[:, 2] > .055*k) & (_region(s, ('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'), Ft) < .3) & ~((c[:, 2] < .12*k) & (c[:, 1] < s.jh[IO['foot.L']][1]-.05*k))
        ec = lambda P: .004+.018*np.clip((.86*k-P[:, 2])/(.6*k), 0, 1); fx = lambda P: np.clip((P[:, 2]-(s.jh[IO['upperleg01.L']][2]+.03*k))/.03, 0, 1)
        _tissu(s, 'pantalon', Ft[ok], ec, mat_tissu('pantalon', coul, coul2, typ, .8), sim, .003, fx, 2, 5, ample, 26, _plis_jean)
    def cache(s): z = s.Vn[:, 2]; a = _region(s, ('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'), np.arange(len(z))[:, None]); return (z < .58*s.taille) & (z > .06*s.taille) & (a < .3)
    return dict(f=f, cache=cache)
def jupe(coul='#5a1424', coul2='#7a2032', bas=.28):
    def f(s, sim=True):
        Fj = F['helper-skirt']; c = s.Vn[Fj].mean(1); ok = c[:, 2] > bas*s.taille; ec = lambda P: np.full(len(P), .010); hz = s.jh[IO['upperleg01.L']][2]
        _tissu(s, 'jupe', Fj[ok], ec, mat_tissu('jupe', coul, coul2, 'toile'), sim, .003, lambda P: np.clip((P[:, 2]-hz-.02)/.03, 0, 1), 1, 2, .03, 26)
    def cache(s): z = s.Vn[:, 2]; a = _region(s, ('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'), np.arange(len(z))[:, None]); return (z < .58*s.taille) & (z > (bas+.05)*s.taille) & (a < .3)
    return dict(f=f, cache=cache)
def chaussures(coul='#d9d2c4', semelle='#efe9dc', haut=.095):
    """Baskets montées par tranches autour du vrai pied."""
    def f(s, sim=True):
        from scipy.spatial import ConvexHull
        k = s.taille/1.75; b = np.arange(13380); K = 72; an = np.linspace(-math.pi, math.pi, K, endpoint=False); mc = mat_simple('cuir', coul, .5, .12, .22, 90); ms = mat_simple('semelle', semelle, .6, 0, .1); ml = mat_simple('lacet', '#f4efe6', .8, 0, .3, 300)
        for sg in (1, -1):
            i = b[(s.Vn[:13380, 0]*sg > 0) & (s.Vn[:13380, 2] < (haut+.03)*k)]; P = s.Vp[i]; z0 = P[:, 2].min(); Rg = []; zs = np.array([0, .01, .022, .034, .046, .058, .07, .082, haut])*k; ce0 = None
            av = np.array(s.point('toe2-1.'+('L' if sg > 0 else 'R')))-np.array(s.point('foot.'+('L' if sg > 0 else 'R'))); av[2] = 0; av /= np.linalg.norm(av)
            for z in zs:
                q = P[(P[:, 2]-z0 > z-.004*k) & (P[:, 2]-z0 < z+.03*k)][:, :2]; h = q[ConvexHull(q).vertices]; c = (h.max(0)+h.min(0))/2; ce0 = c if ce0 is None else ce0*.0+c; H = np.vstack([h, h[:1]]); R = np.zeros(K)
                for a in range(K):
                    d = np.array([math.cos(an[a]), math.sin(an[a])]); e = H[1:]-H[:-1]; w = H[:-1]-c; den = d[0]*e[:, 1]-d[1]*e[:, 0]; den[np.abs(den) < 1e-9] = 1e-9; t = (w[:, 0]*e[:, 1]-w[:, 1]*e[:, 0])/den; u = (w[:, 0]*d[1]-w[:, 1]*d[0])/den; ok = (t > 0) & (u >= -1e-6) & (u <= 1+1e-6); R[a] = t[ok].min() if ok.any() else R[a-1]
                for _ in range(5): R = .5*R+.25*(np.roll(R, 1)+np.roll(R, -1))
                Rg.append(np.concatenate([c[None]+np.stack([np.cos(an), np.sin(an)], 1)*(R+.0085*k)[:, None], np.full((K, 1), z0+z+.012)], 1))
            Rg = np.array(Rg)
            for _ in range(2): Rg[1:-1] = .5*Rg[1:-1]+.25*(Rg[:-2]+Rg[2:])
            hb = Rg[-1].copy(); c = hb.mean(0); re = [hb*[1, 1, 1]+[0, 0, .004], c+(hb-c)*[.93, .93, 1]+[0, 0, .003], c+(hb-c)*[.9, .9, 1]-[0, 0, .02]]; V = np.concatenate([Rg.reshape(-1, 3), np.concatenate(re)]); n = len(V)//K
            fc = [[j*K+a, j*K+(a+1) % K, (j+1)*K+(a+1) % K, (j+1)*K+a] for j in range(n-1) for a in range(K)]; s.objets.append(_objet('chaussure', V, np.array(fc), mc, 1)[0])
            b0 = Rg[1][:, :2]; c2 = b0.mean(0); W = np.concatenate([np.concatenate([c2+(b0-c2)*e, np.full((K, 1), z0+z)], 1) for z, e in ((-.0, .97), (.0, 1.035), (.004, 1.06), (.026, 1.065), (.031, 1.03), (.031, .9))]); fc = [[j*K+a, j*K+(a+1) % K, (j+1)*K+(a+1) % K, (j+1)*K+a] for j in range(5) for a in range(K)]; s.objets.append(_objet('semelle', W, np.array(fc), ms, 1)[0])
            la = np.cross([0, 0, 1], av); bv = BVHTree.FromPolygons(V.tolist(), fc[:0] or [[j*K+a, j*K+(a+1) % K, (j+1)*K+(a+1) % K, (j+1)*K+a] for j in range(len(Rg)-1) for a in range(K)]); ck = np.array(s.point('foot.'+('L' if sg > 0 else 'R')))
            for j in range(4):
                pts = []
                for u in np.linspace(-1, 1, 9):
                    o_ = ck+av*(.055+.018*j)*k+la*u*.02*k+np.array([0, 0, .1]); q = bv.ray_cast(Vector(o_), Vector((0, 0, -1)))
                    if q[0] is not None: pts.append(np.array(q[0])+[0, 0, .0025])
                if len(pts) > 3: cu = bpy.data.curves.new('l', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0024; sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1); [setattr(sp.points[i_], 'co', (*p_, 1)) for i_, p_ in enumerate(pts)]; ob = bpy.data.objects.new('l', cu); bpy.context.collection.objects.link(ob); cu.materials.append(ml); s.objets.append(ob)
    def cache(s): return s.Vn[:, 2] < .075*s.taille/1.75
    return dict(f=f, cache=cache)

# ---------------------------------------------------------------- cols et capuche : posés autour du vrai cou
def _cou(s, dz=0.):
    """Contour du cou (72 points, 0 = devant) mesuré sur la peau à la hauteur donnée."""
    k = s.taille/1.75; b = s.G[IO['neck01']]; o = s.T[IO['neck01']]; Q = (s.peau()-o)@b; z = dz*k; i = np.where((np.abs(Q[:, 2]-z) < .012*k) & (np.abs(Q[:, 0]) < .085*k) & (np.abs(Q[:, 1]) < .1*k) & (np.arange(len(Q)) < 13380))[0]; P = Q[i]; c = np.array([0, (P[:, 1].min()+P[:, 1].max())/2]); a = np.arctan2(P[:, 0], -(P[:, 1]-c[1])); r = np.hypot(P[:, 0], P[:, 1]-c[1]); an = np.linspace(-math.pi, math.pi, 72, endpoint=False); R = np.array([r[np.abs((a-x+math.pi) % (2*math.pi)-math.pi) < .22].max(initial=.05*k) for x in an])
    for _ in range(4): R = .5*R+.25*(np.roll(R, 1)+np.roll(R, -1))
    return k, an, R, c[1], lambda X: s.monde(np.asarray(X)@b.T+o)
def col_chemise(coul='#dfe6ee', haut=.036):
    """Col de chemise : pied de col, rabat, deux pointes, bouton. Dépasse du pull."""
    def f(s, sim=True):
        k, an, R, cy, W = _cou(s, .010); n = 72; u = np.linspace(-1, 1, n); A = np.linspace(.025, 2*math.pi-.025, n); rr = np.interp((A+math.pi) % (2*math.pi)-math.pi, an, R, period=2*math.pi); av = np.cos(A)*.5+.5; di = np.minimum(A, 2*math.pi-A)-.025; pt = np.exp(-(di/.50)**2); so = .0012*np.sin(A*9)
        L = []; h = haut*k
        for e, z in ((.003, -.75), (.0035, .0), (.004, .55), (.0055, .90), (.0085, 1.0), (.0125, .90), (.0165, .55), (.0205, .15), (.0235, -.18)):
            q = max(0, (e-.0085)/.015); ou = pt*q; L.append(np.stack([np.sin(A)*(rr+(e+so*q+.010*ou)*k)+np.sign(math.pi-A)*ou*.013*k, cy-np.cos(A)*(rr+(e+so*q+.012*ou)*k), .006*k+h*(z-ou*.72)-.030*k*av**2-.012*k*np.exp(-(di/.35)**2)+.010*k*(1-av)], 1))
        V = W(np.array(L).reshape(-1, 3)); fa = [[j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i] for j in range(len(L)-1) for i in range(n-1)]; o, _ = _objet('col', V, np.array(fa), mat_tissu('chemise', coul, None, 'toile', .75)); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .0016*k; q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 2; s.objets.append(o)
    return dict(f=f)
def capuche(coul='#d99a22', coul2=None):
    """Capuche rabattue dans le dos, avec cordons."""
    def f(s, sim=True):
        k, an, R, cy, W = _cou(s, -.004); n, m = 72, 22; A = an; dos = ((1-np.cos(A))/2)**1.5; rr = np.convolve(np.r_[R[-6:], R, R[:6]], np.ones(13)/13, 'valid'); V = []; th = np.linspace(0, 2*math.pi, m, endpoint=False)
        for q in th:   # q = 0 : bord extérieur ; pi : contre la nuque. Tissu qui pend, bord d'ouverture net, plis en éventail et couture au milieu
            gr, ht = (.012+.026*dos)*k, (.017+.036*dos)*k; ex = (1+np.cos(q))/2; b_ = np.clip(-np.sin(q), 0, 1); x = rr+.010*k+2*gr*ex*(1+.25*b_*dos); z = ht*np.sin(q)*(1+.55*b_*dos)-(.060*dos*ex+.012*dos)*k-.022*k*(1-dos)*(np.cos(A)*.5+.5)-.026*k*np.exp(-((A-math.pi)/.75)**2+0)*0
            cr = np.exp(-((np.abs(A)-math.pi)/.055)**2); pl = np.sin(A*9+2.2*np.sin(q+A))*.0062+np.sin(A*17-3*q)*.0024+np.sin(q*4+A*5)*.0035; w = k*(pl*dos*(.35+ex)-.0075*cr*ex); V.append(np.stack([np.sin(A)*(x+w)*(1+.16*dos), cy-np.cos(A)*(x+w), z+w*.8-.022*k*np.exp(-((np.abs(A)-math.pi)/.45)**2)*b_], 1))
        V = np.array(V); fa = [[j*n+i, j*n+(i+1) % n, ((j+1) % m)*n+(i+1) % n, ((j+1) % m)*n+i] for j in range(m) for i in range(n)]; o, _ = _objet('capuche', W(V.reshape(-1, 3)), np.array(fa), mat_tissu('capuche', coul, coul2, 'toile', .92), 2); s.objets.append(o); mc = mat_simple('cordon', '#f1ead9', .8, 0, .3, 200)
        for g in (-1, 1):
            i = np.abs(A-g*.42).argmin(); p = V[1, i]; P = [p+np.array([g*.003*k*q, -.006*k-.012*k*math.sin(q*1.5), -.13*k*q]) for q in np.linspace(0, 1, 12)]; c = bpy.data.curves.new('l', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .0026*k; sp = c.splines.new('POLY'); sp.points.add(11); [setattr(sp.points[j], 'co', (*x, 1)) for j, x in enumerate(W(P))]; ob = bpy.data.objects.new('l', c); bpy.context.collection.objects.link(ob); c.materials.append(mc); s.objets.append(ob)
    return dict(f=f)
def bijoux(coul='#d8a441', oreilles=True, chaine=True):
    def f(s, sim=True):
        m = mat_simple('or', coul, .22, 0, 0, 60, 1.); k, an, R, cy, W = _cou(s, -.012); 
        if chaine: c = bpy.data.curves.new('ch', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .0011*k; sp = c.splines.new('POLY'); sel = np.cos(an) > .1; an, R = an[sel], R[sel]; sp.points.add(len(an)-1); [setattr(sp.points[i], 'co', (*p, 1)) for i, p in enumerate(W(np.stack([np.sin(an)*(R+.005*k), cy-np.cos(an)*(R+.006*k), -.004*k-.016*k*(np.cos(an)*.5+.5)], 1)))]; o = bpy.data.objects.new('ch', c); bpy.context.collection.objects.link(o); c.materials.append(m); s.objets.append(o)
    return dict(f=f)
