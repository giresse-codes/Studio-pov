"""Série 2 : la matière. Papier découpé et carton, éclairés de l'intérieur comme une lanterne.
Tout le décor passe par decoupe() : une vraie feuille épaisse, avec sa tranche claire, posée en couches qui se font de l'ombre."""
import sys, os, math, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'outils'))
from figurines import *
from figurines import _N, _teinte
import humains as H
POL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'marque', 'polices', 'BricolageGrotesque-ExtraBold.ttf')
CANARD, NUIT, CREME, LAMPE = '#1f6a6e', '#0d2f3a', '#e9dcc0', '#ffc04a'
_P = {}
def papier(nom, coul, trans=.30, lueur=0., tranche='#efe4cb', froisse=0., grain=1., coul2=None):
    """Feuille : fibres, grain, légers plis, tranche claire du carton, et la lumière qui passe à travers."""
    k = (nom, coul, trans, lueur, froisse, coul2)
    if k in _P:
        try: _P[k].name; return _P[k]
        except ReferenceError: _P.clear()          # la scène a été vidée
    N = _N(nom); b = N.b; mp = N.n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (30, 220, 30); N.l.new(N.co.outputs['Object'], mp.inputs[0]); fib = N.bruit(3, 5, 1.2, mp.outputs[0]); gr = N.bruit(420, 3); nu = N.bruit(3.2, 4, .4)
    c = N.mel(N.rampe(nu, [(.32, 0.), (.68, 1.)]), _teinte(coul, .86), coul2 or _teinte(coul, 1.12)); c = N.mel(N.rampe(fib, [(.60, 0.), (.72, .30)]), c, _teinte(coul, 1.5))
    s = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(N.co.outputs['Normal'], s.inputs[0]); t = N.math('LESS_THAN', N.math('ABSOLUTE', s.outputs[2]), .6)
    if tranche: c = N.mel(t, c, tranche)
    r = N.relief(gr, .30*grain, .0006); r = N.relief(N.bruit(38, 4, .5), .22*grain, .003, r)
    if froisse:
        v = N.n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = 7; N.l.new(N.co.outputs['Object'], v.inputs['Vector']); r = N.relief(N.rampe(v.outputs[0], [(0, 0.), (.10, 1.)]), froisse, .012, r)
    N.l.new(c, b.inputs['Base Color']); N.l.new(r, b.inputs['Normal']); b.inputs['Roughness'].default_value = .82; b.inputs['Specular IOR Level'].default_value = .25
    if lueur: N.l.new(c, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = lueur
    if trans:
        tr = N.n.new('ShaderNodeBsdfTranslucent'); N.l.new(c, tr.inputs[0]); N.l.new(r, tr.inputs['Normal']); mx = N.n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = trans; o = next(x for x in N.n if x.type == 'OUTPUT_MATERIAL'); N.l.new(b.outputs[0], mx.inputs[1]); N.l.new(tr.outputs[0], mx.inputs[2]); N.l.new(mx.outputs[0], o.inputs[0])
    _P[k] = N.m; return N.m
def decoupe(nom, contours, p, mat, ep=.006, parent=None, rot=(math.pi/2, 0, 0), courbe=False):
    """Feuille découpée au cutter. contours = [extérieur, trous...] en (x, z) ; debout face à -Y par défaut."""
    c = bpy.data.curves.new(nom, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = ep/2; c.bevel_depth = min(ep*.10, .0012); c.bevel_resolution = 1; c.materials.append(mat)
    for P in contours: s = c.splines.new('POLY'); s.points.add(len(P)-1); s.points.foreach_set('co', np.array([(x, y, 0, 1) for x, y in P], np.float32).ravel()); s.use_cyclic_u = True
    o = bpy.data.objects.new(nom, c); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot
    if parent: o.parent = parent
    return o
def rect(x0, z0, x1, z1, r=0., n=6, tremble=0., g=1):
    if r: P = [(cx+r*math.cos(a), cy+r*math.sin(a)) for cx, cy, a0 in ((x1-r, z1-r, 0), (x0+r, z1-r, 90), (x0+r, z0+r, 180), (x1-r, z0+r, 270)) for a in np.radians(np.linspace(a0, a0+90, n))]
    else: P = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
    if tremble: q = random.Random(g); P = [(x+q.uniform(-tremble, tremble), y+q.uniform(-tremble, tremble)) for x, y in P]
    return P
def cercle(x, z, r, n=40, ez=1.): return [(x+r*math.cos(a), z+r*ez*math.sin(a)) for a in np.linspace(0, 2*math.pi, n, endpoint=False)]
def etoile(x, z, r, n=5, k=.45, a0=.3): return [(x+(r if i % 2 == 0 else r*k)*math.sin(a0+i*math.pi/n), z+(r if i % 2 == 0 else r*k)*math.cos(a0+i*math.pi/n)) for i in range(2*n)]
def feuille(x, z, l, a, e=.32): u = np.linspace(0, 1, 9); c, s = math.cos(a), math.sin(a); B = [(t*l, e*l*.5*math.sin(math.pi*t**.85)) for t in u]+[(t*l, -e*l*.5*math.sin(math.pi*t**.85)) for t in u[-2:0:-1]]; return [(x+c*p-s*q, z+s*p+c*q) for p, q in B]
def bulle(l, h, r=.018, queue=-1, q=.020):
    """Contour d'une bulle de message, avec sa petite pointe."""
    P = rect(-l/2, -h/2, l/2, h/2, r, 8); i = 3*8 if queue > 0 else 2*8
    return P[:i+1]+[(queue*(l/2+q*.10), -h/2-q*.42)]+P[i+7:] if queue < 0 else P[:i+1]+[(l/2+q*.10, -h/2-q*.42)]+P[i+7:]
def texte(tx, p, taille, mat, parent=None, rot=(math.pi/2, 0, 0), align='LEFT', ep=.0004, interligne=1.0):
    c = bpy.data.curves.new('texte', 'FONT'); c.body = tx; c.font = next((f for f in bpy.data.fonts if f.filepath == POL), None) or bpy.data.fonts.load(POL); c.size = taille; c.align_x = align; c.align_y = 'CENTER'; c.extrude = ep; c.space_line = interligne; c.space_character = 1.06; c.materials.append(mat)
    o = bpy.data.objects.new('texte', c); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot
    if parent: o.parent = parent
    return o
def accordeon(nom, x0, x1, z0, z1, y, mat, plis=9, prof=.035, evase=.12, parent=None, tire=0.):
    """Rideau de papier plié en accordéon ; tire : le bord bas s'écarte."""
    V, F = [], []; n = plis*2+1; K = 9
    for i in range(n):
        for j in range(K):
            v = j/(K-1); u = i/(n-1); w = 1+evase*(1-v); x = x0+(x1-x0)*u; xc = x0 if tire >= 0 else x1; x = xc+(x-xc)*w*(1-abs(tire)*math.sin(math.pi*min(1, (1-v)*1.1))*.6); V.append((x, y+(prof if i % 2 else -prof)*w, z0+(z1-z0)*v+(.012 if i % 2 else 0)*(j == 0)))
    for i in range(n-1):
        for j in range(K-1): F.append([i*K+j, (i+1)*K+j, (i+1)*K+j+1, i*K+j+1])
    o = maillage(nom, V, F, mat, parent, None, False); o.modifiers.new('e', 'SOLIDIFY').thickness = .003; return o
def froisse(nom, f, x0, x1, y0, y1, mat, pas=.07, g=1, amp=.022):
    """Feuille froissée posée sur une forme z = f(x, y) : de vraies facettes."""
    q = np.random.default_rng(g); nx, ny = int((x1-x0)/pas)+1, int((y1-y0)/pas)+1; V, F = [], []
    for j in range(ny):
        for i in range(nx): x = x0+(x1-x0)*i/(nx-1)+q.uniform(-.3, .3)*pas*(0 < i < nx-1); y = y0+(y1-y0)*j/(ny-1)+q.uniform(-.3, .3)*pas*(0 < j < ny-1); V.append((x, y, f(x, y)+q.normal()*amp*.5))
    for j in range(ny-1):
        for i in range(nx-1): a = j*nx+i; F += [[a, a+1, a+nx+1], [a, a+nx+1, a+nx]] if (i+j) % 2 else [[a, a+1, a+nx], [a+1, a+nx+1, a+nx]]
    o = maillage(nom, V, F, mat, None, None, False); o.modifiers.new('e', 'SOLIDIFY').thickness = .005; return o
def lanterne(p, r=.13, h=.26, puiss=10, coul=LAMPE, lueur=1.6, parent=None):
    """Lanterne de papier plissé, allumée de l'intérieur."""
    V, F = [], []; n, K = 40, 15
    for j in range(K):
        v = j/(K-1); R = r*(.42+.58*math.sin(math.pi*(.12+.76*v))**.7)*(1+(.035 if j % 2 else -.035))
        for i in range(n): a = 2*math.pi*i/n; V.append((p[0]+R*math.cos(a), p[1]+R*math.sin(a), p[2]+(v-.5)*h))
    for j in range(K-1):
        for i in range(n): F.append([j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i])
    m = papier('lanterne', '#ffcf74', .6, lueur, None); o = maillage('lanterne', V, F, m, parent, None, False); bo = papier('carton_f', '#5a3b22', 0)
    for z in (-1, 1): boule((p[0], p[1], p[2]+z*h*.5), r*.45, bo, parent, (1, 1, .12))
    l = lampe(p, (p[0], p[1], 0), puiss, coul, r*.8, 'POINT', reflet=False); return o, l
def fond_lumineux(p, l, h, bas, haut, force=1., rot=(math.pi/2, 0, 0)):
    """Grand papier calque éclairé par derrière : du bas vers le haut."""
    N = _N('calque'); s = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(N.co.outputs['Generated'], s.inputs[0]); g = N.math('ADD', s.outputs[1], N.math('MULTIPLY', N.math('SUBTRACT', N.bruit(2.2, 4), .5), .25)); c = N.rampe(g, [(0, bas), (.55, _mi(bas, haut)), (1, haut)]); N.b.inputs['Base Color'].default_value = (0, 0, 0, 1); N.l.new(c, N.b.inputs['Emission Color']); N.b.inputs['Emission Strength'].default_value = force; N.b.inputs['Roughness'].default_value = 1
    return maillage('fond', [(-l/2, -h/2, 0), (l/2, -h/2, 0), (l/2, h/2, 0), (-l/2, h/2, 0)], [[0, 1, 2, 3]], N.m, vide('f', p, None, rot), None, False)
def _mi(a, b): A, B = [int(a[i:i+2], 16) for i in (1, 3, 5)], [int(b[i:i+2], 16) for i in (1, 3, 5)]; return '#%02x%02x%02x' % tuple((x+y)//2 for x, y in zip(A, B))
# ---------- le téléphone et les messages de papier
def telephone_p(p=(0, 0, 0), rot=(0, 0, 0), fissure=False, fond='#0f4a52', force=.55):
    """Téléphone sans marque (7,8 x 16,2 cm) ; l'écran, face à -Y, est un petit théâtre de papier éclairé."""
    o = vide('telephone', p, None, rot); c = matiere('coque', '#e8dcc2' if not fissure else '#22282c', .35, .05, vernis=.5); n = matiere('verre_n', '#06161b', .2, 0, vernis=.8); boite((0, .0050, 0), (.080, .0092, .164), c, o, .0042); boite((0, .0018, 0), (.0745, .0050, .158), n, o, .0022); decoupe('ecran', [rect(-.0352, -.0762, .0352, .0762, .004)], (0, -.0010, 0), papier('ecran', fond, 0, force, None), .0006, o); boite((0, .0104, .060), (.026, .002, .026), n, o, .001); return o
def message(o, tx, z, a_moi=True, l=.046, h=.0145, taille=.0062, y=-.0030, lueur=.9, fi=None):
    x = (.0315-l/2)*(1 if a_moi else -1); m = papier('bulle_m' if a_moi else 'bulle_p', '#f0b23c' if a_moi else '#f3e8cf', .2, lueur, None); b = decoupe('bulle', [bulle(l, h, .0052, 1 if a_moi else -1, .006)], (x, y, z), m, .0010, o)
    if tx: texte(tx, (x-l/2+.0042, y-.0009, z), taille, papier('encre', '#12313a', 0, 0, None), o, interligne=.95)
    return b
def points(o, x, z, y, r=.0032, pas=.0105, coul='#1f6a6e', lueur=.4):
    """Les trois petits points : trois confettis de papier qui sautent."""
    m = papier('confetti', coul, 0, lueur, '#8fc4c0'); return [decoupe('pt%d' % k, [cercle(0, 0, r, 28)], (x+(k-1)*pas, y, z), m, r*.45, o) for k in range(3)]
def saute(P, i, amp, z0, periode=9):
    for k, o in enumerate(P): t = ((i-k*2) % periode)/periode; o.location.z = z0+amp*max(0, math.sin(math.pi*min(1, t/.55)))
