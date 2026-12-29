"""Style « série d'animation 3D » : maillages, matières, ciel, lumière, caméra, rendu et finition.
Unités : mètres, Z vers le haut. Tout est calculé, aucune image extérieure."""
import bpy, math, os, sys, time
import numpy as np
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humains import Noeuds, rgb
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ICI, 'out', 'cache'); os.makedirs(CACHE, exist_ok=True)
SOLEIL = np.array([-.66, -.62, .90]); SOLEIL = SOLEIL/np.linalg.norm(SOLEIL)      # direction VERS le soleil : 45 degrés

def vider(): bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------------------------------------------------------------- maillages
def maille(nom, V, F, mat, lisse=True, teinte=None, arrondi=0, seg=3, sub=0, angle=40):
    m = bpy.data.meshes.new(nom); m.from_pydata(np.asarray(V, float).tolist(), [], [list(map(int, f)) for f in F]); m.update()
    o = bpy.data.objects.new(nom, m); bpy.context.collection.objects.link(o)
    for x in (mat if isinstance(mat, (list, tuple)) else [mat]):
        if x: m.materials.append(x)
    if teinte is not None: m.attributes.new('teinte', 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(teinte, np.float32))
    if lisse: m.shade_smooth()
    if arrondi:
        b = o.modifiers.new('b', 'BEVEL'); b.width = arrondi; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(angle); b.harden_normals = True
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def boite(a, b, mat, arrondi=.012, teinte=None, nom='boite'):
    """Bloc entre deux coins, arêtes arrondies."""
    (x0, y0, z0), (x1, y1, z1) = np.minimum(a, b), np.maximum(a, b)
    V = [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    return maille(nom, V, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, True, None if teinte is None else [teinte]*8, arrondi)
def blocs(B, mat, ch=.012, nom='blocs', R=None):
    """Beaucoup de blocs en un seul maillage : B (n, 7) = centre, demi-tailles, teinte. Dessus arrondi en 3 anneaux."""
    B = np.asarray(B, float); n = len(B); an = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; V = []; ni = [(1., 0, 0), (.0, .0, 1.), (0, .0, .0)]
    et = [(-1, 0), (1, 0)]; rings = [(-1., 0.), (1., 1.), (1., .30), (1., 0.)]
    r = [(0., 'bas'), (0., 'h1'), (.32, 'h2'), (1., 'h3')]
    for s, k in r:
        for a, b in an:
            z = {'bas': -B[:, 5], 'h1': B[:, 5]-ch, 'h2': B[:, 5]-ch*.30, 'h3': B[:, 5]}[k]; V.append(np.stack([B[:, 0]+a*(B[:, 3]-ch*s), B[:, 1]+b*(B[:, 4]-ch*s), B[:, 2]+z], 1))
    V = np.stack(V, 1); f = [[j*4+i, j*4+(i+1) % 4, (j+1)*4+(i+1) % 4, (j+1)*4+i] for j in range(3) for i in range(4)]+[[12, 13, 14, 15]]
    F_ = (np.arange(n)[:, None, None]*16+np.array(f)[None]).reshape(-1, 4); o = maille(nom, V.reshape(-1, 3), F_, mat, True, np.repeat(B[:, 6], 16)); w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.weight = 90; w.keep_sharp = False
    return o
def tour(profil, c, mat, n=64, nom='tour', teinte=None):
    """Solide de révolution : profil [(rayon, hauteur)], centre c."""
    P = np.array(profil, float); a = np.linspace(0, 2*math.pi, n, endpoint=False); V = np.concatenate([np.stack([c[0]+r*np.cos(a), c[1]+r*np.sin(a), np.full(n, c[2]+z)], 1) for r, z in P]); k = len(P)
    F_ = [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for j in range(k-1) for i in range(n)]+[list(range((k-1)*n, k*n)), list(range(n))[::-1]]
    o = maille(nom, V, F_, mat, True, None if teinte is None else np.full(len(V), teinte)); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(38); return o
def moulure(P, N, B, prof, mat, ferme=False, nom='moulure'):
    """Profil [(sortie, hauteur)] balayé le long de P ; N : vers l'extérieur, B : vers le haut (par point)."""
    P, N, B = (np.broadcast_to(np.asarray(q, float), np.shape(P)) for q in (P, N, B)); prof = np.array(prof, float); n, k = len(P), len(prof)
    V = (P[:, None]+N[:, None]*prof[None, :, 0:1]+B[:, None]*prof[None, :, 1:2]).reshape(-1, 3); m = n if ferme else n-1
    F_ = [[i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+j+1, i*k+j+1] for i in range(m) for j in range(k-1)]
    if not ferme: F_ += [list(range(k))[::-1], [(n-1)*k+j for j in range(k)]]
    o = maille(nom, V, F_, mat); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(38); return o
def arrondir(P, r=.008, seg=3):
    """Adoucit chaque angle d'un profil de moulure."""
    P = [np.array(p, float) for p in P]; o = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        u, v = a-b, c-b; lu, lv = np.linalg.norm(u), np.linalg.norm(v)
        if lu < 1e-6 or lv < 1e-6: continue
        d = min(r, lu*.45, lv*.45); p, q = b+u/lu*d, b+v/lv*d; o += [(1-t)**2*p+2*t*(1-t)*b+t*t*q for t in np.linspace(0, 1, seg+1)]
    return o+[P[-1]]
def quart(c, r, a0, a1, n=8): return [(c[0]+r*math.cos(t), c[1]+r*math.sin(t)) for t in np.linspace(math.radians(a0), math.radians(a1), n)]
def plaque(contours, y0, y1, mat, arrondi=.015, nom='plaque', res=3):
    """Mur percé : contours (x, z), le premier est le bord, les autres sont des trous. Épaisseur de y0 à y1, arêtes arrondies."""
    cu = bpy.data.curves.new(nom, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = abs(y1-y0)/2-arrondi; cu.bevel_depth = arrondi; cu.bevel_resolution = res; cu.offset = -arrondi
    for C in contours:
        s = cu.splines.new('POLY'); s.points.add(len(C)-1); s.use_cyclic_u = True
        for p, q in zip(s.points, C): p.co = (q[0], q[1], 0, 1)
    o = bpy.data.objects.new(nom, cu); bpy.context.collection.objects.link(o); o.matrix_world = Matrix.Translation((0, (y0+y1)/2, 0)) @ Matrix.Rotation(math.pi/2, 4, 'X'); cu.materials.append(mat)
    return o
def fil(P, r, mat, ferme=False, res=5, nom='fil'):
    c = bpy.data.curves.new(nom, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; q = c.splines.new('POLY'); q.points.add(len(P)-1); q.use_cyclic_u = ferme
    for i, p in enumerate(P): q.points[i].co = (*p, 1)
    q.use_smooth = True; o = bpy.data.objects.new(nom, c); bpy.context.collection.objects.link(o); c.materials.append(mat); return o
def arche(cx, z0, zs, r, n=48):
    """Contour d'une ouverture en plein cintre."""
    a = np.linspace(0, math.pi, n); return [(cx+r, z0)]+[(cx+r*math.cos(t), zs+r*math.sin(t)) for t in a]+[(cx-r, z0)]

# ---------------------------------------------------------------- matières
def _uvw(N, axe=None):
    """Position dans le monde, projetée selon la face : (u, v)."""
    g = N.n.new('ShaderNodeNewGeometry'); sp = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(g.outputs['Position'], sp.inputs[0]); nn = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(g.outputs['True Normal'], nn.inputs[0])
    ax = N.op('GREATER_THAN', N.op('ABSOLUTE', nn.outputs[0]), .75); az = N.op('GREATER_THAN', N.op('ABSOLUTE', nn.outputs[2]), .75); X, Y, Z = sp.outputs[0], sp.outputs[1], sp.outputs[2]
    lerp = lambda f, a, b: N.op('ADD', N.op('MULTIPLY', a, N.op('SUBTRACT', 1., f)), N.op('MULTIPLY', b, f))
    c = N.n.new('ShaderNodeCombineXYZ'); N.l.new(lerp(ax, X, Y), c.inputs[0]); N.l.new(lerp(az, Z, Y), c.inputs[1]); return c.outputs[0], g.outputs['Position'], g
def mat_pierre(nom='pierre', coul='#dfc3b0', rose='#d2aaa2', clair='#eedbc8', joints=(.66, .33), teinte=False, rug=.8):
    """Pierre beige rosé : joints fins (2 mm), teinte propre à chaque bloc (5 à 8 %), grandes taches douces, grain fin."""
    N = Noeuds(nom); uv, P, g = _uvw(N); c = N.mel(N.plage(N.bruit(.55, 3, .5, P), .36, .66, 0, .62), coul, rose); c = N.mel(N.plage(N.bruit(.9, 3, .5, P), .52, .74, 0, .55), c, clair); val = N.plage(N.bruit(7, 5, .6, P), .3, .7, .965, 1.035); h = N.bruit(38, 5, .62, P); r = N.relief(h, .16, .006)
    if joints:
        b = N.n.new('ShaderNodeTexBrick'); N.l.new(uv, b.inputs['Vector']); [b.inputs.__getitem__(k).__setattr__('default_value', v) for k, v in dict(Color1=(0, 0, 0, 1), Color2=(1, 1, 1, 1), Mortar=(.5, .5, .5, 1), Scale=1., Bias=0.).items()]
        b.inputs['Mortar Size'].default_value = .0035; b.inputs['Mortar Smooth'].default_value = .35; b.inputs['Brick Width'].default_value = joints[0]; b.inputs['Row Height'].default_value = joints[1]
        s = N.n.new('ShaderNodeSeparateColor'); N.l.new(b.outputs[0], s.inputs[0]); val = N.op('MULTIPLY', val, N.plage(s.outputs[0], 0, 1, .925, 1.065)); c = N.mel(N.op('MULTIPLY', s.outputs[0], .22), c, rose); fa = b.outputs[1]
        val = N.op('MULTIPLY', val, N.plage(fa, 0, 1, 1, .80)); r = N.relief(N.op('SUBTRACT', 1., fa), 1., .002, r)
    if teinte: val = N.op('MULTIPLY', val, N.plage(N.attr('teinte'), 0, 1, .925, 1.065)); c = N.mel(N.op('MULTIPLY', N.attr('teinte'), .22), c, rose)
    hs = N.n.new('ShaderNodeHueSaturation'); N.l.new(c, hs.inputs['Color']); N.l.new(val, hs.inputs['Value']); N.met('Base Color', hs.outputs[0]); N.met('Roughness', rug); N.met('Specular IOR Level', .3); N.met('Normal', r); return N.m
def mat_pave():
    N = Noeuds('pave'); uv, P, g = _uvw(N); t = N.attr('teinte'); c = N.mel(t, '#9a8ea2', '#b9a9b0'); c = N.mel(N.plage(N.bruit(.7, 3, .5, P), .4, .7, 0, .5), c, '#8d86a6'); hs = N.n.new('ShaderNodeHueSaturation'); N.l.new(c, hs.inputs['Color']); N.l.new(N.plage(N.bruit(16, 5, .6, P), .3, .7, .93, 1.07), hs.inputs['Value'])
    N.met('Base Color', hs.outputs[0]); N.met('Roughness', N.plage(N.bruit(5, 4, .6, P), .3, .7, .55, .75)); N.met('Specular IOR Level', .35); N.met('Normal', N.relief(N.bruit(30, 5, .6, P), .22, .008)); return N.m
def mat_bois(nom='bois', c1='#c4611c', c2='#e88a35', c3='#8f3d10', horiz=False):
    N = Noeuds(nom); g = N.n.new('ShaderNodeNewGeometry'); P = g.outputs['Position']; et = (3, 14, 26) if horiz else (26, 14, 2.2); v = N.bruit(1, 5, .6, P, et); f = N.bruit(1, 3, .6, P, tuple(4*x for x in et)); c = N.mel(N.plage(v, .3, .7), c1, c2); c = N.mel(N.plage(f, .52, .78, 0, .5), c, c3)
    N.met('Base Color', c); N.met('Roughness', N.plage(v, .3, .7, .38, .5)); N.met('Coat Weight', .25); N.met('Coat Roughness', .25); N.met('Normal', N.relief(f, .22, .002)); return N.m
def mat_verre(coul='#2f78b4', bas='#6fb4d6'):
    """Carreaux bleutés : reflet du ciel, léger dégradé, verre ancien ondulé."""
    N = Noeuds('verre'); g = N.n.new('ShaderNodeNewGeometry'); P = g.outputs['Position']; c = N.mel(N.plage(N.bruit(1.3, 2, .5, P), .35, .65), coul, bas); N.met('Base Color', c); N.met('Roughness', .07); N.met('Specular IOR Level', .9); N.met('Coat Weight', .6); N.met('Coat Roughness', .03); N.met('Normal', N.relief(N.bruit(6, 2, .4, P), .25, .01)); return N.m
def mat_uni(nom, coul, rug=.5, metal=0., vernis=0., grain=0., ech=40, emission=0., var=.12):
    N = Noeuds(nom); g = N.n.new('ShaderNodeNewGeometry'); P = g.outputs['Position']; hs = N.n.new('ShaderNodeHueSaturation'); hs.inputs['Color'].default_value = rgb(coul); N.l.new(N.plage(N.bruit(ech*.15, 4, .6, P), .3, .7, 1-var, 1+var), hs.inputs['Value']); N.met('Base Color', hs.outputs[0]); N.met('Roughness', rug); N.met('Metallic', metal); N.met('Coat Weight', vernis)
    if grain: N.met('Normal', N.relief(N.bruit(ech, 4, .6, P), grain, .004))
    if emission: N.met('Emission Color', coul); N.met('Emission Strength', emission)
    return N.m
def mat_feuille(c1='#3f8a3c', c2='#8fc24a', nom='feuille'):
    N = Noeuds(nom); t = N.attr('teinte'); N.met('Base Color', N.mel(t, c1, c2)); N.met('Roughness', .5); N.met('Specular IOR Level', .35)
    tr = N.n.new('ShaderNodeBsdfTranslucent'); N.l.new(N.mel(t, c2, '#c9e06a'), tr.inputs[0]); mx = N.n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .32; N.l.new(N.b.outputs[0], mx.inputs[1]); N.l.new(tr.outputs[0], mx.inputs[2]); N.l.new(mx.outputs[0], N.o.inputs[0]); return N.m
def buisson(c, R, mat, n=2600, f=.055, graine=1, nom='buisson', lobes=9):
    """Buisson : feuilles bombées posées sur plusieurs lobes, claires dessus, sombres dedans."""
    g = np.random.default_rng(graine); c = np.array(c, float); R = np.array(R, float); L = g.normal(size=(lobes, 3)); L /= np.linalg.norm(L, axis=1, keepdims=True); L[:, 2] = np.abs(L[:, 2])*.9-.1; L = L*.55; rl = g.uniform(.42, .62, lobes)
    i = g.integers(0, lobes, n); d = g.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); rr = g.uniform(.78, 1.05, n); p = L[i]+d*(rl[i]*rr)[:, None]; ok = p[:, 2] > -.42; p, d, rr = p[ok], d[ok], rr[ok]; n = len(p)
    nm = d*.8+g.normal(size=(n, 3))*.35+[0, 0, .25]; nm /= np.linalg.norm(nm, axis=1, keepdims=True); t = np.cross(nm, g.normal(size=(n, 3))); t /= np.linalg.norm(t, axis=1, keepdims=True); b = np.cross(nm, t); s = f*g.uniform(.7, 1.25, n)[:, None]; W = c+p*R
    pts = [(-1, 0, 0), (-.35, .42, -.10), (.45, .34, -.10), (1.05, 0, -.18), (.45, -.34, -.10), (-.35, -.42, -.10), (-.3, 0, .06), (.45, 0, .03)]; V = np.stack([W+t*s*a+b*s*q+nm*s*z for a, q, z in pts], 1).reshape(-1, 3)
    F_ = (np.arange(n)[:, None, None]*8+np.array([[0, 6, 1, 1], [6, 7, 2, 1], [7, 3, 2, 2], [0, 5, 6, 6], [5, 4, 7, 6], [4, 3, 7, 7]])[None]).reshape(-1, 4); F_ = [list(dict.fromkeys(q)) for q in F_.tolist()]
    te = np.clip(.25+.45*(p[:, 2]+.3)+.9*(rr-.9)+g.normal(size=n)*.12, 0, 1); return maille(nom, V, F_, mat, True, np.repeat(te, 8))

# ---------------------------------------------------------------- ciel : gros nuages doux calculés en volume
def _bruit3(sh, pas, g):
    from scipy.ndimage import zoom
    a = g.random([max(3, int(s/pas)+3) for s in sh]).astype(np.float32); z = zoom(a, [min(1e9, (s+2)/(q-1)) for s, q in zip(sh, a.shape)], order=3, mode='nearest', grid_mode=False)[tuple(slice(0, s) for s in sh)]
    return np.pad(z, [(0, s-q) for s, q in zip(sh, z.shape)], mode='edge')
def nuage(graine, H=300, L=640, D=170):
    """Un cumulus : boules empilées, rongées par du bruit, éclairées en traversant la matière. Rend (couleur, alpha)."""
    from scipy.ndimage import gaussian_filter
    g = np.random.default_rng(graine); d = np.full((D, H, L), -9., np.float32); zz, yy, xx = np.ogrid[:D, :H, :L]; larg = L*.36
    for k in range(34):
        u = g.uniform(-1, 1); r = H*g.uniform(.10, .23)*(1.12-.75*abs(u)**1.6); top = H*.52*(1-abs(u)**1.7)*g.uniform(.05, 1); x, y, z = L/2+u*larg, H*.17+r*.75+top, D/2+g.normal()*D*.10; r = min(r, D*.36)
        d = np.maximum(d, 1-np.sqrt((xx-x)**2+((yy-y)*1.05)**2+(zz-z)**2)/r)
    n = .55*_bruit3(d.shape, 34, g)+.28*_bruit3(d.shape, 15, g)+.17*_bruit3(d.shape, 7, g); d = d+(n-.5)*.75; base = np.clip((yy-H*.15)/(H*.07), 0, 1); dn = np.clip(d*3.2, 0, 1)*base; dn = gaussian_filter(dn, 1.1)
    from scipy.ndimage import shift
    T = np.zeros(d.shape, np.float32); acc = np.zeros((D, L), np.float32)       # lumière : vient du haut, de la gauche et de l'avant
    for j in range(H-1, -1, -1): acc = shift(acc, (.45, .75), order=1, mode='constant')*.997+dn[:, j]; T[:, j] = acc
    li = .72*np.exp(-T*.055)+.28*np.exp(-T*.012); am = np.clip(np.linspace(.35, 1, H), 0, 1)[None, :, None]; k = dn*.10; tr = np.exp(-np.cumsum(k, 0)); tr0 = np.concatenate([np.ones((1, H, L), np.float32), tr[:-1]]); w = tr0*(1-np.exp(-k)); A = w.sum(0); Lm = (w*li).sum(0)/A.clip(1e-4); Am = (w*am).sum(0)/A.clip(1e-4)
    om, so = np.array([.44, .52, .80]), np.array([1.0, .94, .88]); c = om*(.80+.28*Am[..., None])+(so-om*.86)*np.clip(Lm*1.30, 0, 1)[..., None]**1.25; return c.astype(np.float32), np.clip(A*1.04, 0, 1)
def image_ciel(L=8192, H=2048):
    """Dôme du ciel (moitié haute) : bleu dégradé et nuages. Calculé une fois puis gardé."""
    f = os.path.join(CACHE, 'ciel.npy')
    if os.path.exists(f): return np.load(f)
    import cv2; el = np.linspace(0, 90, H)[:, None]; S = np.zeros((H, L, 3), np.float32); st = [(0, '#d9ecf5'), (9, '#b4dcf2'), (24, '#74bdec'), (48, '#3f97df'), (90, '#2a74c6')]
    for i in range(3): S[..., i] = np.interp(el, [a for a, _ in st], [rgb(c)[i] for _, c in st])
    g = np.random.default_rng(12); ppd = L/360; P = [(-26, 13, 40, 1), (20, 24, 44, 2), (62, 12, 42, 3), (-74, 20, 46, 4), (112, 18, 44, 5), (160, 11, 40, 6), (-122, 13, 46, 2), (-160, 26, 38, 1), (4, 5, 26, 5), (-52, 4, 24, 6), (38, 4, 22, 4), (88, 3, 26, 1), (-100, 4, 24, 3)]
    from concurrent.futures import ProcessPoolExecutor as X
    with X(4) as x: N = dict(zip(range(1, 7), x.map(nuage, range(1, 7))))
    for az, e, la, k in sorted(P, key=lambda p: -p[1]*0+p[2]):
        c, a = N[k]; w = int(la*ppd/max(.6, math.cos(math.radians(e+4)))); h = int(la*ppd*c.shape[0]/c.shape[1]*1.05); c, a = cv2.resize(c, (w, h), interpolation=cv2.INTER_CUBIC), cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1)
        x0 = int((az+180)*ppd-w/2); y0 = int(e*H/90); xs = np.arange(x0, x0+w) % L; y1 = min(H, y0+h); h_ = y1-y0; loin = np.clip((30-la)/30, 0, .45); A = a[:h_, :, None]*(.97-loin*.5); C = c[:h_]*(1-loin)+np.array(rgb('#b4dcf2')[:3])*loin; S[y0:y1, xs] = S[y0:y1, xs]*(1-A)+C*A
    np.save(f, S.astype(np.float32)); return S
def ciel(force=.80, nuit=False):
    """Monde : la caméra et les reflets voient les nuages ; la lumière d'ambiance est un dégradé bleu-violet, rebond rosé par le bas."""
    S = image_ciel(); L, H = S.shape[1], S.shape[0]; im = bpy.data.images.get('ciel')
    if not im: D = np.ones((H*2, L, 4), np.float32); D[H:, :, :3] = S; D[:H, :, :3] = S[0]; im = bpy.data.images.new('ciel', L, H*2, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'; im.pixels.foreach_set(D.ravel()); im.update(); im.pack()
    w = bpy.data.worlds.new('ciel'); bpy.context.scene.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputWorld'); tc = n.new('ShaderNodeTexCoord'); e = n.new('ShaderNodeTexEnvironment'); e.image = im
    mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(0)); l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], e.inputs[0]); a = n.new('ShaderNodeBackground'); l.new(e.outputs[0], a.inputs[0]); a.inputs[1].default_value = 1.
    sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sp.inputs[0]); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1; l.new(sp.outputs[2], mr.inputs[0]); r = n.new('ShaderNodeValToRGB'); l.new(mr.outputs[0], r.inputs[0]); q = r.color_ramp.elements; q[0].position = .40; q[0].color = rgb('#b89aa8'); q[1].position = 1.; q[1].color = rgb('#6c86f2'); x = q.new(.54); x.color = rgb('#a9a6f2')
    b = n.new('ShaderNodeBackground'); l.new(r.outputs[0], b.inputs[0]); b.inputs[1].default_value = force; lp = n.new('ShaderNodeLightPath'); m = n.new('ShaderNodeMath'); m.operation = 'MAXIMUM'; l.new(lp.outputs['Is Camera Ray'], m.inputs[0]); l.new(lp.outputs['Is Glossy Ray'], m.inputs[1]); mx = n.new('ShaderNodeMixShader'); l.new(m.outputs[0], mx.inputs[0]); l.new(b.outputs[0], mx.inputs[1]); l.new(a.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0]); return w
