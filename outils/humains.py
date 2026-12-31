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

def mat_peau(coul, levres, chaud='#a8472c', barbe=None, ombre_barbe=0., rides=0., carte=None):
    """Peau : teinte irrégulière, pores, ridules, lèvres striées, rides dessinées (carte), diffusion sous la surface. Tout est attaché au corps au repos."""
    N = Noeuds('peau'); a = N.n.new('ShaderNodeAttribute'); a.attribute_name = 'repos'; v = a.outputs['Vector']; n1 = N.bruit(11, 5, .6, v); n2 = N.bruit(70, 4, .6, v); n3 = N.bruit(420, 3, .6, v); lv = N.attr('levres')
    fonce = '#%02x%02x%02x' % tuple(int(int(coul[i:i+2], 16)*f) for i, f in ((1, .60), (3, .55), (5, .55)))
    c = N.mel(N.plage(n1, .35, .7, 0, .22), coul, chaud); c = N.mel(N.plage(n2, .5, .75, 0, .30), c, fonce); c = N.mel(N.op('MULTIPLY', N.attr('rouge'), .20), c, chaud); c = N.mel(N.plage(n3, .55, .75, 0, .22), c, fonce)
    if barbe: c = N.mel(N.op('MULTIPLY', N.op('MULTIPLY', N.attr('barbe'), ombre_barbe), N.plage(N.bruit(900, 2, .5, v), .35, .6, .45, 1)), c, barbe)
    h = None
    if carte:
        a = N.n.new('ShaderNodeAttribute'); a.attribute_name = 'carte'; im = N.n.new('ShaderNodeTexImage'); im.image = carte; im.interpolation = 'Cubic'; im.extension = 'EXTEND'; N.l.new(a.outputs['Vector'], im.inputs[0]); sp = N.n.new('ShaderNodeSeparateColor'); N.l.new(im.outputs[0], sp.inputs[0]); h = sp.outputs[0]
        c = N.mel(N.plage(sp.outputs[1], 0, 1, 0, .8), c, fonce)
    strie = N.bruit(1, 3, .6, v, (620, 620, 90)); c = N.mel(N.op('MULTIPLY', lv, .75), c, levres); c = N.mel(N.op('MULTIPLY', lv, N.plage(strie, .5, .8, 0, .35)), c, fonce); N.met('Base Color', c)
    N.met('Roughness', N.op('SUBTRACT', N.plage(n3, .3, .7, .46, .64), N.op('MULTIPLY', lv, .13))); N.met('Subsurface Weight', .16); N.b.inputs['Subsurface Radius'].default_value = (.011, .0042, .0022); N.met('Subsurface Scale', 1.); N.met('Coat Weight', .06); N.met('Coat Roughness', .36); N.met('Specular IOR Level', .42)
    r = N.relief(N.voro(1500, v), .20, .0005); r = N.relief(N.bruit(460, 3, .55, v), .17+.25*rides, .0007, r); r = N.relief(N.op('MULTIPLY', strie, lv), .5, .0011, r)
    if rides: r = N.relief(N.bruit(1, 4, .62, v, (60, 60, 210)), .22*rides, .003, r)
    if h: r = N.relief(h, 1., .0042, r)
    N.met('Normal', r); return N.m
def mat_oeil(iris='#3a1f10', iris2='#7a4a22'):
    """Œil : blanc veiné, iris strié, pupille, vernis. L'œil regarde vers -Y local, rayon 1."""
    N = Noeuds('oeil'); sp = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(N.co.outputs['Object'], sp.inputs[0])
    d = N.op('SQRT', N.op('ADD', N.op('POWER', sp.outputs[0], 2.), N.op('POWER', sp.outputs[2], 2.))); av = N.op('LESS_THAN', sp.outputs[1], 0.)
    an = N.op('ARCTAN2', sp.outputs[2], sp.outputs[0]); w = N.n.new('ShaderNodeCombineXYZ'); N.l.new(N.op('MULTIPLY', an, 9.), w.inputs[0]); N.l.new(N.op('MULTIPLY', d, 2.), w.inputs[1])
    st = N.bruit(2.2, 4, .6, w.outputs[0]); ir = N.mel(N.plage(st, .35, .68), iris, iris2); ir = N.mel(N.plage(d, .20, .34, .55, 0), ir, iris2)
    ir = N.mel(N.plage(d, .40, .485), ir, '#0d0705'); ir = N.mel(N.plage(d, .205, .19), ir, '#020101')
    bl = N.mel(N.plage(d, .5, .95, 0, .8), '#c9beb2', '#a5705c'); f = N.op('MULTIPLY', N.plage(d, .505, .48), av); N.met('Base Color', N.mel(f, bl, ir))
    N.met('Roughness', .3); N.met('Coat Weight', 1.); N.met('Coat Roughness', .02); N.met('Subsurface Weight', .1); N.b.inputs['Subsurface Radius'].default_value = (.3, .1, .1); return N.m
