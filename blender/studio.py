"""Matières et formes fines de la classe (relance) : maille tricotée, vrais doigts, mèches de cheveux, bois veiné.
Complète figurines.py (lampes, caméra, boîtes) sans le modifier. Tout est procédural, aucune image externe."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figurines import *
import numpy as np, random

# ───────────── matières ─────────────
def _mat(nom):
    m = bpy.data.materials.new(nom); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    return m, n, l, next(x for x in n if x.type == 'BSDF_PRINCIPLED')

def fine(nom, c1, c2=None, rug=(.5, .65), bosse=.1, grain=8, etire=(1, 1, 1), dist=.01, ao=.0, vernis=0, sss=0, metal=0, coord='Object', bornes=(.35, .68), detail=6):
    """Matière à deux teintes. etire : étirement du grain (bois, cheveux). ao : creux assombris. Chaque objet a son propre motif."""
    m, n, l, b = _mat(nom); c2 = c2 or c1
    co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = etire
    t = n.new('ShaderNodeTexNoise'); t.noise_dimensions = '4D'; t.inputs['Scale'].default_value = grain; t.inputs['Detail'].default_value = detail; t.inputs['Distortion'].default_value = .35
    inf = n.new('ShaderNodeObjectInfo'); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 37
    l.new(inf.outputs['Random'], mu.inputs[0]); l.new(mu.outputs[0], t.inputs['W']); l.new(co.outputs[coord], mp.inputs[0]); l.new(mp.outputs[0], t.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = rgb(c1); r.color_ramp.elements[1].color = rgb(c2)
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = bornes
    h = n.new('ShaderNodeHueSaturation'); mr = n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .82; mr.inputs['To Max'].default_value = 1.15
    l.new(t.outputs[0], r.inputs[0]); l.new(inf.outputs['Random'], mr.inputs['Value']); l.new(mr.outputs[0], h.inputs['Value']); l.new(r.outputs[0], h.inputs['Color'])
    col = h.outputs[0]
    if ao:
        a = n.new('ShaderNodeAmbientOcclusion'); a.samples = 4; a.inputs['Distance'].default_value = .18
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = ao
        l.new(col, mx.inputs[6]); l.new(a.outputs['Color'], mx.inputs[7]); col = mx.outputs[2]
    l.new(col, b.inputs['Base Color'])
    rr = n.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value, rr.inputs['To Max'].default_value = rug
    l.new(t.outputs[0], rr.inputs['Value']); l.new(rr.outputs[0], b.inputs['Roughness'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bosse; bu.inputs['Distance'].default_value = dist
    l.new(t.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = vernis; b.inputs['Coat Roughness'].default_value = .12
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.06, .022, .012)
    return m

def veine(nom, c1, c2, axe='y', f=1, vernis=.25):
    """Bois veiné dans le sens de la planche."""
    e = {'x': (.55, 7, 7), 'y': (7, .55, 7), 'z': (7, 7, .55)}[axe]
    return fine(nom, c1, c2, (.3, .5), .22, 2.1*f, e, .012, .35, vernis, detail=9)

def uni(nom, c, rug=.5, metal=0, emission=0, vernis=0, trans=0):
    m, n, l, b = _mat(nom); b.inputs['Base Color'].default_value = rgb(c); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = vernis
    if emission: b.inputs['Emission Color'].default_value = rgb(c); b.inputs['Emission Strength'].default_value = emission
    if trans: b.inputs['Transmission Weight'].default_value = trans
    return m

def _image_maille():
    if 'maille' in bpy.data.images: return bpy.data.images['maille']
    N = 64; v, u = np.mgrid[0:N, 0:N]/N; d = np.abs(u-.5)*2                      # maille jersey : des V empilés
    y = (v + .55*d) % 1; h = np.sin(np.pi*y)**.7 * np.clip(np.sin(np.pi*d)*1.25, 0, 1)**.6
    im = bpy.data.images.new('maille', N, N, float_buffer=True, is_data=True); p = np.ones((N, N, 4), np.float32); p[..., :3] = h[..., None]; im.pixels.foreach_set(p.ravel()); return im

def maille(nom, c, rep=(38, 24), bosse=.55):
    """Laine tricotée (relief en V, creux plus foncés, léger duvet)."""
    m, n, l, b = _mat(nom); co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (*rep, 1)
    t = n.new('ShaderNodeTexImage'); t.image = _image_maille(); l.new(co.outputs['UV'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0])
    r = n.new('ShaderNodeValToRGB'); k = rgb(c); r.color_ramp.elements[0].color = [x*.42 for x in k[:3]]+[1]; r.color_ramp.elements[1].color = k; r.color_ramp.elements[1].position = .55
    l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bosse; bu.inputs['Distance'].default_value = .008
    l.new(t.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .85; b.inputs['Sheen Weight'].default_value = .35; b.inputs['Sheen Roughness'].default_value = .4; b.inputs['Sheen Tint'].default_value = k; return m

# ───────────── formes ─────────────
def _mesh(nom, V, F, mat, parent=None, uv=None, sub=0):
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(v) for v in V], [], F); 
    if uv is not None:
        U = me.uv_layers.new(name='UVMap'); U.data.foreach_set('uv', np.asarray(uv, np.float32).ravel())
    me.materials.append(mat); me.shade_smooth(); o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o); o.parent = parent
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o

def _grille(P, mat, parent, nom, uvs=None):
    """P : anneaux [i, j, 3] fermés en j."""
    a, b = P.shape[:2]; V = P.reshape(-1, 3); F, U = [], []
    for i in range(a-1):
        for j in range(b):
            k = (j+1) % b; F.append((i*b+j, i*b+k, (i+1)*b+k, (i+1)*b+j))
            u0, u1, v0, v1 = j/b, (j+1)/b, (uvs[i] if uvs is not None else i/(a-1)), (uvs[i+1] if uvs is not None else (i+1)/(a-1)); U += [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
    F += [tuple(range(b))[::-1], tuple((a-1)*b+j for j in range(b))]; U += [(0, 0)]*b*2
    return _mesh(nom, V, F, mat, parent, U)

def _courbe(pts, n):
    """Catmull-Rom centripète lissée."""
    p = np.array(pts, float); p = np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]]); m = len(p)-3; T = np.linspace(0, m, n); T[-1] -= 1e-9
    i = T.astype(int); t = (T-i)[:, None]; a, b, c, d = p[i], p[i+1], p[i+2], p[i+3]
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3)

def boudin(pts, r, mat, parent=None, n=26, seg=20, plat=1, bout=True, cotes=0):
    """Tube lissé avec bouts ronds et UV. r : nombre ou liste. plat : aplati. cotes : côtes de tricot."""
    r = r if isinstance(r, (list, tuple)) else [r]*len(pts); C = _courbe([(*p, q) for p, q in zip(pts, r)], n); R = np.maximum(C[:, 3], .0008); C = C[:, :3]
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]+1e-9
    if bout:
        k = np.linspace(0, 1, 6)[:-1]
        def cap(c, t, rr, s): return [(c+s*t*rr*np.cos(q*np.pi/2), t, rr*max(np.sin(q*np.pi/2), .02)) for q in k]
        L = cap(C[0], T[0], R[0], -1)+list(zip(C, T, R))+cap(C[-1], T[-1], R[-1], 1)[::-1]
    else: L = list(zip(C, T, R))
    ref = np.array([0, 0, 1.]) if abs(L[0][1][2]) < .9 else np.array([0, 1., 0]); u = np.cross(L[0][1], ref); u /= np.linalg.norm(u)
    th = np.linspace(0, 2*np.pi, seg, endpoint=False); P = []; lg = [0]
    for i, (c, t, rr) in enumerate(L):
        u = u-t*np.dot(u, t); u /= np.linalg.norm(u)+1e-9; v = np.cross(t, u); q = rr*(1+(.05*np.cos(cotes*th) if cotes else 0))
        P.append(c+np.outer(np.cos(th)*q, u)+np.outer(np.sin(th)*q*plat, v)); 
        if i: lg.append(lg[-1]+np.linalg.norm(c-L[i-1][0]))
    return _grille(np.array(P), mat, parent, 'boudin', lg)

def tour(profil, mat, parent=None, n=40, seg=96, ey=1, cotes=0, bosse=0):
    """Forme tournée : profil [(rayon, z)...]."""
    C = _courbe(profil, n); th = np.linspace(0, 2*np.pi, seg, endpoint=False); k = 1+(bosse*np.cos(cotes*th) if cotes else 0)
    P = np.array([np.stack([np.cos(th)*r*k, np.sin(th)*r*ey*k, np.full(seg, z)], 1) for r, z in C]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    return _grille(P, mat, parent, 'tour', L)

def sphere(p, r, mat, parent=None, ech=(1, 1, 1), rot=(0, 0, 0)): return boule(p, r, mat, parent, ech, rot)

# ───────────── figurine fine ─────────────
def main(poignet, avant, P, parent, pose='douce', cote=1, haut=(0, 0, 1)):
    """Main à trois doigts et pouce. pose : douce, montre, plat, poing."""
    a = Vector(avant).normalized(); h = Vector(haut); lat = a.cross(h); lat = lat.normalized() if lat.length > .05 else Vector((1, 0, 0)); h = lat.cross(a).normalized(); w = Vector(poignet)
    o = sphere(w+a*.05, .066, P, parent, (1, 1, 1)); o.scale = (1, 1, .95)
    pli = {'douce': (.45, .5, .55), 'montre': (0, 1.55, 1.6), 'plat': (.08, .05, .1), 'poing': (1.5, 1.55, 1.6)}[pose]
    for k, pl in zip((-1, 0, 1), pli):
        ec = .1 if pose != 'plat' else .28; d = (a+lat*(-cote)*k*-ec).normalized(); b = w+a*.095+lat*k*cote*.04; lg = .1+(0.03 if k == 0 or (pose == 'montre' and k == -1) else 0)
        c, s = math.cos(pl), math.sin(pl); d2 = d*c-h*s; d3 = d*math.cos(pl*1.7)-h*math.sin(pl*1.7)
        boudin([b-a*.03, b, b+d2*lg*.5, b+d2*lg*.5+d3*lg*.5], [.03, .031, .029, .025], P, parent, 14, 14)
    ph = (lat*-cote+a*.7+h*(.15 if pose != 'plat' else .5)).normalized(); b = w+a*.03-lat*cote*.05
    boudin([b, b+ph*.05, b+ph*.09+a*.012], [.032, .03, .025], P, parent, 12, 14)

def tete_forme(P, parent, rose=(.86, .33, .25)):
    """Une seule surface : crâne rond, joues pleines, menton doux, pommettes rosées (couleur de sommet)."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, radius=.37); o = bpy.context.object; me = o.data
    ca = me.color_attributes.new('rose', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices):
        x, y, z = v.co; j = math.exp(-((z+.12)/.13)**2); v.co = (x*(1+.075*j), y*.92*(1+.03*j), z*(1 if z > 0 else .95))
        q = min(1, sum(math.exp(-((x-s*.235)**2+(y+.27)**2+(z+.075)**2)/.0058) for s in (-1, 1))); ca.data[i].color = (q, q, q, 1)
    o.data.materials.append(P); me.shade_smooth(); o.parent = parent; return o