def soleil(force=4.7, coul='#ffebcb', taille=1.6, d=None):
    l = bpy.data.lights.new('soleil', 'SUN'); l.energy = force; l.color = rgb(coul)[:3]; l.angle = math.radians(taille); o = bpy.data.objects.new('soleil', l); bpy.context.collection.objects.link(o); o.rotation_euler = Vector(-(SOLEIL if d is None else np.array(d))).to_track_quat('-Z', 'Y').to_euler(); return o
def lampe(p, cible, watts, coul, taille=1., typ='AREA', reflet=True):
    l = bpy.data.lights.new('lampe', typ); l.energy = watts; l.color = rgb(coul)[:3]; o = bpy.data.objects.new('lampe', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(cible)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; o.visible_glossy = reflet
    if typ == 'AREA': l.shape = 'DISK'; l.size = taille
    return o

# ---------------------------------------------------------------- caméra, rendu, finition
def camera(p, cible, focale=50, roulis=0, net=None, f=2.8):
    c = bpy.context.scene.camera
    if not c: k = bpy.data.cameras.new('cam'); c = bpy.data.objects.new('cam', k); bpy.context.collection.objects.link(c); bpy.context.scene.camera = c; k.sensor_fit = 'HORIZONTAL'; k.clip_start = .01; k.clip_end = 500
    c.rotation_mode = 'QUATERNION'; c.location = p; c.rotation_quaternion = (Vector(cible)-Vector(p)).to_track_quat('-Z', 'Y') @ Matrix.Rotation(roulis, 3, 'Z').to_quaternion(); c.data.lens = focale; c.data.dof.use_dof = net is not None
    if net is not None: c.data.dof.focus_distance = net if isinstance(net, (int, float)) else (Vector(net)-Vector(p)).length; c.data.dof.aperture_fstop = f
    return c
def rendre(sortie, l=1080, h=1920, ech=48, rebonds=4, exposition=0., finir=True, alpha=False, bord=None):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = ech; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = rebonds; c.diffuse_bounces = min(3, rebonds); c.glossy_bounces = 2; c.transmission_bounces = 2; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    r = s.render; r.resolution_x, r.resolution_y, r.resolution_percentage = l, h, 100; r.film_transparent = alpha; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '16'; r.use_persistent_data = True; b = os.path.splitext(sortie)[0]; r.filepath = b+'.exr'; t = time.time(); bpy.ops.render.render(write_still=True)
    if finir: finition(b+'.exr', sortie, exposition); os.remove(b+'.exr')
    print('RENDU', sortie, round(time.time()-t, 1), 's', flush=True)
def _tons(x):
    """Courbe douce : couleurs vives gardées, hautes lumières qui s'arrondissent sans blanchir la teinte."""
    p = x.max(-1, keepdims=True).clip(1e-6); s = .74; q = np.where(p > s, s+(1-s)*(1-np.exp(-(p-s)/(1-s)*.9)), p); y = x*(q/p); d = np.clip((p-1.1)/3.5, 0, .55); return y*(1-d)+q*d
def finition(exr, sortie, exposition=0., halo=.09, sat=1.12, contraste=1.10, X=None):
    """Halo des zones brillantes, ombres teintées de bleu-violet, couleurs propres, sRGB."""
    import cv2
    if X is None:
        im = bpy.data.images.load(exr); L, H = im.size; X = np.empty(L*H*4, np.float32); im.pixels.foreach_get(X); X = X.reshape(H, L, 4)[::-1, :, :3].copy(); bpy.data.images.remove(im)
    H, L = X.shape[:2]; X = X*2**exposition; lu = X.max(-1, keepdims=True); B = X*np.clip((lu-.82)/.6, 0, 1); G = sum(cv2.GaussianBlur(np.minimum(B, 4), (0, 0), L*k)*w for k, w in ((.006, .45), (.02, .35), (.06, .20))); X = X+G*halo
    X = _tons(X); g = (X*[.2126, .7152, .0722]).sum(-1, keepdims=True); X = g+(X-g)*sat; X = X+np.array([.004, .003, .014])*np.clip(1-g*4, 0, 1); Y = np.where(X <= .0031308, 12.92*X, 1.055*np.maximum(X, 1e-6)**(1/2.4)-.055); Y = np.clip(Y, 0, 1); Y = Y+(contraste-1)*(Y-.5)*4*Y*(1-Y); Y = np.clip(Y, 0, 1); Y += (np.random.default_rng(1).random(Y.shape)-.5)/255
    cv2.imwrite(sortie, (Y[..., ::-1]*255+.5).clip(0, 255).astype(np.uint8)); return Y
def eclairer(c, k=1.):
    """Lumière des personnages : liseré derrière, rebond chaud du sol, appoint doux du ciel. c : centre du visage."""
    c = np.array(c, float); return [lampe(c+[1.5, 2.0, 1.1], c+[0, 0, -.35], 95*k, '#ffe9c4', .7, reflet=True), lampe(c+[-1.7, 1.7, .9], c+[0, 0, -.35], 45*k, '#b9c4ff', .7, reflet=True), lampe(c+[-.1, -1.1, -1.25], c, 12*k, '#ffbb8c', 1.3, reflet=False), lampe(c+[.9, -2.6, .7], c, 14*k, '#eef0ff', 1.6, reflet=True)]
def fondre(objs):
    """Réunit un décor fixe en un seul maillage (mêmes matières, mêmes arêtes) : chaque image se prépare bien plus vite."""
    bpy.context.view_layer.update(); bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = next(o for o in objs if o.type == 'MESH'); bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object; o.name = 'decor'; return o