def mat_tissu(nom, coul, coul2=None, typ='maille', rug=.85):
    N = Noeuds(nom); uv = N.co.outputs['UV']; ob = N.co.outputs['Object']; g = N.bruit(14, 5); c2 = coul2 or coul
    c = N.mel(N.plage(g, .3, .75), coul, c2)
    if typ == 'maille':   # tricot : colonnes de V, calculées dans l'espace du corps au repos
        sp = N.n.new('ShaderNodeSeparateXYZ'); a = N.n.new('ShaderNodeAttribute'); a.attribute_name = 'patron'; a2 = N.n.new('ShaderNodeAttribute'); a2.attribute_name = 'patronb'; mv_ = N.n.new('ShaderNodeMix'); mv_.data_type = 'VECTOR'; N.l.new(N.op('GREATER_THAN', N.attr('bras'), .5), mv_.inputs[0]); N.l.new(a.outputs['Vector'], mv_.inputs[4]); N.l.new(a2.outputs['Vector'], mv_.inputs[5]); N.l.new(mv_.outputs[1], sp.inputs[0]); u, v = N.op('MULTIPLY', sp.outputs[0], N.op('ADD', .5, N.op('MULTIPLY', N.op('GREATER_THAN', sp.outputs[2], .052), .5))), sp.outputs[1]   # diminutions près du col, comme un vrai tricot
        pu = N.op('PINGPONG', u, .5); vv = N.op('ADD', v, N.op('MULTIPLY', pu, 1.1)); mv = N.op('SINE', N.op('MULTIPLY', vv, 6.2832)); col = N.op('SINE', N.op('MULTIPLY', pu, 6.2832))
        h = N.op('ADD', N.op('MULTIPLY', mv, .35), N.op('MULTIPLY', col, .8)); c = N.mel(N.plage(h, -.9, .5, .55, 0), c, '#120a06'); r = N.relief(h, .75, .0022); r = N.relief(N.bruit(420, 3), .35, .001, r)
        N.met('Sheen Weight', .35); N.met('Sheen Roughness', .4)
    elif typ in ('jean', 'chino'):
        a = N.n.new('ShaderNodeAttribute'); a.attribute_name = 'repos'; v = a.outputs['Vector']; w = N.n.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 210; w.bands_direction = 'DIAGONAL'; w.inputs['Distortion'].default_value = 1.2; N.l.new(v, w.inputs[0]); fil = N.bruit(1, 3, .6, v, (900, 900, 60))
        c = N.mel(N.plage(N.bruit(7, 5, .65, v), .3, .72), coul, c2); cl = '#8fa3bd' if typ == 'jean' else c2
        if typ == 'jean': c = N.mel(N.op('MULTIPLY', N.attr('delave'), N.plage(N.bruit(24, 5, .7, v), .25, .7, .35, 1)), c, '#7f98b8'); c = N.mel(N.plage(fil, .45, .75, 0, .4), c, '#93a8c4')
        c = N.mel(N.plage(w.outputs[1], .2, .9, 0, .22), c, cl); g_ = N.n.new('ShaderNodeNewGeometry'); c = N.mel(N.plage(g_.outputs['Pointiness'], .5, .58, 0, .45), c, cl); c = N.mel(N.plage(g_.outputs['Pointiness'], .5, .43, 0, .5), c, '#0e1522')
        k = N.op('ABSOLUTE', N.attr('couture')); cr = N.plage(k, .0004, .0022, 1, 0); bd = N.op('MULTIPLY', N.plage(k, .0115, .0095, 0, 1), N.plage(k, .0, .001, .0, 1)); r = N.relief(w.outputs[1], .3, .0006); r = N.relief(N.op('SUBTRACT', bd, cr), .8, .0016, r); sp = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(v, sp.inputs[0])
        c = N.mel(N.op('MULTIPLY', cr, .75), c, '#0b111b'); pts = N.op('MULTIPLY', N.plage(N.op('ABSOLUTE', N.op('SUBTRACT', k, .0075)), .0006, .0012, 1, 0), N.op('GREATER_THAN', N.op('SINE', N.op('MULTIPLY', sp.outputs[2], 1500.)), -.35)); c = N.mel(N.op('MULTIPLY', pts, .8), c, '#c98b3c' if typ == 'jean' else c2)
        r = N.relief(N.bruit(60, 4, .55, v), .25, .002, r)
    else:
        a = N.n.new('ShaderNodeAttribute'); a.attribute_name = 'repos'; v = a.outputs['Vector']; c = N.mel(N.plage(N.bruit(9, 5, .6, v), .35, .7), coul, c2); r = N.relief(N.bruit(1, 3, .6, v, (1100, 1100, 240)), .4, .0006); r = N.relief(N.bruit(1, 3, .6, v, (240, 240, 1100)), .35, .0006, r); r = N.relief(N.bruit(26, 4, .55, v), .2, .003, r); N.met('Sheen Weight', .25)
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
MAIN = {'repos': (.25, .35, .25), 'poing': (1.25, 1.55, 1.), 'tient': (.75, 1.0, .6), 'ouverte': (.05, .08, .05), 'crispee': (.55, .8, .5), 'pince': ((.5, .5, .3), (.62, .85, .45), (.78, .95, .5), (.9, 1., .55)), 'souple': ((.12, .22, .12), (.24, .34, .2), (.32, .42, .25), (.36, .45, .28))}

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
        s.V0 = V; s.expr = {}; s.R = {}; s.mains = {'L': 'repos', 'R': 'repos'}; s.regard_ = (0, 0); s.objets = []; s._ik = {}; s._jb = {}; s.decal = np.zeros(3)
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
    def regard(s, x=0, z=0): s.regard_ = (x, z); return s
    def bras(s, cote, cible, doigts=(0, 0, -1), paume=None, main='repos', coude=(0, .6, -.5)):
        """Pose un bras par cinématique inverse. cible : poignet, dans le repère du personnage. cote 'D' ou 'G' (les siens)."""
        c = 'R' if cote == 'D' else 'L'; s._ik[c] = (np.array(cible, float), np.array(doigts, float), np.array(paume if paume is not None else ((1, 0, 0) if c == 'R' else (-1, 0, 0)), float), np.array(coude, float)); s.mains[c] = main; return s
    def appui(s, cote='D', k=1., avance=.09, ecart=.12, ouvre=.38):
        """Le poids sur une jambe ('D' ou 'G') : bassin basculé, épaules qui compensent, l'autre genou plié. k de 0 à 1."""
        g = -1 if cote == 'D' else 1; a, b = ('R', 'L') if cote == 'D' else ('L', 'R'); h = s.taille/1.75; s.decal = np.array([g*.042*k, .008*k, -.020*k])*h
        s.R['root'] = euler(y=-g*.085*k); s.R['spine04'] = euler(y=g*.07*k); s.R['spine03'] = euler(y=g*.05*k, x=.02); s.R['neck02'] = euler(y=-g*.03*k); zc = s.jh[IO['foot.L']][2]
        s._jb = {a: (np.array([g*.052*h, .015, zc]), (g*.12, -1, 0), g*.16, 0.), b: (np.array([-g*ecart*h, -avance*h, zc]), (-g*.42, -1, 0), -g*ouvre, 0.)}; return s
    def jambe(s, cote, cheville, genou=(0, -1, 0), pied=.12, pointe=0.):
        """Pose une jambe : cheville dans le repère du personnage, direction du genou, ouverture du pied, pointe levée."""
        c = 'R' if cote == 'D' else 'L'; s._jb[c] = (np.array(cheville, float), genou, (-pied if c == 'R' else pied), pointe); return s
    def _pincer(s, c, ecart=.0125):
        """Trouve les angles du pouce et de l'index pour que leurs pulpes se rejoignent vraiment."""
        if ('pi', c) in s.__dict__.setdefault('_mem', {}): return s._mem['pi', c]
        from scipy.optimize import least_squares
        iw = IO['wrist.'+c]; f0 = s.jh[IO['finger3-1.'+c]]-s.jh[iw]; f0 /= np.linalg.norm(f0); t0 = s.jh[IO['finger2-1.'+c]]-s.jh[IO['finger5-1.'+c]]; t0 /= np.linalg.norm(t0); pn = np.cross(f0, t0)*(1 if c == 'L' else -1); pn /= np.linalg.norm(pn); k = s.taille/1.75
        def ch(d, A):
            G = np.eye(3); T = s.jh[IO[f'finger{d}-1.{c}']].copy(); R = []
            for j in (1, 2, 3):
                i = IO[f'finger{d}-{j}.{c}']; R.append(A[j-1]); G = G@A[j-1]; n = s.jh[IO[f'finger{d}-{j+1}.{c}']] if j < 3 else s.jt[i]; T = T+G@(n-s.jh[i])
            return T, G
        def rots(x):
            I = []; P = []
            for j in (1, 2, 3):
                i = IO[f'finger2-{j}.{c}']; dr = s.jt[i]-s.jh[i]; dr /= np.linalg.norm(dr); I.append(axe(np.cross(dr, pn), x[j-1]))
                i = IO[f'finger1-{j}.{c}']; dr = s.jt[i]-s.jh[i]; dr /= np.linalg.norm(dr); a = axe(np.cross(dr, pn*.35-t0*.94), x[2+j]); P.append(a if j > 1 else axe(f0*(1 if c == 'L' else -1), x[6])@axe(np.cross(dr, pn), x[7])@a)
            return I, P
        x0 = np.array([.75, .72, .30, .15, .25, .28, 0., .35])
        def co(x):
            I, P = rots(x); a, Ga = ch(2, I); b, Gb = ch(1, P); d = b-a; return np.r_[(np.linalg.norm(d)-ecart*k)*400, (d@(Ga@pn)/np.linalg.norm(d)-1)*.8, (x-x0)*[.5, .5, .8, .5, .5, .5, .6, .5]]
        x = least_squares(co, x0, bounds=([.1, .1, 0, -.3, -.2, -.3, -1.3, -.6], [1.4, 1.4, .7, .9, 1., .9, 1.3, 1.3])).x; s._mem['pi', c] = rots(x); return s._mem['pi', c]
    def entre_doigts(s, c='R'):
        """Point serré entre le pouce et l'index (monde)."""
        return (s.point(f'finger1-3.{c}', True)+s.point(f'finger2-3.{c}', True))/2
    def _squelette(s):
        n = len(OS); G = np.zeros((n, 3, 3)); T = np.zeros((n, 3)); s.G, s.T = G, T; ov = {'upperleg01.L': euler(y=.085, x=-.07), 'upperleg01.R': euler(y=-.085, x=.02), 'lowerleg01.L': euler(x=.13), 'foot.L': euler(y=-.085, z=-.12), 'foot.R': euler(y=.085, z=.12), **s.R}
        def fk(i):
            p = PAR[i]; Rp = G[p] if p >= 0 else np.eye(3); hp = (Rp@(s.jh[i]-s.jh[p])+T[p]) if p >= 0 else s.jh[i]+s.decal
            G[i] = ov_g[i] if i in ov_g else Rp@ov.get(OS[i], np.eye(3)); T[i] = hp
        ov_g = {}
        for i in range(n): fk(i)
        for c, (A, gn, pz, px) in s._jb.items():   # jambes : hanche -> cheville imposée, genou vers l'avant
            iu, il, ip = (IO[f'{q}.{c}'] for q in ('upperleg01', 'lowerleg01', 'foot')); S, E, P = s.jh[iu], s.jh[il], s.jh[ip]; Sp = T[iu]; a, b = np.linalg.norm(E-S), np.linalg.norm(P-E); d = A-Sp; L = min(np.linalg.norm(d), (a+b)*.9985); u = d/np.linalg.norm(d); x = (a*a-b*b+L*L)/(2*L); h = math.sqrt(max(0, a*a-x*x))
            gn = np.array(gn, float); v = gn-u*(gn@u); v /= np.linalg.norm(v); Ep = Sp+u*x+v*h; Wp = Sp+u*L
            def re(p, q, k_): X = (q-p)/np.linalg.norm(q-p); Z = np.cross(X, k_); Z /= np.linalg.norm(Z); return np.stack([X, np.cross(Z, X), Z], 1)
            av = np.array([0, -1., 0]); ov_g[iu] = re(Sp, Ep, v)@re(S, E, av).T; ov_g[il] = re(Ep, Wp, v)@re(E, P, av).T; ov_g[ip] = euler(x=px, z=pz)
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
            pc = s._pincer(c) if s.mains[c] == 'pince' else None
            for d in range(2, 6):
                kd = k[d-2] if isinstance(k[0], (tuple, list)) else k
                for j in (1, 2, 3):
                    i = IO[f'finger{d}-{j}.{c}']; dr = s.jt[i]-s.jh[i]; dr /= np.linalg.norm(dr); ov[OS[i]] = axe(np.cross(dr, pn), kd[j-1]*(1+.06*(d-3)))
            kp = s.mains.get('pouce'+c, .35 if s.mains[c] in ('tient', 'poing') else .12)
            for j in (1, 2, 3):
                i = IO[f'finger1-{j}.{c}']; dr = s.jt[i]-s.jh[i]; dr /= np.linalg.norm(dr); ov[OS[i]] = axe(np.cross(dr, pn*.6-t0/np.linalg.norm(t0)), kp*(1 if j > 1 else .8))
                if pc: ov[OS[i]] = pc[1][j-1]; ov[f'finger2-{j}.{c}'] = pc[0][j-1]
        for i in range(n): fk(i)
    def peau(s, V=None, ids=None):
        V = s.Vr if V is None else V; ids = np.arange(len(V)) if ids is None else ids; R = np.zeros_like(V, dtype=float)
        for j in range(WI.shape[1]):
            b = WI[ids, j]; R += WW[ids, j][:, None]*(np.einsum('nij,nj->ni', s.G[b], V-s.jh[b])+s.T[b])
        return R
    @property
    def Rm(s): return s.orient if getattr(s, 'orient', None) is not None else euler(z=s.rot)
    def monde(s, P): return np.asarray(P, float)@s.Rm.T+s.pos
    def loc(s, P): return tuple((np.asarray(P, float)-s.pos)@s.Rm)
    def vers(s, d): return tuple(np.asarray(d, float)@s.Rm)
    def asseoir(s, siege=.46, avance=.44, ecart=.13, ouvre=.14):
        """Assis : bassin à la hauteur du siège, cuisses à plat, pieds au sol."""
        h = s.jh[IO['upperleg01.L']][2]; s.decal = np.array([0, 0, siege+.085*s.taille/1.75-h]); zc = s.jh[IO['foot.L']][2]
        s._jb = {a: (np.array([g*ecart, -avance, zc]), (g*.22, -1, .35), g*ouvre, 0.) for a, g in (('R', -1), ('L', 1))}; return s
    def point(s, os_, bout=False):
        i = IO[os_]; return Vector(s.monde((s.G[i]@(s.jt[i]-s.jh[i])+s.T[i]) if bout else s.T[i]))
    # --- fabrication
    def construire(s, tenue=None, peau=('#7a4a30', '#6a2c28'), chaud='#a8472c', iris=('#2c160b', '#6b3d1c'), cheveux=None, barbe=None, sub=2, sim=True, graine=1):
        s._squelette(); s.args_graine = graine; s.rng = np.random.default_rng(graine); s.Vp = s.monde(s.peau()); s.tenue = tenue or {}; Vn = s.Vn; Fb = F['body']
        lev = np.clip(sum(masque(f'mouth/mouth-{q}lip-volume-incr') for q in ('upper', 'lower'))*1.5, 0, 1); rouge = np.clip(sum(masque(f'cheek/{c}-cheek-volume-incr') for c in 'lr'), 0, 1)+masque('nose/nose-volume-incr')*.6
        s._tete(); h, b, l = s.hb; bz = np.clip(np.clip((.0-h)/.22, 0, 1)*np.clip((b+.05)/.2, 0, 1)*np.clip((h+1.25)/.2, 0, 1), 0, 1)*(1-lev)*np.clip((np.abs(l)-.16)/.12+np.clip((-.42-h)/.1, 0, 1)+(np.abs(h+.30) < .07), 0, 1)
        m = mat_peau(peau[0], peau[1], chaud, (barbe or {}).get('coul', cheveux['coul'] if cheveux else '#1a1210'), (barbe or {}).get('ombre', 0), max(0, (s.age-35)/40), s._carte(graine)); s.barbe_m = bz
        garde = np.ones(len(Fb), bool); cache = np.zeros(len(Vn), bool)
        for k, t in s.tenue.items():
            if 'cache' in t: cache |= t['cache'](s)
        garde = ~cache[Fb].all(1); o, u = _objet('peau', s.Vp, Fb[garde], m, sub, dict(levres=lev, rouge=rouge, barbe=bz)); s.objets.append(o); s.corps = o
        o.data.attributes.new('repos', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', (s.Vn[u]).astype(np.float32).ravel()); o.data.attributes.new('carte', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', s._uvcarte(s.Vn[u]).astype(np.float32).ravel())
        # yeux
        me = mat_oeil(*iris); s.yeux = []
        for c, g in (('L', 'helper-l-eye'), ('R', 'helper-r-eye')):
            ids = np.unique(F[g]); P = s.peau(s.Vn, None)[ids]; ce = (P.min(0)+P.max(0))/2; r = (P.max(0)-P.min(0))[[0, 2]].mean()/2; ih = IO['head']; ctr = s.monde(ce)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=1, location=ctr); e = bpy.context.object; e.data.shade_smooth(); e.data.materials.append(me)
            R = s.Rm@s.G[ih]@euler(x=s.regard_[1]*-1, z=s.regard_[0]); e.rotation_euler = Matrix(R.tolist()).to_euler(); e.scale = (r*1.0,)*3; s.yeux.append(e); s.objets.append(e)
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
    def _tete(s):
        """Coordonnées de tête : h hauteur (0 = yeux, 1 = sommet), b avant(+)/arrière, l côté."""
        V = s.Vn; oe = (s.jh[IO['eye.L']]+s.jh[IO['eye.R']])/2; T = V[:13380][:, 2].max(); s.dh = T-oe[2]; av = V[:13380][np.abs(V[:13380][:, 2]-oe[2]) < .02][:, 1].min(); ar = V[:13380][np.abs(V[:13380][:, 2]-oe[2]) < .02][:, 1].max(); s.cy = (av+ar)/2; s.dp = (ar-av)/2
        s.hb = ((V[:, 2]-oe[2])/s.dh, -(V[:, 1]-s.cy)/s.dp, V[:, 0]/s.dp); s.oe = oe; ih = [IO[x] for x in OS if x in IO]; s.wt = s.hb[0] > -1.6
    def _uvcarte(s, V):
        """Projection cylindrique de la tête : x = angle, y = hauteur."""
        return np.stack([np.arctan2(V[:, 0], -(V[:, 1]-s.cy))/(1.45*math.pi)+.5, (V[:, 2]-s.oe[2]+.21)/.37, 0*V[:, 0]], 1)
    def _carte(s, graine=1, L=2300, H=1270):
        """Dessine les rides et les reliefs fins du visage. Rouge : hauteur ; vert : ombre de peau."""
        cle = f"carte{s.age}-{graine}-{s.sexe}-{hash(s.V0.tobytes()) & 0xffffff}"; im = bpy.data.images.get(cle)
        if im: return im
        from scipy.ndimage import gaussian_filter; g = np.random.default_rng(graine+40); A = np.zeros((H, L), np.float32); O = np.zeros((H, L), np.float32); V = s.Vn[:13380]; dx = 1.45*math.pi*s.dp*.93/L; dz = .37/H
        def pt(p): u = s._uvcarte(np.asarray(p)[None])[0]; return np.array([u[0]*L, u[1]*H])
        def ligne(P, larg, prof, omb=.5, tremble=.0006, ferme=1):
            P = np.array([pt(p) if len(p) == 3 else p for p in P], float); q = np.linspace(0, len(P)-1, 90); from scipy.interpolate import PchipInterpolator as I; X = np.stack([I(range(len(P)), P[:, j])(q) for j in (0, 1)], 1); b = gaussian_filter(g.normal(size=(90, 2)), (7, 0)); X += b/np.abs(b).max()*tremble/dx
            m = 4*larg/dx+3; x0, y0 = np.maximum(0, (X.min(0)-m).astype(int)); x1, y1 = (X.max(0)+m).astype(int); x1 = min(x1, L); y1 = min(y1, H)
            if x1 <= x0 or y1 <= y0: return
            yy, xx = np.mgrid[y0:y1, x0:x1]; from scipy.spatial import cKDTree; d, i = cKDTree(X*[dx, dz]).query(np.stack([xx.ravel()*dx, yy.ravel()*dz], 1)); f = np.sin(np.pi*np.clip(i/89*.92+.04, 0, 1))**.7*prof*(.75+.25*np.sin(i*.31+g.uniform(0, 6))); e = d/larg
            A[y0:y1, x0:x1] += (f*(-np.exp(-e**2)+.45*np.exp(-((e-1.9)/.9)**2))).reshape(xx.shape); O[y0:y1, x0:x1] += omb*(f*np.exp(-(e*.7)**2)).reshape(xx.shape)
        ag = float(np.clip((s.age-28)/32, 0, 1.3)); ex = abs(s.jh[IO['eye.L']][0]); oe, dh = s.oe, s.dh; h, b, l = (q[:13380] for q in s.hb); fr = b > .3
        def surf(x, z): i = np.argmin(np.where(V[:, 1] < s.cy, (V[:, 0]-x)**2+(V[:, 2]-z)**2, 9)); return np.array([x, V[i, 1], z])
        mq = masque('mouth/mouth-scale-horiz-incr')[:13380]; lv = sum(masque(f'mouth/mouth-{q}lip-volume-incr') for q in ('upper', 'lower'))[:13380]; I = np.where(lv > .25)[0]; cb = V[I[np.argmax(V[I, 0])]]; zn = V[np.argmin(np.where(np.abs(V[:, 0]) < .006, V[:, 1], 9))][2]; kt = s.dh/.115; ai = np.array([.0205*kt, 0, zn])
        for c in (-1, 1):
            S = lambda x, z: surf(c*x, oe[2]+z)
            w = [ai+[-.001, 0, .009], ai+[.005, 0, .001], [max(ai[0]+.009, cb[0]+.006), 0, (ai[2]+cb[2])/2-.001], cb+[.0095, 0, .001]]; ligne([S(q[0], q[2]-oe[2]) for q in w], .0021, .08+.17*ag, .16)      # sillon du nez
            if ag > .1:
                ligne([S(cb[0]+.004, cb[2]-oe[2]-.003), S(cb[0]+.009, cb[2]-oe[2]-.013), S(cb[0]+.010, cb[2]-oe[2]-.024)], .0017, .3*ag, .25)
                for i in range(4): a = -.55+i*.36+g.uniform(-.06, .06); q = ex+.0165; ligne([S(q, -.001-.002*(i-1.5)), S(q+.008*math.cos(a), .009*math.sin(a)-.002), S(q+.018*math.cos(a), .020*math.sin(a)-.004)], .0008, .38*ag*g.uniform(.6, 1), .3)
                ligne([S(.004, .012), S(.0045, .021), S(.006, .030)], .0013, .45*ag, .4)
            for i, (z, f) in enumerate(((-.0135, .55), (-.0185, .4), (-.024, .25))): ligne([S(ex-.015, z+.004), S(ex-.006, z-.0025), S(ex+.006, z-.002), S(ex+.016, z+.004)], .0011+.0004*i, f*(.2+.5*ag), .4)   # sous l'œil
            for i in range(2): ligne([S(ex-.013, .0145+i*.0035), S(ex, .0185+i*.003), S(ex+.015, .0135+i*.003)], .0008, .12+.4*ag, .3)
        for i, z in enumerate((.044, .053, .0615, .069)):   # front
            if ag > .15: x0, x1 = -.040+g.uniform(-.005, .008), .040+g.uniform(-.008, .005); ligne([surf(x, oe[2]+z+.0022*math.sin(x*70+i)+.0025*(abs(x)/.04)) for x in np.linspace(x0, x1, 9)], .0012, (.42 if i in (1, 2) else .28)*ag, .3)
        O += gaussian_filter(np.maximum(0, g.normal(size=(H, L))-3.15).astype(np.float32), 2.2)*(3+9*ag)      # taches
        for c in (-1, 1): p = pt(surf(c*ex, oe[2]-.012)); yy, xx = np.ogrid[:H, :L]; O += .34*(.7+.5*ag)*np.exp(-(((xx-p[0])*dx/.017)**2+((yy-p[1])*dz/.0075)**2))   # cernes
        A = np.clip(.75+.5*A, 0, 1.2); D = np.stack([A, np.clip(O, 0, 1), 0*A, 0*A+1], -1).astype(np.float32); im = bpy.data.images.new(cle, L, H, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(D.ravel()); im.update(); im.use_fake_user = True; return im
    def _semer(s, poids, n):
        """n racines sur la peau, au hasard selon un poids par sommet. Rend (faces, coordonnées) pour suivre les expressions."""
        T = np.concatenate([F['body'][:, [0, 1, 2]], F['body'][:, [0, 2, 3]]]); V = s.Vn; a = np.linalg.norm(np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]), axis=1)*poids[T].mean(1); a[a < 1e-12] = 0
        i = s.rng.choice(len(T), n, p=a/a.sum()); r1, r2 = np.sqrt(s.rng.random(n)), s.rng.random(n); B = np.stack([1-r1, r1*(1-r2), r1*r2], 1); return T[i], B
    def _suivre(s, T, B, V): return (V[T]*B[:, :, None]).sum(1)
    def _normales(s, T, V): n = np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]); return n/np.linalg.norm(n, axis=1, keepdims=True).clip(1e-12)
    def _dir(s, v): return np.asarray(v)@(s.Rm@s.G[IO['head']]).T
    def _cils(s):
        """Cils : un seul rang planté au bord de la paupière, longs et courbés en haut, rares et courts en bas."""
        P = []; arr = np.arange(13380); from scipy.spatial import cKDTree; kd = cKDTree(s.Vn[:13380]); m = mat_cheveux('#0a0605', .3); up = s._dir([[0, 0, 1.]])[0]; av = s._dir([[0, -1., 0]])[0]
        for g in F:
            if 'eyelash' not in g: continue
            f = F[g]; d = kd.query(s.Vn[np.unique(f)])[0]; D = dict(zip(np.unique(f).tolist(), d))
            for q in f:
                e = [(q[i], q[(i+1) % 4]) for i in range(4)]; k = min(range(4), key=lambda i: D[e[i][0]]+D[e[i][1]]); a, b = e[k]; c, dd = e[(k+2) % 4]
                if D[a]+D[b] > .0012: continue
                bas = (.5*(s.Vp[c]+s.Vp[dd])-.5*(s.Vp[a]+s.Vp[b]))@up < 0
                for t in s.rng.random(2 if bas else 7):
                    p0 = s.Vp[a]*(1-t)+s.Vp[b]*t; w = s.Vp[dd]*(1-t)+s.Vp[c]*t-p0; l = np.linalg.norm(w)
                    if l < .0004: continue
                    w = w/l+av*.55+s.rng.normal(size=3)*.12; w /= np.linalg.norm(w); L = (.0034 if bas else .0078)*s.rng.uniform(.75, 1.1); P.append([p0+w*L*x+up*(-.10 if bas else .42)*L*x*x for x in np.linspace(0, 1, 6)])
        if P: s.objets.append(meches('cils', np.array(P), np.full(len(P), .00010), m, .15))
    def _sourcils(s, coul, n=330):
        """Poil par poil : racines clairsemées, dressées près du nez, couchées vers la tempe, pointes fines."""
        g = np.random.default_rng(s.args_graine+7); ex = abs(s.jh[IO['eye.L']][0]); m = mat_cheveux(coul, .42); bv = BVHTree.FromPolygons(s.Vn.tolist(), F['body'].tolist()); T4 = F['body']; H = s.sexe > .5; n = int(n*(1 if H else .72)); roots = []; ag = max(0, (s.age-45)/40); br = s.__dict__.get('sourcil', {}); haut = br.get('haut', .0168); arc = br.get('arc', .0045 if H else .0062); ep0 = br.get('epais', .0052 if H else .0036)
        for c in (-1, 1):
            for i in range(n):
                q = g.random()**1.12; x = ex-.0168+q*.0385; ep = ep0*(1-.72*q**1.6)*min(1, .55+q*3); w = g.normal()*.42; w = max(-1.15, min(1.15, w)); z = haut+arc*math.sin(min(1, q/.66)*math.pi/2)-.0095*max(0, q-.62)/.38+w*ep
                r = bv.ray_cast(Vector((c*x, s.cy-s.dp*2, s.oe[2]+z)), Vector((0, 1, 0)))
                if r[0] is None: continue
                f = T4[r[2]]; tri = f[:3]; A = np.stack([s.Vn[k] for k in tri], 1); b = np.linalg.lstsq(np.vstack([A, np.ones(3)*.1]), np.append(np.array(r[0]), .1), rcond=None)[0]; roots.append((tri, b, c, q, w))
        T = np.array([r[0] for r in roots]); B = np.array([r[1] for r in roots]); p = s._suivre(T, B, s.Vp); N = s._normales(T, s.Vp); c, q, w = (np.array([r[k] for r in roots]) for k in (2, 3, 4)); k = len(q)
        an = np.interp(q, [0, .12, .35, .7, 1], [1.25, .85, .38, .02, -.42])-w*np.interp(q, [0, .3, 1], [.05, .5, .3])+g.normal(size=k)*.16; d = s._dir(np.stack([c*np.cos(an), np.zeros(k), np.sin(an)], 1)); d -= N*(d*N).sum(1, keepdims=True); d /= np.linalg.norm(d, axis=1, keepdims=True); cr = np.cross(N, d)*(g.normal(size=k)*.16)[:, None]
        L = (np.interp(q, [0, .25, .7, 1], [.0062, .0088, .0085, .0058])*g.uniform(.65, 1.2, k)*(1+.2*ag))[:, None]; u = np.linspace(0, 1, 6); s.objets.append(meches('sourcils', np.stack([p+N*.00015+d*L*x+N*(.0013*math.sin(x*2.7)*(1+ag))+cr*L*x*x for x in u], 1), g.uniform(.00004, .000075, k), m, .12))
    def _cuir(s, front=.62, tempe=.34, nuque=-.62):
        h, b, l = s.hb; al = np.abs(l); lim = np.interp(b, [-1.1, -.55, -.12, .12, .3, .52, .72, .95], [nuque, nuque+.02, -.12, .1, tempe-.04, tempe+.12, front-.03, front]); lim = lim+.022*np.sin(l*23+1)+.014*np.sin(l*51); w = np.clip((h-lim+.01)/.10, 0, 1)**1.4
        w[(h < .3) & (h > -.62) & (b > -.34) & (b < .22) & (al > .735)] = 0; w[13380:] = 0; w *= WW[:, 0] > 0; return w
    def _cheveux(s, coul='#120c0a', style='boucles', long=.05, n=26000, melange=None, front=.62, **k):
        P = None; w = s._cuir(front, k.get('tempe', .34)); m = mat_cheveux(coul, k.get('rug', .34), melange); up = s._dir([[0, 0, 1.]]); av = s._dir([[0, -1., 0]]); r = s.rng
        if style == 'ras':
            T, B = s._semer(w, n); p = s._suivre(T, B, s.Vp); N = s._normales(T, s.Vp); h = s._suivre(T, B, np.stack(s.hb, 1)); L = (long*np.interp(h[:, 0], [-.4, .15, .55, 1], [.25, .45, .9, 1.])*r.uniform(.75, 1.1, n))[:, None]; j = r.normal(size=(n, 3))*.5; d = N+j; d /= np.linalg.norm(d, axis=1, keepdims=True)
            P = np.stack([p+d*L*q+np.cross(d, j)*L*.45*math.sin(q*3) for q in np.linspace(0, 1, 5)], 1); ra = np.full(n, .00011)
        elif style == 'boucles':   # chaque boucle est un ressort de cheveux fins
            nb = k.get('boucles', 1500); T, B = s._semer(w, nb); p = s._suivre(T, B, s.Vp); N = s._normales(T, s.Vp); h = s._suivre(T, B, np.stack(s.hb, 1)); q = n//nb; M = 26; t = np.linspace(0, 1, M)
            L = long*np.interp(h[:, 0], [-.6, -.1, .35, .75], [.28, .42, .9, 1.12])*r.uniform(.75, 1.25, nb); dd = N+.35*r.normal(size=(nb, 3))+av*.18*np.clip(h[:, 1:2], 0, 1); dd /= np.linalg.norm(dd, axis=1, keepdims=True)
            a1 = np.cross(dd, r.normal(size=(nb, 3))); a1 /= np.linalg.norm(a1, axis=1, keepdims=True); a2 = np.cross(dd, a1); R = r.uniform(.0044, .0082, nb); to = r.uniform(1.5, 2.6, nb)*np.sign(r.uniform(-1, 1, nb)); ph = r.uniform(0, 6.28, nb); X = []
            for j in range(q):
                o = r.normal(size=(nb, 3))*.0008; e = r.uniform(.8, 1.1, nb); an = ph[:, None]+r.normal(size=nb)[:, None]*.16+to[:, None]*2*math.pi*t[None]; rr = (R*r.uniform(.82, 1.15, nb))[:, None]*np.clip(t[None]*5, 0, 1)
                c = p[:, None]+dd[:, None]*(L*e)[:, None, None]*(t[None, :, None])-up[:, None]*((L*.42)[:, None, None]*t[None, :, None]**2)+o[:, None]*np.clip(t*4, 0, 1)[None, :, None]
                X.append(c+a1[:, None]*(np.cos(an)*rr)[..., None]+a2[:, None]*(np.sin(an)*rr)[..., None])
            P = np.concatenate(X); ra = np.full(len(P), .00012)
        elif style == 'bob':   # carré raide : raie sur le côté, mèches qui suivent le crâne puis tombent jusqu'à la mâchoire
            T, B = s._semer(w, n); pn = s._suivre(T, B, s.Vn); ct = np.array([0, s.cy+s.dp*.05, s.oe[2]+s.dh*.22]); M = 24
            if getattr(s, '_crane_r', None) is None:
                bv = BVHTree.FromPolygons(s.Vn.tolist(), F['body'].tolist()); th, ph = np.linspace(0, math.pi*.80, 40), np.linspace(-math.pi, math.pi, 73); s._crane_r = np.zeros((40, 73))
                for i, a in enumerate(th):
                    for j, b in enumerate(ph): d = Vector((math.sin(a)*math.sin(b), -math.sin(a)*math.cos(b), math.cos(a))); q = bv.ray_cast(Vector(ct)+d*.4, -d); s._crane_r[i, j] = min(.135, (q[0]-Vector(ct)).length) if q[0] is not None else .1
            from scipy.ndimage import map_coordinates
            ray = lambda a, b: map_coordinates(s._crane_r, [np.clip(a/(math.pi*.80)*39, 0, 39), ((b+math.pi) % (2*math.pi))/(2*math.pi)*72], order=1)
            d0 = pn-ct; d0 /= np.linalg.norm(d0, axis=1, keepdims=True); t0 = np.arccos(np.clip(d0[:, 2], -1, 1)); f0 = np.arctan2(d0[:, 0], -d0[:, 1]); raie = k.get('raie', .018); cote_ = np.where(pn[:, 0] > raie, 1., -1.)
            ga = r.normal(size=(300, 3)); gi = ((f0+math.pi)/(2*math.pi)*299).astype(int); ff = np.where(np.abs(f0) < 1.75, cote_*np.maximum(np.abs(f0), k.get('ouvert', 1.12)+.10*r.random(n)+.5*np.clip(np.abs(f0)-1., 0, 1)), f0); ff += .05*ga[gi, 0]; ff = np.where((np.abs(f0) < 1.75), cote_*np.abs(ff), ff)
            ep = .0015+.017*k.get('volume', 1.)*r.random(n)**1.3; te = 1.62+.06*ga[gi, 1]; L = long*(1+.05*ga[gi, 2])*r.uniform(.93, 1.03, n); X = np.empty((n, M, 3)); bas_ = None; Mt = M*2//3
            for j in range(M):
                if j < Mt:
                    u = j/(Mt-1); a = np.maximum(t0, t0+(te-t0)*u); b = f0+(ff-f0)*np.sin(u*math.pi/2)**.9; R = ray(a, b)+ep*np.sin(min(1, u*2.2)*math.pi/2)+.0008; X[:, j] = ct+R[:, None]*np.stack([np.sin(a)*np.sin(b), -np.sin(a)*np.cos(b), np.cos(a)], 1); bas_ = X[:, j].copy(); fb = b; Rb = np.hypot(*(bas_-ct)[:, :2].T)
                else:
                    u = (j-Mt+1)/(M-Mt); zz = bas_[:, 2]-(bas_[:, 2]-(ct[2]-L))*u; rr = Rb+.007*math.sin(u*2.2)-k.get('rentre', .020)*u**2.4; X[:, j] = ct+np.stack([np.sin(fb)*rr, -np.cos(fb)*rr, zz-ct[2]], 1)
            for _ in range(2): X[:, 1:-1] = .5*X[:, 1:-1]+.25*(X[:, :-2]+X[:, 2:])
            X += (r.normal(size=(n, 3))*.0016)[:, None]*np.linspace(0, 1, M)[None, :, None]
            P = s.monde(np.einsum('ij,nj->ni', s.G[IO['head']], X.reshape(-1, 3)-s.jh[IO['head']])+s.T[IO['head']]).reshape(n, M, 3); ra = np.full(n, .00016)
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
                cb = np.array([0, .88, k.get('haut', .35)]); cb /= np.linalg.norm(cb); fin = cb+r.normal(size=(n, 3))*.06; X = np.empty((n, M, 3)); onde = r.normal(size=(260, 2)); cote_ = np.where(pn[:, 0] > -.012, 1., -1.)
                for j, q in enumerate(t):
                    u = q**.92; D = d0*(1-u)+fin*u+np.array([0, 0, 1.])*(.55*math.sin(math.pi*u))*np.clip(1.1*hb[:, 1:2]+.15, 0, 1)*.55; D += k.get('raie', 0)*math.sin(math.pi*min(1, u*1.05))*np.clip(hb[:, 1:2]*1.6, 0, 1)*np.stack([cote_*.85, np.full(n, -.25), np.full(n, -.42)], 1); D /= np.linalg.norm(D, axis=1, keepdims=True); X[:, j] = sur(D, ep*min(1, q*7)+.0012*np.sin(q*9+onde[mid, 0]*3)*min(1, q*5)+(.006*np.clip(q-.8, 0, 1)*5))
                lo = np.where(r.random(n) < .05, r.uniform(.15, .5, n), 1.); X = np.stack([np.stack([X[i, :, c_] if lo[i] == 1 else np.interp(t*lo[i], t, X[i, :, c_]) for c_ in range(3)], 1) for i in range(n)]); X += (n_ := s._normales(T, s.Vn))[:, None]*np.where(lo < 1, .006, 0)[:, None, None]*t[None, :, None]
                P = pos(X.reshape(-1, 3)).reshape(n, M, 3); cc = pos((ct+cb*(.112+.03))[None])[0]; ax = s._dir([cb])[0]
                if style == 'chignon':   # cheveux enroulés
                    q = 13000; a = r.uniform(0, 6.28, q); rb = k.get('chignon', .034); v1 = np.cross(ax, [1, 0, .2]); v1 /= np.linalg.norm(v1); v2 = np.cross(ax, v1); tt = np.linspace(0, 1, 30); b_ = r.uniform(0, 6.28, q); rr = rb*np.sqrt(r.uniform(.55, 1, q)); Y = np.empty((q, 30, 3))
                    for j, z in enumerate(tt):
                        A = a+z*2.6; Bx = b_+z*2.2; rs = rr*(.80+.24*np.abs(np.cos(1.5*Bx-A*2.5+1.3*np.sin(A))))+.0016*np.sin(b_*37+z*5); R1 = rb*.80+rs*.78*np.cos(Bx); Y[:, j] = cc+v1*(np.cos(A)*R1)[:, None]+v2*(np.sin(A)*R1)[:, None]+ax*(rs*.80*np.sin(Bx))[:, None]
                    f_ = r.integers(0, q, 260); lo = r.uniform(.006, .022, 260)[:, None]; Y[f_, :] += (Y[f_, :]-cc)*0; e0 = Y[f_, 20]; dn = (e0-cc)/np.linalg.norm(e0-cc, axis=1, keepdims=True); tg = r.normal(size=(260, 3)); s.objets.append(meches('folles', np.stack([e0+(dn*.6+tg*.5)*lo*w_-np.array([0, 0, 1.])*lo*.5*w_*w_ for w_ in np.linspace(0, 1, 6)], 1), np.full(260, .00009), m, .3))
                    s.objets.append(meches('chignon', Y, np.full(q, .00016), m, .8))
                else:
                    q = 9000; tt = np.linspace(0, 1, 46); LT = k.get('tresse', .42); br = r.integers(0, 3, q); of = r.normal(size=(q, 3))*.0052; Y = np.empty((q, 46, 3)); lat = s._dir([[1., 0, 0]])[0]; ar = -s._dir([[0, -1., 0]])[0]; ch_ = None
                    if k.get('devant'):   # la tresse passe par-dessus l'épaule et descend devant ; devant = 1 (gauche) ou -1 (droite)
                        g = k['devant']; q0 = [cc-ax*.012, cc+s.Rm@np.array([g*.050, -.005, -.075]), s.monde(s.G[IO['neck01']]@(np.array([g*.088, s.jh[IO['neck01']][1]-.018, s.jh[IO['neck01']][2]+.030])-s.jh[IO['neck01']])+s.T[IO['neck01']]), s.monde(s.G[IO['spine01']]@(np.array([g*.098, s.jh[IO['neck01']][1]-.120, s.jh[IO['neck01']][2]-.075])-s.jh[IO['spine01']])+s.T[IO['spine01']]), s.monde(s.G[IO['spine01']]@(np.array([g*.095, s.jh[IO['neck01']][1]-.170, s.jh[IO['neck01']][2]-.25])-s.jh[IO['spine01']])+s.T[IO['spine01']])]
                        from scipy.interpolate import PchipInterpolator as PI; ch_ = PI(np.linspace(0, 1, 5), np.array([np.asarray(v, float) for v in q0]))
                    for j, z in enumerate(tt):
                        A = z*26+br*2.094; e_ = (1-.55*z); ce = cc-ax*.02+ar*(.02*math.sin(z*2))+np.array([0, 0, -1.])*LT*z if ch_ is None else ch_(z); Y[:, j] = ce+lat*(np.sin(A)*.015*e_)[:, None]+ar*(np.sin(2*A)*.008*e_)[:, None]+of*e_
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
    def lunettes(s, coul='#17171a', r=.0265, ep=.0019, av=.0235):
        """Lunettes rondes posées sur le vrai nez, branches jusqu'aux oreilles."""
        m = mat_simple('lunettes', coul, .22, 1.); R = s.Rm@s.G[IO['head']]; X, Y, Z = R[:, 0], R[:, 1], R[:, 2]; C = [np.array(e.location)-Y*av-Z*.003 for e in s.yeux]
        def fil(P, e=ep, ferme=False):
            c = bpy.data.curves.new('l', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = e; c.bevel_resolution = 5; q = c.splines.new('POLY'); q.points.add(len(P)-1); q.use_cyclic_u = ferme; [setattr(q.points[i], 'co', (*p, 1)) for i, p in enumerate(P)]; o = bpy.data.objects.new('l', c); bpy.context.collection.objects.link(o); c.materials.append(m); s.objets.append(o)
        for c, g in zip(C, (1, -1)):
            fil([c+X*math.cos(t)*r*1.04+Z*math.sin(t)*r for t in np.linspace(0, 2*math.pi, 60, endpoint=False)], ferme=True); d = c+X*g*r*1.04+Z*.006; fil([d, d+X*g*.007+Y*.006, d+X*g*.0125+Y*.03, d+X*g*.0145+Y*.085, d+X*g*.0135+Y*.105-Z*.012])
        a, b = C[0]-X*r*1.03+Z*.004, C[1]+X*r*1.03+Z*.004; fil([a, (a+b)/2+Z*.004-Y*.002, b])
    def _barbe(s, coul='#120c0a', long=.008, n=9000, **k):
        T, B = s._semer(np.clip(s.barbe_m*1.3-.25, 0, 1), n); p = s._suivre(T, B, s.Vp); N = s._normales(T, s.Vp); d = N*.6+s._dir([[0, 0, -1.]])*.7+s.rng.normal(size=(n, 3))*.35; d /= np.linalg.norm(d, axis=1, keepdims=True); L = (long*s.rng.uniform(.5, 1.2, n))[:, None]
        s.objets.append(meches('barbe', np.stack([p+d*L*q+N*L*.2*math.sin(q*3) for q in np.linspace(0, 1, 5)], 1), np.full(n, .00011), mat_cheveux(coul, .4), .3))

# ---------------------------------------------------------------- vêtements : patron pris sur le corps, puis vraie simulation de tissu
def _region(s, noms, Fa):
    I = [IO[b] for b in OS if any(b.startswith(n) for n in noms)]; m = np.isin(WI, I)*WW; w = m.sum(1); return w[Fa].mean(1)
def vus_(v, d): return v
def _tissu(s, nom, faces, ecart, mat, sim, epais=.004, fixe=None, sub=1, raid=8, ample=.04, images=26, plis=None, lissage=4, droit=True, col_geo=False, attrs=None):
    Vt = s.Vp; N = np.zeros_like(Vt); 
    for a, b, c in ((0, 1, 2), (0, 2, 3)):
        n = np.cross(Vt[faces[:, b]]-Vt[faces[:, a]], Vt[faces[:, c]]-Vt[faces[:, a]]); [np.add.at(N, faces[:, i], n) for i in (a, b, c)]
    N /= np.linalg.norm(N, axis=1, keepdims=True).clip(1e-9); X = Vt.copy(); u = np.unique(faces); X[u] = Vt[u]+N[u]*ecart(s.Vn[u])[:, None]
    A = {}; [A.setdefault(f[i], set()).update((f[(i+1) % 4], f[(i-1) % 4])) for f in faces.tolist() for i in range(4)]
    for _ in range(lissage): Y = X.copy(); [Y.__setitem__(i, .5*X[i]+.5*X[[q for q in v if q != i]].mean(0)) for i, v in A.items()]; X = Y
    X[u] += N[u]*(ecart(s.Vn[u])*.35)[:, None]
    bo = {}
    for f in faces.tolist():
        for i in range(4): e = (min(f[i], f[(i+1) % 4]), max(f[i], f[(i+1) % 4])); bo[e] = bo.get(e, 0)+1
    lib = {}; [(lib.setdefault(a, []).append(b), lib.setdefault(b, []).append(a)) for (a, b), n in bo.items() if n == 1]; vu = set(); boucles = []
    for d in list(lib):
        if d in vus_(vu, d): continue
        L = [d]; vu.add(d)
        while True:
            n = [x for x in lib[L[-1]] if x not in vu]
            if not n: break
            L.append(n[0]); vu.add(n[0])
        boucles.append(L)
    for L in boucles if droit else []:     # ourlet : boucle remise dans son plan et arrondie
        if len(L) < 10: continue
        Q = X[L]; c = Q.mean(0); nn = np.linalg.svd(Q-c)[2][2]; Q = Q-((Q-c)@nn)[:, None]*nn
        for _ in range(3): Q = .5*Q+.25*(np.roll(Q, 1, 0)+np.roll(Q, -1, 0))
        dl = Q-X[L]; X[L] = Q; an1 = {}
        for i, a in enumerate(L):
            for v in A[a]:
                if v not in L: an1.setdefault(v, []).append(dl[i])
        for v, w in an1.items(): X[v] += np.mean(w, 0)*.5
    P = s.Vn; ang = np.arctan2(P[:, 0], -(P[:, 1]-s.cy))
    vg = P[:, 2].copy()
    if col_geo:      # rangs de tricot comptés depuis l'encolure, le long du tissu : plus d'étirement aux épaules
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
        E_ = np.concatenate([np.stack([faces[:, a], faces[:, b]], 1) for a, b in ((0, 1), (1, 2), (2, 3), (3, 0), (0, 2), (1, 3))]); w = np.linalg.norm(P[E_[:, 0]]-P[E_[:, 1]], axis=1); mm = coo_matrix((w, (E_[:, 0], E_[:, 1])), (len(P),)*2).tocsr(); co_ = max((L for L in boucles if len(L) > 8), key=lambda L: P[L][:, 2].mean()); g_ = dijkstra(mm, False, co_, min_only=True); g_[~np.isfinite(g_)] = 0
        for _ in range(3): h_ = g_.copy(); [h_.__setitem__(i, .5*g_[i]+.5*g_[list(v)].mean()) for i, v in A.items()]; g_ = h_
        vg = -g_*.97
    o, uu = _objet(nom, X, faces, mat, 0); Q = P[uu]; k = s.taille/1.75; sg = np.where(Q[:, 0] > 0, 1, -1); E, W, S0 = (s.jh[IO[q+'.L']] for q in ('lowerarm01', 'wrist', 'upperarm01')); Qa = Q*[1, 1, 1]; Qa[:, 0] = np.abs(Qa[:, 0]); ax = (W-S0)/np.linalg.norm(W-S0); d = Qa-S0; t = d@ax; ra = d-t[:, None]*ax; e1 = np.cross(ax, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1)
    bw = (WW[uu]*np.isin(WI[uu], [IO[b] for b in OS if b.startswith(('upperarm', 'lowerarm', 'wrist'))])).sum(1)
    for nm, v in (('patron', np.stack([np.round(ang[uu]*0, 0)+ang[uu]*(.155*k)/.0095, vg[uu]/.0088, (-vg[uu]/.97 if col_geo else 0*sg+1)], 1)), ('patronb', np.stack([np.arctan2(ra@e2, ra@e1)*.062/.0095, t/.0088, 0*sg+1], 1))): o.data.attributes.new(nm, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', v.astype(np.float32).ravel())
    o.data.attributes.new('bras', 'FLOAT', 'POINT').data.foreach_set('value', bw.astype(np.float32))
    o.data.attributes.new('repos', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', Q.astype(np.float32).ravel())
    for nm, fa in (attrs or {}).items(): o.data.attributes.new(nm, 'FLOAT', 'POINT').data.foreach_set('value', fa(Q).astype(np.float32))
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
        if plis: _plisser(s, o, plis)
        k = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .005; o.collision.cloth_friction = 8
        l = o.modifiers.new('l', 'SMOOTH'); l.factor = .5; l.iterations = 2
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
        for _ in range(40): X = .5*X+.25*(np.roll(X, 1, 0)+np.roll(X, -1, 0)); Y = .5*Y+.25*(np.roll(Y, 1, 0)+np.roll(Y, -1, 0))
        D = X-Y; T = np.roll(X, -1, 0)-np.roll(X, 1, 0); T /= np.linalg.norm(T, axis=1, keepdims=True); D -= T*(D*T).sum(1, keepdims=True); D /= np.linalg.norm(D, axis=1, keepdims=True); D = .6*D+.4*D.mean(0); D /= np.linalg.norm(D, axis=1, keepdims=True); N = np.cross(T, D); N *= np.sign(((X-c)*N).sum(1).mean()); co = .5+.5*np.cos(np.arange(M)/6*2*math.pi)
        S = [(-.10, .15), (-.05, .8), (.1, 1), (.5, 1.12), (.88, 1), (1., .55), (1.03, 0), (1., -.5), (.5, -.7), (-.05, -.6)]; vv = np.concatenate([X+D*(la*a)-N*(rab*a*a)+N*(ep*b*(.62+.38*co) if b > 0 else ep*b)[:, None] if b > 0 else X+D*(la*a)-N*(rab*a*a)+N*(ep*b) for a, b in S]); K = len(S)
        ff = [[j*M+i, j*M+(i+1) % M, ((j+1) % K)*M+(i+1) % M, ((j+1) % K)*M+i] for j in range(K) for i in range(M)]; s.objets.append(_objet('cote', vv, np.array(ff), mat, 1)[0])
def _plisser(s, o, f):
    """Plis de tissu en vrai relief : crêtes étirées en travers, là où le corps plie. f(repos) -> (poids en m, u, v) avec v en travers des plis."""
    from mathutils import noise; m = o.data; n = len(m.vertices); R = np.empty(n*3, np.float32); m.attributes['repos'].data.foreach_get('vector', R); R = R.reshape(-1, 3); co = np.empty(n*3, np.float32); m.vertices.foreach_get('co', co); no = np.empty(n*3, np.float32); m.vertex_normals.foreach_get('vector', no); w, u, v = f(R); h = np.zeros(n)
    for i in np.where(np.abs(w) > 2e-4)[0]:
        a, b = float(u[i]), float(v[i]); d = noise.noise((a*.7, b*.35, 9.)); x = noise.noise((a, b+d*1.6, 2.)); y = noise.noise((a*1.9+5, b*2.1+d*2, 7.)); h[i] = (1-min(1, abs(x)*2.6))**1.5+.45*(1-min(1, abs(y)*2.6))**1.5-.42
    m.vertices.foreach_set('co', (co.reshape(-1, 3)+no.reshape(-1, 3)*(h*w)[:, None]).astype(np.float32).ravel()); m.update()
def _gs(x, c, l): return np.exp(-((x-c)/l)**2)
HAUT = ('spine', 'clavicle', 'shoulder', 'upperarm', 'lowerarm', 'breast', 'root', 'pelvis', 'neck01'); JAMBE = ('upperleg', 'lowerleg', 'pelvis', 'root', 'spine05')
def pull(coul='#c98a2a', coul2=None, col=.0, bas=.0, ample=.015, mat=None, typ='maille', manche=1., pres=0., bords=True, nom='pull'):
    def f(s, sim=True):
        Ft = F['helper-tights']; V = s.Vn; c = V[Ft].mean(1); hw = s.jh[IO['wrist.L']]; hz = s.jh[IO['upperleg01.L']][2]; nz = s.jh[IO['neck01']]; k = s.taille/1.75
        br = _region(s, ('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'), Ft) > .5; dax = np.abs(c[:, 0])
        L = s.jh[IO['wrist.L']]-s.jh[IO['lowerarm01.L']]; cm = c*np.array([1, 1, 1]); cm[:, 0] = np.abs(cm[:, 0]); t = ((cm-s.jh[IO['lowerarm01.L']])@L)/(L@L)
        ok = (br & (t < (.97 if manche >= 1 else manche*2-1))) | (~br & (c[:, 2] > hz-.03*k+bas) & (c[:, 2] < nz[2]+.035*k+col-(.9 if col < 0 else .32)*np.clip(-(c[:, 1]-nz[1])-.02, 0, .08)-.10*abs(col)*0)); Fg = Ft[ok]
        def ec(P): d = np.clip((1.32*k-P[:, 2])/(.34*k), 0, 1); return .009-pres+(.015*d*(np.abs(P[:, 0]) < .2*k)+.004*d)*(.75 if pres == 0 else max(0, 1-pres*160))
        def fx(P): P = np.abs(P*[1, 0, 1])+P*[0, 1, 0]; tt = ((P-s.jh[IO['lowerarm01.L']])@L)/(L@L); w = np.clip((P[:, 2]-(nz[2]-.01*k+col-(.045 if col < 0 else 0)*(P[:, 1] < nz[1]-.03)))/.02, 0, 1)*(P[:, 0] < .12); return np.maximum(w, ((tt > .9) & (P[:, 0] > .3)).astype(float))
        m = mat or mat_tissu('pull', coul, coul2 or coul, typ); 
        def pl(R):
            Q = np.abs(R*[1, 0, 0])+R*[0, 1, 1]; S0 = s.jh[IO['lowerarm01.L']]; tt = ((Q-S0)@L)/(L@L); bra = Q[:, 0] > .21*k+.25*np.clip(1.32*k-Q[:, 2], 0, .1); tz = Q[:, 2]; am = .0042 if typ == 'maille' else .0036
            a = am*(1.25*_gs(tt, .02, .28)+.8*_gs(tt, .84, .16)+.35); b = am*(1.05*_gs(tz, 1.04*k, .09*k)+.55*_gs(Q[:, 0], .19*k, .05)*_gs(tz, 1.30*k, .09*k)+.25); return np.where(bra, a, b), np.where(bra, np.arctan2(R[:, 1], R[:, 2]-1.2)*2.2, np.arctan2(R[:, 0], -R[:, 1])*2.1), np.where(bra, tt*7., tz*22+np.abs(R[:, 0])*9)
        s.pull = _tissu(s, nom, Fg, ec, m, sim, .005 if typ == 'maille' else .003, fx, 1, 6 if typ == 'maille' else 3, ample, plis=pl, col_geo=typ == 'maille')
        if typ == 'maille' and bords:
            mc = mat_tissu('cote', coul, coul2 or coul, 'toile', .9); cz = s.point('neck01').z
            _bord(s, s.pull, lambda c, ry: ((.026*k, .0045*k, mc, .010*k) if col >= 0 else (.017*k, .0038*k, mc, -.002*k)) if c[2] > cz-.12*k and ry < .14*k and np.linalg.norm((c-s.pos)[:2]) < .14*k else ((.05*k, .0042*k, mc, .006*k) if ry < .08*k else (.055*k, .006*k, mc, -.004*k)))
    def cache(s): P = s.Vn; w = _region(s, HAUT, np.arange(len(P))[:, None]); br = _region(s, ('upperarm', 'lowerarm'), np.arange(len(P))[:, None]); L = s.jh[IO['wrist.L']]-s.jh[IO['lowerarm01.L']]; Q = P.copy(); Q[:, 0] = np.abs(Q[:, 0]); t = ((Q-s.jh[IO['lowerarm01.L']])@L)/(L@L); return ((w > .6) & (P[:, 2] < s.jh[IO['neck01']][2]-.03+col*2-(.075 if col < 0 else 0)*(P[:, 1] < s.jh[IO['neck01']][1]-.02)) & (br < .5) & (P[:, 2] > .55*s.taille)) | ((br > .5) & (t < (.86 if manche >= 1 else manche*2-1.12)))
    return dict(f=f, cache=cache)
def pantalon(coul='#26364f', coul2='#4a6184', typ='jean', ample=.035):
    def f(s, sim=True):
        Ft = F['helper-tights']; c = s.Vn[Ft].mean(1); k = s.taille/1.75; ok = (c[:, 2] < s.jh[IO['upperleg01.L']][2]+.10*k) & (c[:, 2] > .055*k) & (_region(s, ('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'), Ft) < .3) & ~((c[:, 2] < .12*k) & (c[:, 1] < s.jh[IO['foot.L']][1]-.05*k))
        ec = lambda P: .004+.018*np.clip((.86*k-P[:, 2])/(.6*k), 0, 1); fx = lambda P: np.clip((P[:, 2]-(s.jh[IO['upperleg01.L']][2]+.03*k))/.03, 0, 1)
        hx = abs(s.jh[IO['upperleg01.L']][0]); hz = s.jh[IO['upperleg01.L']][2]; ph = lambda R: np.arctan2((np.abs(R[:, 0])-hx*np.interp(R[:, 2], [0, hz], [1.15, 1.])), -(R[:, 1]-.01))
        def pl(R): z = R[:, 2]; am = .0075 if typ == 'jean' else .005; return am*(.85*_gs(z, .50*k, .085*k)+1.25*_gs(z, .13*k, .085*k)+.30*_gs(z, .80*k, .06*k)+.16*(z < .82*k)), ph(R)*1.5+(R[:, 0] > 0)*11, z*21+np.abs(ph(R))*.9
        at = dict(couture=lambda R: ((ph(R)-math.pi/2+math.pi) % (2*math.pi)-math.pi)*.075, delave=lambda R: np.clip(np.cos(ph(R)), 0, 1)**1.5*(.75*_gs(R[:, 2], .66*k, .16*k)+.6*_gs(R[:, 2], .48*k, .06*k)))
        _tissu(s, 'pantalon', Ft[ok], ec, mat_tissu('pantalon', coul, coul2, typ, .8), sim, .003, fx, 2, 5, ample, 26, plis=pl, attrs=at)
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

def _dessus(s, o):
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); m = o.evaluated_get(dg).to_mesh(); return BVHTree.FromPolygons([v.co[:] for v in m.vertices], [p.vertices[:] for p in m.polygons])
def _boucle_col(s, o, n=96):
    """Points de l'encolure du vêtement, ordonnés, en partant du milieu devant."""
    dg = bpy.context.evaluated_depsgraph_get(); A = o.modifiers['e'].show_viewport; o.modifiers['e'].show_viewport = False; dg.update(); m = o.evaluated_get(dg).to_mesh(); V = np.array([v.co for v in m.vertices]); C = {}
    for f in m.polygons:
        for e in f.edge_keys: C[e] = C.get(e, 0)+1
    E = {}; [(E.setdefault(a, []).append(b), E.setdefault(b, []).append(a)) for (a, b), q in C.items() if q == 1]; o.modifiers['e'].show_viewport = A; vu = set(); L_ = []
    for d in E:
        if d in vu: continue
        L = [d]; vu.add(d)
        while True:
            q = [x for x in E[L[-1]] if x not in vu]
            if not q: break
            L.append(q[0]); vu.add(q[0])
        L_.append(L)
    ne = np.array(s.point('neck01')); L = min((l for l in L_ if len(l) > 12), key=lambda l: np.linalg.norm(V[l].mean(0)-ne)); P = V[L]; dl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.vstack([P, P[:1]]), axis=0), axis=1))]; t = np.linspace(0, dl[-1], n, endpoint=False); X = np.stack([np.interp(t, dl, np.r_[P[:, j], P[0, j]]) for j in range(3)], 1)
    for _ in range(12): X = .5*X+.25*(np.roll(X, 1, 0)+np.roll(X, -1, 0))
    q = s.G[IO['spine01']]; av = s.Rm@q@np.array([0, -1., 0]); i = int(np.argmax((X-X.mean(0))@av)); X = np.roll(X, -i, 0)
    if (np.cross(X[n//4]-X.mean(0), av))[2] < 0: X = np.roll(X[::-1], 1, 0)
    return X, av
def _col_chemise(s, o, mat, large=.047, pied=.016, trou=.0012, pointe=.018):
    X, av = _boucle_col(s, o); n = len(X); c = X.mean(0); bv = _dessus(s, o); up = s.Rm@s.G[IO['neck01']]@np.array([0, 0, 1.]); V = []; dl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.vstack([X, X[:1]]), axis=0), axis=1))]; I = np.interp(np.linspace(trou, dl[-1]-trou, n), dl, np.arange(n+1)); Y = np.stack([np.interp(I, np.arange(n+1), np.r_[X[:, j], X[0, j]]) for j in range(3)], 1); K = 9
    for i, p in enumerate(Y):
        N = p-c; N -= up*(N@up); N /= np.linalg.norm(N); u = abs(2*i/(n-1)-1); la = large*(1-.10*u)+pointe*max(0, u-.86)/.14; T = Y[min(i+1, n-1)]-Y[max(i-1, 0)]; T /= np.linalg.norm(T); q = [p-up*.004-N*.001, p+up*pied*.5+N*.0002, p+up*pied+N*.0016]; f = p+up*pied+N*.006; dc = N*.75-up*.75+(T*(-1 if i < n/2 else 1))*(-.0)*u
        for z in np.linspace(.12, 1, K-3):
            g = f+dc/np.linalg.norm(dc)*la*z; h = bv.find_nearest(Vector(g)); hn = np.array(h[1]); hn = hn if hn@N > -.2 else -hn; a = np.array(h[0])+hn*(.0075-.002*z); g = g*(1-min(1, z*1.6))+a*min(1, z*1.6); q.append(g)
        V += q
    m = _objet('col', np.array(V), np.array([[i*K+j, i*K+j+1, (i+1)*K+j+1, (i+1)*K+j] for i in range(n-1) for j in range(K-1)]), mat, 0)[0]; so = m.modifiers.new('e', 'SOLIDIFY'); so.thickness = .0022; so.offset = 0; f = m.modifiers.new('f', 'SUBSURF'); f.levels = f.render_levels = 1; s.objets.append(m); return m