def peau(c, rose='#d9705a'):
    m = fine('peau', c, None, (.42, .56), .05, 26, (1, 1, 1), .004, 0, .08, sss=.22); n, l = m.node_tree.nodes, m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    src = b.inputs['Base Color'].links[0].from_socket; at = n.new('ShaderNodeAttribute'); at.attribute_name = 'rose'; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .5
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = rgb(rose); l.new(at.outputs['Fac'], mu.inputs[0]); l.new(mu.outputs[0], mx.inputs[0]); l.new(src, mx.inputs[6]); l.new(mx.outputs[2], b.inputs['Base Color']); return m

def paupiere(c, r, ouv, P, t, ez):
    """Paupière du haut : calotte de peau qui descend. ouv 1 = grand ouvert, 0 = fermé."""
    seg, an = 32, 12; V = []
    for i in range(an+1):
        q = math.pi*i/an
        for j in range(seg+1): a = math.pi*j/seg; V.append((-r*math.cos(a), -r*math.sin(a)*math.sin(q)*.66, r*math.sin(a)*math.cos(q)))
    # q parcourt du haut vers le bas : on garde la partie au-dessus du bord de la paupière
    lim = math.pi*(.17+.76*(1-ouv)); V = []
    for i in range(an+1):
        q = lim*i/an
        for j in range(seg+1): a = math.pi*j/seg; V.append((c.x-r*math.cos(a), c.y-r*math.sin(a)*math.sin(q)*(.64+.34*min(1, (1-ouv)*1.6)), c.z+r*math.sin(a)*math.cos(q)*ez))
    F = [(i*(seg+1)+j, i*(seg+1)+j+1, (i+1)*(seg+1)+j+1, (i+1)*(seg+1)+j) for i in range(an) for j in range(seg)]
    o = _mesh('paupiere', V, F, P, t); s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = .008; s.offset = 1; return o