def _boutons(s, objs, z0, z1, pas=.075, coul='#e6d9bd', r=.0058, x=0.):
    """Boutons cousus au milieu devant, posés par lancer de rayon sur le tissu fini."""
    B = [_dessus(s, o) for o in objs]; md = mat_simple('bouton', coul, .3, .6); k = s.taille/1.75; q = s.Rm@s.G[IO['spine03']]; z = z0
    while z > z1:
        i = IO['spine03'] if z > s.jh[IO['spine04']][2] else IO['root']; p = s.monde(s.G[i]@(np.array([x, -.6, z])-s.jh[i])+s.T[i]); d = (s.Rm@s.G[i])@np.array([0, 1., 0]); H = [h for h in (b.ray_cast(Vector(p), Vector(d)) for b in B) if h[0] is not None]; z -= pas*k
        if not H: continue
        h = min(H, key=lambda h: h[3]); bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=.0026, vertices=24, location=Vector(h[0])-Vector(d)*.0022); o = bpy.context.object; n_ = h[1] if h[1].dot(Vector(d)) < 0 else -h[1]; o.rotation_euler = n_.to_track_quat('Z', 'Y').to_euler(); b = o.modifiers.new('b', 'BEVEL'); b.width = .0009; b.segments = 3; o.data.materials.append(md); s.objets.append(o)
def robe(coul='#5a1424', coul2='#74202f', bas=.30, ceinture='#33100f', bouton='#d9c39a', col='#6b1a2a'):
    """Robe chemisier : corsage, jupe, ceinture nouée, col et boutons."""
    ht = pull(coul, coul2, col=-.016, bas=.06, typ='toile', pres=.0028, ample=.014, bords=False, nom='corsage'); jp = jupe(coul, coul2, bas)
    def f(s, sim=True):
        jp['f'](s, sim); ju = s.objets[-1]; ht['f'](s, sim); k = s.taille/1.75; m = mat_tissu('col', col, coul2, 'toile'); _col_chemise(s, s.pull, m); _boutons(s, [s.pull, ju], s.jh[IO['neck01']][2]-.075*k, .34*s.taille, coul=bouton)
        i = IO['spine04']; X = []; B = [_dessus(s, s.pull), _dessus(s, ju)]; Z = s.Vn[np.unique(F['helper-skirt'])][:, 2]; zt = Z.max()-.022*k; bpy.context.view_layer.update()
        for a in np.linspace(0, 2*math.pi, 80, endpoint=False):
            d = np.array([math.sin(a), -math.cos(a), 0]); c = np.array([0, s.cy*.0+s.jh[i][1], zt+.004*math.sin(a*2+1)]); D = s.Rm@s.G[i]@d; o = s.monde(s.G[i]@(c-s.jh[i])+s.T[i]); h = [q for q in (b.ray_cast(Vector(o), Vector(D)) for b in B) if q[0] is not None and q[3] < .24]; X.append((np.array(max(h, key=lambda q: q[3])[0]) if h else o+D*.14)+D*.007)
        X = np.array(X); c = X.mean(0); d = X-c; q = np.linalg.norm(d, axis=1); q2 = np.max([np.roll(q, j) for j in range(-4, 5)], 0); X = c+d*(q2/q)[:, None]
        for _ in range(8): X = .5*X+.25*(np.roll(X, 1, 0)+np.roll(X, -1, 0))
        up = s.Rm@s.G[i]@np.array([0, 0, 1.]); c = X.mean(0); N = X-c; N /= np.linalg.norm(N, axis=1, keepdims=True); S = [(-.021, -.003), (-.0205, .003), (0, .0042), (.0205, .003), (.021, -.003)]; V = np.concatenate([X+up*a+N*b for a, b in S]); n = len(X); mb = mat_tissu('ceinture', ceinture, ceinture, 'toile', .6)
        s.objets.append(_objet('ceinture', V, np.array([[j*n+i_, j*n+(i_+1) % n, (j+1)*n+(i_+1) % n, (j+1)*n+i_] for j in range(4) for i_ in range(n)]), mb, 1)[0])
    return dict(f=f, cache=lambda s: ht['cache'](s) | jp['cache'](s))