BOUCHES = {'ferme': (0, 0), 'a': (.062, .058), 'o': (.04, .05), 'e': (.075, .03), 'choc': (.05, .068), 'sourire': (.085, .042)}
def visage(t, P, C, regard=(0, 0), ouv=1, sourcils=(0, 0), bouche='ferme', pupille=1, coin=.012):
    BL = uni('oeil', '#f7f2ea', .08, vernis=1); N = uni('pupille', '#080605', .04, vernis=1); IR = fine('iris', '#3a1f0f', '#8a5228', (.05, .1), 0, 30, vernis=1); IRB = uni('irisb', '#1c0e06', .1); G = uni('glint', '#ffffff', .1, emission=4)
    sphere((0, -.362, -.05), .047, P, t, (1.15, .9, .9))
    for s in (-1, 1):
        ez = 1.08; c = Vector((s*.142, -.285, .05)); sphere(c, .118, BL, t, (1, .6, ez))
        d = Vector((regard[0]*.05, -.0525-.004, regard[1]*.05)); pr = .05*pupille; ry = .012*(abs(regard[0])+abs(regard[1]))
        d.y += ry; o = c+d
        sphere(o, pr*1.42, IRB, t, (1, .42, 1)); sphere(o+Vector((0, -.005, 0)), pr*1.3, IR, t, (1, .42, 1)); sphere(o+Vector((0, -.016, 0)), pr*.86, N, t, (1, .42, 1))
        sphere(o+Vector((-.024, -.041, .03)), .0145, G, t, (1, .5, 1)); sphere(o+Vector((.02, -.039, -.022)), .0065, G, t, (1, .5, 1))
        paupiere(c, .1225, ouv, P, t, ez)
        z, inc = .2+sourcils[0], sourcils[1]
        boudin([(s*.055, -.352, z-inc*.5), (s*.135, -.362, z+.028), (s*.232, -.312, z-.005+inc*.4)], [.013, .023, .009], C, t, 22, 14, .8)
    w, h = BOUCHES[bouche]; z = -.178; LE = uni('levre', '#b5564a', .4)
    face = lambda x, zz: -.352+.62*x*x+max(0, (-zz-.12))*.42
    if not w:
        boudin([(-.07, face(.07, z)+.004, z+coin), (0, face(0, z)-.001, z-coin*.4), (.07, face(.07, z)+.004, z+coin)], [.006, .0105, .006], uni('trait', '#5e241c', .5), t, 20, 12)
    else:
        BO = uni('bouche', '#3b0d0d', .5); L = uni('langue', '#d9655f', .35); D = uni('dents', '#fbf6ec', .2, vernis=.6); cs = 40; rr = []
        for j in range(cs):
            a = 2*math.pi*j/cs; x, y = math.cos(a)*w, math.sin(a)*h
            if bouche == 'sourire': y = (y*.18 if y > 0 else y)+.034*(x/w)**2
            elif bouche == 'a' and y > 0: y *= .5
            rr.append((x, z+y))
        V = [(0, face(0, z-.01)+.0, z-.01)]+[(x, face(x, q)-.004, q) for x, q in rr]; _mesh('trou', V, [(0, j+1, (j+1) % cs+1) for j in range(cs)], BO, t)
        boudin([(x, face(x, q)-.003, q) for x, q in rr+rr[:2]], .0065, LE, t, 70, 10, bout=False)
        if bouche != 'o':
            ht = h*(.02 if bouche == 'sourire' else .5 if bouche == 'a' else .8); cr = .02 if bouche == 'sourire' else 0; boudin([(-w*.62, face(w*.62, z)-.005, z+ht*.6+cr*.5), (0, face(0, z)-.007, z+ht*.62), (w*.62, face(w*.62, z)-.005, z+ht*.6+cr*.5)], [h*.12, h*.17, h*.12], D, t, 16, 10, .5)
        boudin([(-w*.4, face(w*.4, z-h*.6)-.004, z-h*.66), (0, face(0, z-h*.6)-.007, z-h*.55), (w*.4, face(w*.4, z-h*.6)-.004, z-h*.66)], [h*.14, h*.24, h*.14], L, t, 14, 10, .4)

def _sur(az, el, k=1.0):
    """Point sur le crâne. az : 0 = visage, pi = nuque. el : hauteur."""
    return np.array([math.sin(az)*math.cos(el)*.385*k, -math.cos(az)*math.cos(el)*.365*k+.02, math.sin(el)*.385*k+.02])
def cheveux(style, C, t):
    rnd = random.Random(5)
    def calotte(bas):  # fond, pour ne jamais voir la peau
        V, F = [], []; A, B = 72, 26
        for i in range(B+1):
            for j in range(A):
                az = 2*math.pi*j/A; f = bas(az); el = f+(math.pi/2-f)*i/B; V.append(_sur(az, el, .985))
        for i in range(B):
            for j in range(A): F.append((i*A+j, i*A+(j+1) % A, (i+1)*A+(j+1) % A, (i+1)*A+j))
        o = _mesh('calotte', V, F, C, t)
    lisse = lambda a, b, x: (lambda q: q*q*(3-2*q))(min(1, max(0, (x-a)/(b-a))))
    ligne = lambda az: .66-1.08*lisse(.95, 1.75, abs((az+math.pi) % (2*math.pi)-math.pi))
    if style == 'chignon': ligne = lambda az: .66-1.0*lisse(.95, 1.7, abs((az+math.pi) % (2*math.pi)-math.pi))-.16*lisse(2.3, 3.14, abs((az+math.pi) % (2*math.pi)-math.pi))
    calotte(ligne)
    if style == 'prof':
        for i in range(46):  # côtés et nuque : mèches courtes peignées vers l'arrière
            az = math.pi*(.36+1.28*i/45); b = ligne(az); k = rnd.uniform(.98, 1.03)
            s = 1 if az > math.pi else -1
            boudin([_sur(az, 1.02, k), _sur(az+.05*s, .55, k*1.03), _sur(az+.1*s, .12, k*1.02), _sur(az+.12*s, b+rnd.uniform(-.07, .06), k*.985)], [.03, .037, .032, .006], C, t, 20, 12, .7)
        for i in range(26):  # dessus : grande mèche balayée de gauche à droite
            u = i/25; x0 = -.27+.5*u; y0 = -.24-.075*math.sin(math.pi*u); v = rnd.uniform(-.02, .02); h = .1+.055*math.sin(math.pi*min(1, u*1.1))
            boudin([(x0-.03, y0+.06, .27), (x0+.0, y0-.02+v, .345+h*.55), (x0+.09, y0+.04+v, .36+h+v), (x0+.17, y0+.2, .355+h*.55), (x0*.9+.12, y0+.38, .33)], [.03, .046, .05, .04, .012], C, t, 30, 14, .75)
        for i in range(16):
            u = i/15; x0 = -.25+.48*u; boudin([(x0, -.12, .37), (x0+.04, .02, .405+rnd.uniform(-.01, .015)), (x0*1.05+.02, .2, .33), (x0*1.1, .3, .2)], [.035, .045, .042, .015], C, t, 22, 12, .7)
    elif style == 'boucles':
        i = n = 0
        while n < 175:
            h = 1-i/205*1.45; a = i*2.39996; i += 1
            if h < -.62: break
            el = math.asin(h); az = a % (2*math.pi); 
            if el < ligne(az)-.02: continue
            c = _sur(az, el, 1.04+rnd.uniform(-.02, .06)); nn = c/np.linalg.norm(c); u = np.cross(nn, [0, .3, 1]); u /= np.linalg.norm(u); v = np.cross(nn, u); q0 = rnd.uniform(0, 6.28); sg = rnd.choice((-1, 1)); R = rnd.uniform(.043, .062)
            P = []
            for k in range(12):
                q = q0+sg*k*.92; rr = R*(1-k/15); P.append(tuple(c+(u*math.cos(q)+v*math.sin(q))*rr+nn*(.004+.05*k/11)))
            boudin(P, [.012]+[.0195]*9+[.015, .009], C, t, 44, 10); n += 1
    elif style == 'chignon':
        bn = np.array([0, .17, .43])
        for i in range(74):
            az = 2*math.pi*i/74; b = ligne(az)+.02; e = (1.18-b); w = .1*math.sin(i*2.1)
            P = [_sur(az, b, .99), _sur(az+.02*w, b+e*.3, 1.03), _sur(az+.03*w, b+e*.68, 1.04)]; q = bn+np.array([math.sin(az)*.07, -math.cos(az)*.07, -.075]); P.append(q)
            boudin([tuple(p) for p in P], [.014, .025, .022, .012], C, t, 22, 10, .75)
        cb = bn+np.array([0, .02, .075]); sphere(tuple(cb), .15, C, t, (1, 1, .85))
        for k in range(9):  # mèches enroulées sur une boule
            P = []
            for i in range(18):
                u = i/17; q = k*2*math.pi/9+u*2.4; el = -.75+u*2.2; P.append((cb[0]+math.cos(q)*math.cos(el)*.158, cb[1]+math.sin(q)*math.cos(el)*.158, cb[2]+math.sin(el)*.14))
            boudin(P, [.02]+[.042]*13+[.036, .028, .018, .008], C, t, 44, 12, .7)
        E = maille('chouchou', '#f2c14e', (20, 40)); P = [(math.cos(a)*(.125+.014*math.cos(9*a)), .172+math.sin(a)*(.125+.014*math.cos(9*a)), .372+.008*math.sin(7*a)) for a in np.linspace(0, 2*math.pi, 60)]; boudin(P, .027, E, t, 120, 12, bout=False)
        for s in (-1, 1): boudin([_sur(s*.98, .3), _sur(s*1.08, .05, 1.03), _sur(s*1.05, -.2, 1.05), _sur(s*.98, -.36, 1.08)], [.01, .013, .011, .003], C, t, 20, 8)