def sweat(coul='#8c8f93', coul2='#a2a5a8'):
    """Sweat molletonné : capuche posée sur la nuque, cordons, poche kangourou."""
    ht = pull(coul, coul2, col=-.012, bas=.03, typ='toile', ample=.022, bords=False, nom='sweat')
    def f(s, sim=True):
        ht['f'](s, sim); k = s.taille/1.75; m = mat_tissu('capuche', coul, coul2, 'toile'); mc = mat_tissu('cote', coul, coul, 'toile', .9); cz = s.point('neck01').z; _bord(s, s.pull, lambda c, ry: None if c[2] > cz-.12*k and ry < .14*k and np.linalg.norm((c-s.pos)[:2]) < .2*k else ((.05*k, .004*k, mc, .006*k) if ry < .08*k else (.06*k, .0045*k, mc, .008*k)))
        X, av = _boucle_col(s, s.pull); n = len(X); c = X.mean(0); up = s.Rm@s.G[IO['neck01']]@np.array([0, 0, 1.]); bv = _dessus(s, s.pull); V = []; K = 12
        for i, p in enumerate(X):
            N = p-c; N -= up*(N@up); N /= np.linalg.norm(N); w = .5-.5*math.cos(2*math.pi*i/n); w = w**.8; ha = .012+.050*w; de = .012+.105*w**1.6; q = []
            for z in np.linspace(0, 1, K):
                a = z*math.pi*1.12; g = p-up*.006+N*(.004+de*(1-math.cos(a))/2)+up*(ha*math.sin(a)-.055*w*w*z*z)*k; h = bv.find_nearest(Vector(g)); sg = (g-np.array(h[0]))@np.array(h[1]) if (np.array(h[1])@N) > -.3 else 1
                if sg < .006 and z > .1: g = np.array(h[0])+np.array(h[1])*.006
                q.append(g+N*.0035*math.sin(i*.9+z*5)*w)
            V += q
        o = _objet('capuche', np.array(V), np.array([[i*K+j, i*K+j+1, ((i+1) % n)*K+j+1, ((i+1) % n)*K+j] for i in range(n) for j in range(K-1)]), m, 0)[0]; so = o.modifiers.new('e', 'SOLIDIFY'); so.thickness = .006; so.offset = 0; q = o.modifiers.new('f', 'SUBSURF'); q.levels = q.render_levels = 2; s.objets.append(o)
        ml = mat_simple('cordon', '#d8d5cc', .85, 0, .4, 500); la = np.cross(up, av)
        for g, L in ((-1, .15), (1, .135)):
            p = X[0]+la*g*.030+av*.0; pts = []
            for z in np.linspace(0, L*k, 14):
                h = bv.ray_cast(Vector(p-up*z+av*.2), Vector(-av)); pts.append((np.array(h[0]) if h[0] is not None else p-up*z)+av*(.0065+.002*math.sin(z*60))+la*g*.004*math.sin(z*30))
            cu = bpy.data.curves.new('cordon', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0026; sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1); [setattr(sp.points[i], 'co', (*q, 1)) for i, q in enumerate(pts)]; ob = bpy.data.objects.new('cordon', cu); bpy.context.collection.objects.link(ob); cu.materials.append(ml); s.objets.append(ob)
    return dict(f=f, cache=ht['cache'])