def perso(pos, rot=0, taille=1, teint='#e9b98f', pull='#e8622a', pantalon='#3d405b', chev=('#2f1c13', '#6a4430'), style='prof', corps=1.45,
          main_d=(.4, -.2, .42), main_g=(-.4, -.2, .42), pose_d='douce', pose_g='douce', dir_d=None, dir_g=None, tete=(0, 0, 0), penche=0, lunettes=False, col=None, tete_pos=(0, 0, 0), **v):
    """Figurine complète. main_d est à droite de l'image quand elle nous fait face."""
    R = bpy.data.objects.new('perso', None); bpy.context.collection.objects.link(R); P = peau(teint); H = maille('pull', pull); B = fine('toile', pantalon, None, (.75, .9), .35, 60, (1, 1, .3), .004, .3); C = fine('cheveux', *chev, (.32, .5), .5, 7, (6, .6, 1), .006, .45, .12, coord='UV')
    S = fine('basket', '#efe8db', None, (.45, .6), .1, 14, ao=.4); G = fine('gomme', '#d9cfbd', None, (.6, .7), .1); z = corps/1.0
    b = bpy.data.objects.new('buste', None); bpy.context.collection.objects.link(b); b.parent = R; b.rotation_euler = (penche, 0, 0); hz = .38*z*.9
    for s in (-1, 1):
        boudin([(s*.125, .01, hz+.12), (s*.14, 0, hz*.6), (s*.145, 0, .13)], [.135, .118, .112], B, R, 26, 32); boudin([(s*.145+math.cos(a)*.113, math.sin(a)*.113, .125) for a in np.linspace(0, 6.283, 24)], .02, B, R, 40, 10, bout=False)
        o = boudin([(s*.15, .06, .075), (s*.155, -.06, .075), (s*.165, -.17, .06)], [.09, .1, .082], S, R, 20, 24); boudin([(s*.15, .075, .025), (s*.155, -.06, .025), (s*.165, -.185, .025)], [.1, .11, .092], G, R, 20, 24, .28)
        for k in range(3): boudin([(s*.155-.045, -.075-.035*k, .165-.013*k), (s*.155, -.08-.035*k, .176-.013*k), (s*.155+.045, -.075-.035*k, .165-.013*k)], .009, uni('lacet', '#ffffff', .6), R, 10, 8)
    top = .86*z; q = lambda k: hz+(top-hz)*k
    tour([(.2, q(-.01)), (.262, q(0)), (.272, q(.05)), (.272, q(.1))], H, b, 14, 160, .82, 40, .022)                    # bord côtelé
    tour([(.262, q(.09)), (.298, q(.16)), (.312, q(.32)), (.3, q(.52)), (.275, q(.7)), (.235, q(.85)), (.17, q(.95)), (.09, q(1.0))], H, b, 48, 96, .82)
    boudin([(math.cos(a)*.128, math.sin(a)*.112, q(.965)) for a in np.linspace(0, 6.283, 30)], .032, H, b, 60, 14, bout=False)
    if col: tour([(.135, q(.95)), (.125, q(1.02)), (.13, q(1.06))], uni('col', col, .7), b, 8, 60, .85)
    tour([(.095, q(.9)), (.09, q(1.12))], P, b, 6, 40)
    for m, d, ps, s in ((main_d, dir_d, pose_d, 1), (main_g, dir_g, pose_g, -1)):
        ep = Vector((s*.215, 0, q(.83))); m = Vector((m[0], m[1], m[2]*z)); L = (m-ep).length; mi = (ep+m)/2+Vector((s*.13, .07, -.1))*max(.15, 1.25-L*.9)
        av = (Vector(d) if d else (m-mi)).normalized(); f = m-av*.075
        boudin([(s*.12, 0, q(.86)), ep, mi, f], [.1, .108, .088, .072], H, b, 34, 32); boudin([f-av*.012, f+av*.045], [.073, .07], H, b, 10, 60, cotes=20); boudin([f, m+av*.02], [.045, .045], P, b, 6, 16); main(m, av, P, b, ps, s)
    t = bpy.data.objects.new('tete', None); bpy.context.collection.objects.link(t); t.parent = b; t.location = (tete_pos[0], tete_pos[1]-.01, top+.335+tete_pos[2]); t.rotation_euler = tete
    tete_forme(P, t); visage(t, P, C, **v)
    for s in (-1, 1): sphere((s*.385, .015, -.03), .075, P, t, (.5, .85, 1.1)); sphere((s*.405, -.005, -.03), .04, fine('oreille', '#d98f70', None, sss=.2), t, (.4, .8, 1.1))
    cheveux(style, C, t)
    if lunettes:
        M = uni('lunettes', '#141416', .18, vernis=1)
        for s in (-1, 1):
            bpy.ops.mesh.primitive_torus_add(major_radius=.148, minor_radius=.0145, major_segments=96, minor_segments=20, location=(s*.158, -.383, .05), rotation=(1.5708, 0, s*.14)); o = bpy.context.object; o.data.materials.append(M); o.data.shade_smooth(); o.parent = t
            boudin([(s*.3, -.35, .075), (s*.37, -.17, .07), (s*.4, .03, .05)], .011, M, t, 20, 12)
        boudin([(-.022, -.4, .075), (0, -.41, .085), (.022, -.4, .075)], .012, M, t, 12, 12)
    R.location = pos; R.rotation_euler = (0, 0, rot); R.scale = (taille,)*3; return R, t, b
