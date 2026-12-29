"""À ta place : briques 3D réutilisables (Blender / bpy, moteur Cycles).
Figurines modelées à la main, décors miniatures, lumière de cinéma.
Chaque série change de MATIERE et de palette ; la construction reste la même."""
import bpy, math, os
from mathutils import Vector, Matrix

def rgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c] + [1]

def vider():
    bpy.ops.wm.read_factory_settings(use_empty=True)

_m = {}
def matiere(nom, coul, rug=.6, relief=.25, grain=9, sss=0, metal=0, emission=0, vernis=0):
    """Matière PBR procédurale : relief (traces de doigts), rugosité, diffusion sous la surface."""
    m = bpy.data.materials.new(nom); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = rgb(coul)
    b.inputs['Roughness'].default_value = rug
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = vernis
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (.09, .04, .02)
    if emission:
        b.inputs['Emission Color'].default_value = rgb(coul)
        b.inputs['Emission Strength'].default_value = emission
    if relief:
        co = n.new('ShaderNodeTexCoord')
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = grain; t.inputs['Detail'].default_value = 5
        t.inputs['Distortion'].default_value = .6
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = relief; bu.inputs['Distance'].default_value = .035
        l.new(co.outputs['Object'], t.inputs['Vector']); l.new(t.outputs[0], bu.inputs['Height'])
        l.new(bu.outputs['Normal'], b.inputs['Normal'])
        # variation de teinte : jamais un aplat
        mx = n.new('ShaderNodeHueSaturation'); mx.inputs['Color'].default_value = rgb(coul)
        r = n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = .78; r.inputs['To Max'].default_value = 1.2
        l.new(t.outputs[0], r.inputs['Value']); l.new(r.outputs[0], mx.inputs['Value']); l.new(mx.outputs[0], b.inputs['Base Color'])
    return m

def bois(nom, c1, c2, echelle=3):
    m = matiere(nom, c1, .45, 0, vernis=.15); n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (echelle*6, echelle*.5, echelle*6)
    t = n.new('ShaderNodeTexNoise'); t.inputs['Detail'].default_value = 8; t.inputs['Scale'].default_value = 1.6
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = rgb(c1); r.color_ramp.elements[1].color = rgb(c2)
    r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .3; bu.inputs['Distance'].default_value = .02
    l.new(co.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs['Vector']); l.new(t.outputs[0], r.inputs[0])
    l.new(r.outputs[0], b.inputs['Base Color']); l.new(t.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    return m

def _fin(o, mat, parent=None, lisse=True):
    o.data.materials.append(mat)
    if lisse: o.data.shade_smooth()
    if parent: o.parent = parent
    return o

def boule(p, r, mat, parent=None, ech=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=28, radius=r, location=p, rotation=rot)
    o = bpy.context.object; o.scale = ech; return _fin(o, mat, parent)

def boite(p, t, mat, parent=None, arrondi=.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot)
    o = bpy.context.object; o.scale = t
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if arrondi:
        b = o.modifiers.new('a', 'BEVEL'); b.width = min(arrondi, min(t)*.45); b.segments = 4
    return _fin(o, mat, parent)

def tube(pts, r, mat, parent=None):
    """Boudin d'argile qui passe par des points (bras, jambe, bouche, sourcil). r = nombre ou liste."""
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 8; c.use_fill_caps = True
    s = c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = min(3, len(pts))
    for i, p in enumerate(pts):
        s.points[i].co = (*p, 1); s.points[i].radius = r[i] if isinstance(r, (list, tuple)) else r
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); c.materials.append(mat)
    if parent: o.parent = parent
    return o

def figurine(pos, rot=0, taille=1, peau='#8a5638', haut='#d99a2b', bas='#2f3a4a', cheveux='#1d1512', coiffe='boucles',
             regard=(0, 0), emotion='choc', main_d=(.42, -.38, .62), main_g=(-.46, -.12, .5), tete_rot=0, relief=.3, robe=False, corps=1.0, barbe=None):
    """Figurine d'environ 1,6 unité. main_d / main_g : position des mains. emotion : choc, triste, froid, calme, colere."""
    e = bpy.data.objects.new('figurine', None); bpy.context.collection.objects.link(e)
    racine = e; e = bpy.data.objects.new('corps', None); bpy.context.collection.objects.link(e); e.parent = racine; e.scale = (1, 1, corps)
    P = matiere('peau', peau, .5, relief*.6, 7, sss=.25); H = matiere('haut', haut, .8, relief, 14)
    B = matiere('bas', bas, .8, relief, 14); C = matiere('cheveux', cheveux, .55, relief*1.6, 16)
    BL = matiere('oeil', '#f4efe6', .12, 0, vernis=1); N = matiere('pupille', '#0d0a09', .05, 0, vernis=1)
    IR = matiere('iris', '#4a2c17', .1, 0, vernis=1); BO = matiere('bouche', '#4a1614', .4, 0); G = matiere('semelle', '#e8e0d2', .6, .2)
    if robe:
        c = tube([(0, 0, .03), (0, 0, .07), (0, 0, .35), (0, 0, .62), (0, 0, .8)], [.36, .385, .33, .27, .2], H, e); c.scale = (1, .8, 1)
        for s in (-1, 1): boule((s*.15, -.16, .05), .1, B, e, (1, 1.5, .55))
    else:
        for s in (-1, 1):
            tube([(s*.14, 0, .42), (s*.15, 0, .22), (s*.15, 0, .07)], [.13, .115, .11], B, e)
            boule((s*.155, -.06, .055), .125, G, e, (1, 1.5, .5))
    boule((0, 0, .58), .3, H, e, (1, .8, 1.05)); boule((0, 0, .74), .23, H, e, (1.05, .8, .7))
    for m, s in ((main_d, 1), (main_g, -1)):
        ep = Vector((s*.23, 0, .76)); m = Vector(m); mi = (ep+m)/2 + Vector((s*.1, .03, -.07))
        tube([ep, mi, m], [.1, .085, .08], H, e); boule(ep, .1, H, e); boule(m, .085, P, e, (1, 1, .95))
        for k in (-1, 0, 1): boule(m+Vector((k*.05, -.06, .02)), .036, P, e)
    t = bpy.data.objects.new('tete', None); bpy.context.collection.objects.link(t); t.parent = racine; t.location = (0, 0, .86*corps+.34); t.rotation_euler = (0, 0, tete_rot)
    boule((0, 0, 0), .37, P, t, (1, .92, 1.0)); boule((0, -.02, -.14), .3, P, t, (1.02, .92, .75))
    for s in (-1, 1): boule((s*.365, .02, -.03), .075, P, t, (.6, .9, 1.1))
    boule((0, -.355, -.055), .05, P, t, (1.1, .9, .85))
    # yeux : la signature. Grands, brillants, enfoncés dans l'argile.
    ouv = {'choc': 1.16, 'triste': .95, 'froid': .8, 'calme': 1, 'colere': .85}[emotion]
    for s in (-1, 1):
        c = Vector((s*.142, -.285, .05)); boule(c, .118, BL, t, (1, .6, ouv))
        d = Vector((regard[0]*.045, -.052, regard[1]*.045))
        pp = .045 if emotion == 'choc' else .056
        boule(c+d, pp*1.35, IR, t, (1, .5, 1)); boule(c+d+Vector((0, -.018, 0)), pp, N, t, (1, .5, 1))
        boule(c+d+Vector((-.02, -.045, .025)), .013, matiere('eclat', '#ffffff', .1, 0, emission=2), t)
        if emotion in ('froid', 'triste', 'colere'):
            boule(c+Vector((0, .004, .035)), .128, P, t, (1, .62, .72), (0, 0, 0)).location.z += .065
        q = {'choc': (.262, .215), 'triste': (.24, .17), 'froid': (.2, .185), 'calme': (.2, .2), 'colere': (.14, .21)}[emotion]
        tube([(s*.06, -.35, q[0]), (s*.14, -.36, sum(q)/2+.018), (s*.225, -.30, q[1])], [.017, .024, .015], C, t)
    if emotion == 'choc': boule((0, -.325, -.185), .042, BO, t, (.85, .45, 1.15))
    else:
        k = {'triste': -.03, 'froid': -.006, 'calme': .02, 'colere': -.02}[emotion]
        tube([(-.07, -.315, -.185+k), (0, -.335, -.185), (.07, -.315, -.185+k)], [.007, .012, .007], BO, t)
    if coiffe == 'boucles':
        for i in range(74):
            a = i*2.39996; h = 1-i/74*1.02; r = math.sqrt(max(0, 1-h*h)); x, y = r*math.cos(a), r*math.sin(a)
            if y < -.42 and h < .62: continue
            boule((x*.36, y*.34+.02, h*.36+.03), .078+.014*math.sin(i*5), C, t)
    elif coiffe == 'chignon':
        boule((0, .035, .06), .385, C, t, (1.0, .94, .98)).location.y += .05; boule((0, .16, .42), .15, C, t)
        for s in (-1, 1): boule((s*.2, -.2, .27), .15, C, t, (1.25, .55, .55), (0, s*.55, 0))
    elif coiffe == 'ras': boule((0, .045, .055), .375, C, t, (1.0, .92, .97))
    if barbe:
        BA = matiere('barbe', barbe, .8, relief*2, 20); boule((0, -.075, -.2), .27, BA, t, (1.08, .92, .6))
    racine.location = pos; racine.rotation_euler = (0, 0, rot); racine.scale = (taille,)*3
    return racine, t

def lampe(p, cible, puiss, coul, taille=.6, typ='AREA', angle=60, reflet=True):
    d = bpy.data.lights.new('l', typ); d.energy = puiss; d.color = rgb(coul)[:3]
    if typ == 'AREA': d.size = taille
    else: d.shadow_soft_size = taille
    if typ == 'SPOT': d.spot_size = math.radians(angle); d.spot_blend = .6
    o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = p
    o.rotation_euler = (Vector(cible)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.visible_glossy = reflet; return o

def brume(centre, taille, densite=.03):
    """Éclairage volumétrique : on voit les rayons."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=centre); o = bpy.context.object; o.scale = taille
    m = bpy.data.materials.new('brume'); m.use_nodes = True; n = m.node_tree.nodes; n.clear()
    s = n.new('ShaderNodeOutputMaterial'); v = n.new('ShaderNodeVolumeScatter'); v.inputs['Density'].default_value = densite; v.inputs['Anisotropy'].default_value = .5
    m.node_tree.links.new(v.outputs[0], s.inputs['Volume']); o.data.materials.append(m); return o

def camera(p, cible, focale=50, net=None, ouverture=1.8):
    c = bpy.data.cameras.new('c'); c.lens = focale; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    o.location = p; o.rotation_euler = (Vector(cible)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    c.dof.use_dof = True; c.dof.focus_distance = (Vector(net or cible)-Vector(p)).length; c.dof.aperture_fstop = ouverture
    bpy.context.scene.camera = o; return o

_GPU = None
def carte_graphique():
    """Active la carte graphique s'il y en a une (Colab : OptiX, sinon CUDA). Sinon processeur. RENDU=cpu force le processeur."""
    global _GPU
    if _GPU == '' or os.environ.get('RENDU') == 'cpu': return False
    try:
        p = bpy.context.preferences.addons['cycles'].preferences   # à refaire à chaque fois : vider() remet les préférences à zéro
        for t in ([_GPU] if _GPU else ['CUDA'] if os.environ.get('RENDU') == 'cuda' else ['OPTIX', 'CUDA']):
            try: p.compute_device_type = t; p.refresh_devices()
            except Exception: continue
            if any(d.type == t for d in p.devices):
                for d in p.devices: d.use = d.type == t
                if not _GPU: print('CARTE GRAPHIQUE', t, [d.name for d in p.devices if d.use], flush=True)
                _GPU = t; return True
        p.compute_device_type = 'NONE'
    except Exception as e: print('carte graphique indisponible :', e, flush=True)
    _GPU = ''; return False

def rendre(sortie, l=1080, h=1920, ech=64, fond='#05070c', exposition=0, rebonds=5):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; g = carte_graphique(); s.cycles.device = 'GPU' if g else 'CPU'; s.cycles.denoising_use_gpu = bool(g); s.cycles.samples = ech
    s.cycles.use_adaptive_sampling = True; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = rebonds; s.cycles.volume_bounces = 0; s.cycles.sample_clamp_indirect = 4
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = l, h, 100
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    bg = next(x for x in w.node_tree.nodes if x.type == 'BACKGROUND'); bg.inputs[0].default_value = rgb(fond)
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = exposition
    s.render.use_persistent_data = True; s.render.image_settings.file_format = 'PNG'; s.render.filepath = sortie
    bpy.ops.render.render(write_still=True)

def zone(objets, marge=.04):
    """Ne recalcule que la partie de l'image qui bouge (à composer sur l'image fixe du plan)."""
    from bpy_extras.object_utils import world_to_camera_view as v
    s = bpy.context.scene; bpy.context.view_layer.update(); xs, ys = [], []
    for o in objets:
        for e in [o, *o.children_recursive]:
            for c in getattr(e, 'bound_box', []) if e.type in ('MESH', 'CURVE') else []:
                q = v(s, s.camera, e.matrix_world @ Vector(c)); xs.append(q.x); ys.append(q.y)
    r = s.render; r.use_border = True; r.use_crop_to_border = False
    r.border_min_x, r.border_max_x = max(0, min(xs)-marge), min(1, max(xs)+marge); r.border_min_y, r.border_max_y = max(0, min(ys)-marge), min(1, max(ys)+marge)


# ======================================================================================
# SCULPTURE : volumes fondus les uns dans les autres, comme de l'argile pressée au pouce.
# On décrit une forme par une distance (SDF), on la transforme en un seul maillage lisse.
# ======================================================================================
import numpy as np, random, os, hashlib

def smin(a, b, k):
    h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(P, c, r):
    q = P-np.asarray(c, np.float32); r = np.asarray(r, np.float32)
    a = np.linalg.norm(q/r, axis=-1); b = np.linalg.norm(q/r**2, axis=-1)+1e-9
    return a*(a-1)/b
def cone(P, a, b, ra, rb, ey=1):
    """Capsule à rayon variable ; ey < 1 l'aplatit d'avant en arrière."""
    a = np.asarray(a, np.float32); b = np.asarray(b, np.float32); d = b-a; q = P-a
    t = np.clip((q@d)/(d@d+1e-9), 0, 1); v = q-t[:, None]*d
    if ey != 1: v = v*np.array([1, 1/ey, 1], np.float32)
    return np.linalg.norm(v, axis=-1)-(ra+(rb-ra)*t)
def ligne(P, pts, r, k=.012):
    r = r if isinstance(r, (list, tuple)) else [r]*len(pts); d = None
    for i in range(len(pts)-1):
        e = cone(P, pts[i], pts[i+1], r[i], r[i+1]); d = e if d is None else smin(d, e, k)
    return d
def bosses(P, amp=.004, f=9, graine=1):
    """Irrégularités du modelage à la main."""
    g = np.random.default_rng(graine); s = 0
    for i in range(6):
        v = g.normal(size=3); v /= np.linalg.norm(v); s = s+np.sin(P@(v*f*(1+.35*i)).astype(np.float32)+g.uniform(0, 6.3))/(1+.3*i)
    return amp*s/2.4

def maillage(nom, v, f, mat, parent=None, uv=None, lisse=True):
    me = bpy.data.meshes.new(nom); v = np.asarray(v, np.float32); f = np.asarray(f, np.int32); n = f.shape[1]
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, n, dtype=np.int32))
    if uv is not None: me.uv_layers.new(name='uv').data.foreach_set('uv', np.asarray(uv, np.float32)[f.ravel()].ravel())
    me.update(calc_edges=True); me.validate()
    if lisse: me.shade_smooth()
    o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o)
    if mat: me.materials.append(mat)
    if parent: o.parent = parent
    return o

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rendus', 'cache')
def sculpter(nom, sdf, mini, maxi, pas, mat, parent=None, uv=None):
    # cache disque : la clé est la forme elle-même, mesurée en 1500 points tirés au sort
    a, b = np.array(mini, np.float32), np.array(maxi, np.float32); S = a+(b-a)*np.random.default_rng(0).random((1500, 3), np.float32)
    h = hashlib.md5(np.round(sdf(S), 5).astype(np.float32).tobytes()+np.array([*a, *b, pas], np.float32).tobytes())
    if uv: h.update(np.round(uv(S), 3).astype(np.float32).tobytes())
    ch = os.path.join(CACHE, h.hexdigest()+'.npz')
    if os.path.exists(ch): z = np.load(ch); return maillage(nom, z['v'], z['f'], mat, parent, z['u'] if uv else None)
    from skimage.measure import marching_cubes
    mini, maxi = np.array(mini, np.float32), np.array(maxi, np.float32); n = np.ceil((maxi-mini)/pas).astype(int)+1
    # passe grossière puis fine : on n'évalue que près de la surface
    ax = [mini[i]+np.arange(n[i], dtype=np.float32)*pas for i in range(3)]; D = np.full(n, 1., np.float32); B = 12
    blocs = [(i, j, k) for i in range(0, n[0], B) for j in range(0, n[1], B) for k in range(0, n[2], B)]
    C = np.array([[ax[q][min(b[q]+B//2, n[q]-1)] for q in range(3)] for b in blocs], np.float32); dc = sdf(C)
    ray = B*pas*1.6
    for b, d in zip(blocs, dc):
        s = tuple(slice(b[q], min(b[q]+B, n[q])) for q in range(3))
        if abs(d) > ray: D[s] = np.sign(d); continue
        g = np.stack(np.meshgrid(*[ax[q][s[q]] for q in range(3)], indexing='ij'), -1); D[s] = sdf(g.reshape(-1, 3)).reshape(g.shape[:3])
    v, f, _, _ = marching_cubes(D, 0, spacing=(pas,)*3); v = v.astype(np.float32)+mini
    f = f[:, ::-1]; u = uv(v) if uv else None
    os.makedirs(CACHE, exist_ok=True); np.savez(ch+f'.{os.getpid()}.npz', v=v, f=f, u=0 if u is None else u); os.replace(ch+f'.{os.getpid()}.npz', ch)
    return maillage(nom, v, f, mat, parent, u)

def balayage(nom, pts, rayons, mat, parent=None, cotes=12, cannelures=0, prof=0, tours=1):
    """Boudin qui suit des points, avec bouts arrondis (mèche, lacet, couture)."""
    P = np.array(pts, float); n = len(P); R = np.array(rayons if isinstance(rayons, (list, tuple, np.ndarray)) else [rayons]*n, float)
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]+1e-9
    u = np.cross(T[0], [0, 0, 1.]); u = u if np.linalg.norm(u) > .05 else np.cross(T[0], [0, 1., 0]); V = []
    for i in range(n):
        u = u-T[i]*(u@T[i]); u /= np.linalg.norm(u)+1e-9; w = np.cross(T[i], u); a = np.arange(cotes)*2*np.pi/cotes
        r = R[i]*(1+prof*np.cos(cannelures*a)) if cannelures else R[i]
        V.append(P[i]+(np.cos(a)*r)[:, None]*u+(np.sin(a)*r)[:, None]*w)
    V = np.concatenate([[P[0]-T[0]*R[0]*.6], *V, [P[-1]+T[-1]*R[-1]*.6]]); F = []
    for i in range(n-1):
        for j in range(cotes): a = 1+i*cotes+j; b = 1+i*cotes+(j+1) % cotes; F += [[a, b, b+cotes], [a, b+cotes, a+cotes]]
    for j in range(cotes): F += [[0, 1+(j+1) % cotes, 1+j], [len(V)-1, 1+(n-1)*cotes+j, 1+(n-1)*cotes+(j+1) % cotes]]
    return maillage(nom, V, F, mat, parent)

def lisser_pts(pts, n=24):
    """Courbe douce (Catmull-Rom) qui passe par les points."""
    p = np.array(pts, float); p = np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]]); o = []
    for x in np.linspace(0, len(p)-3-1e-6, n):
        i = int(x); t = x-i; a, b, c, d = p[i:i+4]
        o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)

def bord_cote(nom, c, axe, r, epais, haut, n, mat, parent=None, ex=1, ey=1):
    """Bord-côte tricoté (col, poignet, bas de pull)."""
    A, M = n*10 or 96, 20; axe = Vector(axe).normalized(); q = Vector((0, 0, 1)).rotation_difference(axe).to_matrix(); V = []; F = []
    for i in range(A):
        a = i*2*math.pi/A; e = epais*(1+.32*math.cos(n*a))
        for j in range(M):
            b = j*2*math.pi/M; R = r+e*math.cos(b); V.append(q@Vector((R*math.cos(a)*ex, R*math.sin(a)*ey, haut*math.sin(b)))+Vector(c))
            F.append([i*M+j, ((i+1) % A)*M+j, ((i+1) % A)*M+(j+1) % M, i*M+(j+1) % M])
    return maillage(nom, V, F, mat, parent)

# --- Matières fines ------------------------------------------------------------------
class _N:
    """Petit assistant pour écrire des nœuds sans se perdre."""
    def __init__(s, nom):
        s.m = bpy.data.materials.new(nom); s.m.use_nodes = True; s.n, s.l = s.m.node_tree.nodes, s.m.node_tree.links
        s.b = next(x for x in s.n if x.type == 'BSDF_PRINCIPLED'); s.co = s.n.new('ShaderNodeTexCoord')
    def brancher(s, v, e):
        if isinstance(v, bpy.types.NodeSocket): s.l.new(v, e)
        elif v is not None: e.default_value = v
    def math(s, op, a, b=None, c=None, borne=False):
        k = s.n.new('ShaderNodeMath'); k.operation = op; k.use_clamp = borne
        for i, v in enumerate((a, b, c)): s.brancher(v, k.inputs[i])
        return k.outputs[0]
    def bruit(s, ech, det=4, dist=0, vec=None, rug=.5):
        k = s.n.new('ShaderNodeTexNoise'); k.inputs['Scale'].default_value = ech; k.inputs['Detail'].default_value = det
        k.inputs['Distortion'].default_value = dist; k.inputs['Roughness'].default_value = rug; s.l.new(vec or s.co.outputs['Object'], k.inputs['Vector']); return k.outputs[0]
    def rampe(s, f, pts, mode='LINEAR'):
        k = s.n.new('ShaderNodeValToRGB'); k.color_ramp.interpolation = mode; e = k.color_ramp.elements
        while len(e) < len(pts): e.new(.5)
        for q, (p, c) in zip(e, pts): q.position = p
        for q, (p, c) in zip(e, pts): q.color = rgb(c) if isinstance(c, str) else (c, c, c, 1)
        s.l.new(f, k.inputs[0]); return k.outputs[0]
    def mel(s, f, a, b, mode='MIX'):
        k = s.n.new('ShaderNodeMix'); k.data_type = 'RGBA'; k.blend_type = mode; c = [i for i in k.inputs if i.enabled]
        for v, e in zip((f, a, b), c): s.brancher(rgb(v) if isinstance(v, str) else v, e)
        return next(o for o in k.outputs if o.enabled)
    def relief(s, h, force, dist, avant=None):
        k = s.n.new('ShaderNodeBump'); k.inputs['Strength'].default_value = force; k.inputs['Distance'].default_value = dist
        s.l.new(h, k.inputs['Height'])
        if avant: s.l.new(avant, k.inputs['Normal'])
        return k.outputs[0]

def argile(nom, coul, rug=.52, empreintes=1., sss=.12, maille=None, usure=None, ombre=None, vernis=0.):
    """Argile : bosses larges, empreintes de doigts par plaques, grain fin, teinte jamais uniforme."""
    N = _N(nom); b = N.b
    large = N.bruit(4.5, 1); moyen = N.bruit(15, 2, .3); fin = N.bruit(150, 1)
    v = N.n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 5.5; mp = N.n.new('ShaderNodeVectorMath'); mp.operation = 'ADD'
    nb = N.n.new('ShaderNodeTexNoise'); nb.inputs['Scale'].default_value = 9; N.l.new(N.co.outputs['Object'], nb.inputs['Vector'])
    ec = N.n.new('ShaderNodeVectorMath'); ec.operation = 'SCALE'; ec.inputs['Scale'].default_value = .11; N.l.new(nb.outputs[1], ec.inputs[0])
    N.l.new(N.co.outputs['Object'], mp.inputs[0]); N.l.new(ec.outputs[0], mp.inputs[1]); N.l.new(mp.outputs[0], v.inputs['Vector'])
    cretes = N.math('SINE', N.math('MULTIPLY', v.outputs['Distance'], 190))
    plaque = N.rampe(N.bruit(6.2, 1), [(.54, 0.), (.68, 1.)])
    n1 = N.relief(moyen, .34, .012); n2 = N.relief(N.math('MULTIPLY', cretes, plaque), .17*empreintes, .0011, n1); nor = N.relief(fin, .22, .0016, n2)
    c1 = N.n.new('ShaderNodeHueSaturation'); c1.inputs['Color'].default_value = rgb(coul)
    k = N.n.new('ShaderNodeMapRange'); k.inputs['From Min'].default_value = .3; k.inputs['From Max'].default_value = .7; k.inputs['To Min'].default_value = .78; k.inputs['To Max'].default_value = 1.16
    N.l.new(N.math('ADD', N.math('MULTIPLY', large, .6), N.math('MULTIPLY', moyen, .4)), k.inputs['Value']); N.l.new(k.outputs[0], c1.inputs['Value'])
    kk = N.n.new('ShaderNodeMapRange'); kk.inputs['To Min'].default_value = .485; kk.inputs['To Max'].default_value = .515; N.l.new(large, kk.inputs['Value']); N.l.new(kk.outputs[0], c1.inputs['Hue'])
    col = c1.outputs[0]
    if maille:
        im = N.n.new('ShaderNodeTexImage'); im.image = maille; im.interpolation = 'Cubic'; N.l.new(N.co.outputs['UV'], im.inputs['Vector'])
        nor = N.relief(im.outputs[0], .85, .011, nor); col = N.mel(N.math('SUBTRACT', 1., im.outputs[0]), col, N.mel(1., col, ombre or '#b59a80', 'MULTIPLY'))
    # creux plus sombres, arêtes plus claires (peinture usée)
    g = N.n.new('ShaderNodeNewGeometry'); po = N.rampe(g.outputs['Pointiness'], [(.44, .62), (.5, 1.), (.56, 1.)]); col = N.mel(1., col, po, 'MULTIPLY')
    N.l.new(col, b.inputs['Base Color']); N.l.new(nor, b.inputs['Normal'])
    r = N.n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rug-.14; r.inputs['To Max'].default_value = rug+.16; N.l.new(moyen, r.inputs['Value']); N.l.new(r.outputs[0], b.inputs['Roughness'])
    b.inputs['Specular IOR Level'].default_value = .42; b.inputs['Coat Weight'].default_value = vernis
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .42, .25); b.inputs['Subsurface Scale'].default_value = .035
    return N.m

def image_maille(t=96):
    """Une maille de tricot en V, calculée (tuile répétable)."""
    if 'maille' in bpy.data.images: return bpy.data.images['maille']
    y, x = np.mgrid[0:t, 0:t]/t; h = np.zeros((t, t))
    for s in (-1, 1):
        for dy in (-1, 0, 1):
            cx = .5+s*.245; u = (x-cx); w = (y-.5-dy)-s*u*.95; h = np.maximum(h, np.clip(1-(np.abs(u)/.27)**2.4-(np.abs(w)/.52)**2.6, 0, 1)**.5)
    im = bpy.data.images.new('maille', t, t, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(np.stack([h, h, h, np.ones_like(h)], -1).astype(np.float32).ravel()); im.pack(); return im

def mat_oeil(nom, iris='#5a3014', iris2='#a8662c', a_iris=.58, a_pup=.33):
    """Œil de verre : pupille, iris strié, anneau sombre, blanc légèrement chaud, vernis épais."""
    N = _N(nom); s = N.n.new('ShaderNodeSeparateXYZ'); vn = N.n.new('ShaderNodeVectorMath'); vn.operation = 'NORMALIZE'
    N.l.new(N.co.outputs['Object'], vn.inputs[0]); N.l.new(vn.outputs[0], s.inputs[0])
    a = N.math('ARCCOSINE', N.math('MULTIPLY', s.outputs[1], -1.)); th = N.math('ARCTAN2', s.outputs[2], s.outputs[0])
    c = N.n.new('ShaderNodeCombineXYZ'); N.l.new(N.math('MULTIPLY', th, 5.), c.inputs[0]); N.l.new(N.math('MULTIPLY', a, 1.6), c.inputs[1])
    st = N.bruit(2.6, 4, 0, c.outputs[0]); u = N.math('DIVIDE', a, a_iris)
    ir = N.mel(N.rampe(st, [(.36, 0.), (.66, 1.)]), iris, iris2)
    ir = N.mel(1., ir, N.rampe(u, [(0, .5), (a_pup/a_iris, .55), (.8, 1.3), (.9, .75), (.985, .08)]), 'MULTIPLY')
    blanc = N.mel(N.rampe(N.bruit(5, 5, 1.5), [(.45, 0.), (.75, .5)]), '#f1e9dc', '#dcc6b4')
    col = N.mel(N.rampe(u, [(.96, 0.), (1.0, 1.)]), ir, blanc) ; col = N.mel(N.rampe(a, [(a_pup-.02, 0.), (a_pup, 1.)]), '#020203', col)
    b = N.b; N.l.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .3; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .02
    b.inputs['Subsurface Weight'].default_value = .08; b.inputs['Subsurface Scale'].default_value = .02
    return N.m

# --- Personnages sculptés -------------------------------------------------------------
def vide(nom, p=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    o = bpy.data.objects.new(nom, None); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot
    if parent: o.parent = parent
    return o

def oter(objs):
    for o in objs:
        d = o.data; bpy.data.objects.remove(o, do_unlink=True)
        if d is not None and d.users == 0 and isinstance(d, bpy.types.Mesh): bpy.data.meshes.remove(d)

CRANE_C, CRANE_R = np.array([0, .03, .07]), np.array([.37, .35, .355])
OEIL = (.152, -.228, .045); R_OEIL = .12
def _crane(d, off=0):
    d = np.array(d, float); d /= np.linalg.norm(d); return CRANE_C+d*((1/np.linalg.norm(d/(CRANE_R+off))))

class Perso:
    """Personnage d'argile articulé : tête de remplacement par bouche, paupières, regard, sourcils, bras (IK) et mains."""
    def __init__(s, pos=(0, 0, 0), rot=0, peau='#7a4c36', levres='#5f2f2b', haut='#d1922a', bas='#2c3f5e', cheveux='#1b1412', coiffe='boucles', robe=False, age=0, iris=('#4a2610', '#a4622a'), pas=.0065, taille=1, h_tete=1.36, jambes=True, graine=3, tete=True, pupille=.33, tricot=True, assis=0):
        s.r = vide('perso', pos, rot=(0, 0, rot)); s.r.scale = (taille,)*3; s.age, s.pas, s.robe, s.graine = age, pas, robe, graine
        s.t = vide('tete', (0, -.01, h_tete), s.r); s.P = argile('peau', peau, .5, 1, .2); s.L = argile('levres', levres, .42, .4, .2)
        s.H = argile('haut', haut, .72, .15, 0, maille=None if robe or not tricot else image_maille()); s.Hc = argile('cotes', haut, .7, .3, 0); s.B = argile('bas', bas, .75, .7, 0)
        s.C = [argile('chev%d' % i, c, 0.62, .25, 0) for i, c in enumerate([cheveux, _teinte(cheveux, 1.25), _teinte(cheveux, .75)])]
        s.SO = argile('sourcil', _teinte(cheveux, .9), .55, .2, 0); s.creme = argile('creme', '#d9cbb0', .65, .6, 0); s.dedans = argile('gorge', '#2a0b0c', .35, 0, .1); s.dents = argile('dents', '#e9dfce', .3, 0, .2)
        s.ONG = argile('ongles', _teinte(peau, 1.5), .3, 0, .2, vernis=.4); s.oeil_m = mat_oeil('oeil', *iris, a_iris=.58+max(0, pupille-.33)*.7, a_pup=pupille)
        s.tetes = {}; s.yeux = []; s.mob = {}
        if not tete: return
        for c in (-1, 1):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, radius=R_OEIL); o = bpy.context.object; o.parent = s.t; o.location = (c*OEIL[0], OEIL[1], OEIL[2]); _fin(o, s.oeil_m); s.yeux.append(o)
        s.coiffer(coiffe); s.regard(0, 0); s.paupieres(); s.sourcils(); s.bouche('neutre')
        if robe: s.corps_robe()
        elif jambes: s.jambes(avance=assis)
    # tête --------------------------------------------------------------------------
    def sdf_tete(s, bouche='neutre'):
        age = s.age; rides = []
        def f(P):
            A = P*np.array([1, 1, 1], np.float32); Q = A.copy(); Q[:, 0] = np.abs(Q[:, 0])
            d = ell(P, CRANE_C, CRANE_R); d = smin(d, ell(P, (0, -.035, -.165), (.255, .25, .205)), .13)
            d = smin(d, ell(Q, (.165, -.185, -.13), (.13, .12, .11)), .11)                       # joues
            d = smin(d, ell(P, (0, -.215, -.325), (.075, .06, .045)), .1)                        # menton
            d = smin(d, cone(Q, (0, -.285, .19), (.235, -.22, .185), .032, .03), .08)               # arcade
            d = smax(d, -(np.linalg.norm(Q-np.array(OEIL, np.float32), axis=-1)-(R_OEIL+.004)), .035) # orbites
            n = ligne(P, [(0, -.31, .03), (0, -.342, -.03), (0, -.366, -.07)], [.014, .025, .037]); n = smin(n, ell(Q, (.034, -.335, -.077), (.024, .028, .021)), .02)
            n = smax(n, -ell(Q, (.016, -.35, -.102), (.01, .016, .011)), .008); d = smin(d, n, .035)
            o = smax(ell(Q, (.375, .045, -.015), (.034, .068, .098)), -ell(Q, (.405, .02, -.005), (.026, .038, .062)), .015); d = smin(d, o, .022) # oreilles
            d = smin(d, cone(P, (0, .04, -.25), (0, .03, -.5), .115, .12), .05)
            z = {'neutre': -.215, 'o': -.222, 'pince': -.215, 'triste': -.215, 'parle': -.218}[bouche]
            y0 = -.292
            if bouche in ('o', 'parle'):
                rx, rz = (.036, .041) if bouche == 'o' else (.05, .024)
                q = np.stack([P[:, 0]/rx, (P[:, 2]-z)/rz], -1); m = np.linalg.norm(q, axis=-1); an = np.sqrt(((m-1.12)*(rx+rz)/2)**2+(P[:, 1]-y0+.012)**2)-.0125
                d = smin(d, an, .022); d = smax(d, -ell(P, (0, y0-.02, z), (rx, .1, rz)), .012)
            else:
                c = {'neutre': 0, 'pince': .012, 'triste': .02}[bouche]; l = .055 if age else .074; g_ = 1 if age else .72
                pt = [(-l, y0+.012, z-c), (-l*.5, y0-.005, z+.002), (0, y0-.008, z+.004), (l*.5, y0-.005, z+.002), (l, y0+.012, z-c)]
                ep = (.0135 if bouche != 'pince' else .009)*(1 if age else .8)
                d = smin(d, ligne(P, [(x, y, w+.013*g_) for x, y, w in pt], [.004, ep, ep, ep, .004]), .022); d = smin(d, ligne(P, [(x*.8, y-.002, w-.014*g_) for x, y, w in pt], [.004, ep*1.2, ep*1.25, ep*1.2, .004]), .022)
                d = smax(d, -ligne(P, pt, .0035), .006)
            if age:   # rides creusées à l'ébauchoir : cernes, sillons, front
                for pts, e in rides: d = d+e*np.exp(-(np.maximum(ligne(Q, pts, 0, .002), 0)/.0085)**2)
            return d+bosses(P, .0022, 8, s.graine)
        if age:
            def pose(l):
                q = np.array([(x, -.45, z) for x, z in l], np.float32)
                for _ in range(50): q[:, 1] += f(q)*.75
                return [tuple(v) for v in lisser_pts(q, 9).astype(np.float32)]
            traits = [([(.062, -.085), (.092, -.13), (.1, -.185)], .0042), ([(.05, -.05), (.12, -.098), (.2, -.085)], .0035), ([(0, .235), (.08, .242), (.16, .232)], .003), ([(0, .268), (.07, .274), (.13, .266)], .002), ([(.02, .17), (.022, .2)], .003)]
            rides = [(pose(l), e) for l, e in traits]
        return f
    def bouche(s, b):
        if b not in s.tetes:
            s.tetes[b] = [sculpter('tete_'+b, s.sdf_tete(b), (-.46, -.47, -.52), (.46, .43, .47), s.pas, s.P, s.t)]
            if b in ('o', 'parle'):
                z, rx, rz = (-.222, .036, .041) if b == 'o' else (-.218, .05, .024)
                s.tetes[b] += [boule((0, -.222, z), .05, s.dedans, s.t, (rx*1.25/.05, .5, rz*1.25/.05)), boule((0, -.262, z+rz*.86), .03, s.dents, s.t, (rx/.036, .5, .5)), boule((0, -.258, z-rz*.8), .03, s.L, s.t, (rx/.042, .8, .5))]
        for k, l in s.tetes.items():
            for o in l: o.hide_render = o.hide_viewport = k != b
    def regard(s, x=0, z=0, conv=0):
        """x > 0 : vers la droite de l'image ; z > 0 : vers le haut (en radians)."""
        for c, o in zip((-1, 1), s.yeux): o.rotation_euler = (-z, 0, x-c*conv)
        s._reg = (x, z)
    def paupieres(s, haut=.75, bas=.62, incl=0, incl_bas=0):
        """Angles (rad) du bord des paupières ; haut = -.55 ferme l'œil. incl > 0 : triste ; < 0 : dur."""
        oter(s.mob.pop('paup', [])); L = []; nb, na = 40, 22; R = R_OEIL+.0075
        for c in (-1, 1):
            C = np.array([c*OEIL[0], OEIL[1], OEIL[2]])
            for sg, a0, inc in ((1, haut, incl), (-1, bas, incl_bas)):
                be = np.linspace(-np.pi/2, np.pi/2, nb); V = []; bord = []
                for b in be:
                    deb = sg*a0-inc*np.sin(b)*c; fin = sg*2.2
                    for i in range(na):
                        a = deb+(fin-deb)*i/(na-1); V.append(C+R*np.array([np.sin(b), -np.cos(b)*np.cos(a), np.cos(b)*np.sin(a)]))
                    bord.append(C+(R-.001)*np.array([np.sin(b), -np.cos(b)*np.cos(deb), np.cos(b)*np.sin(deb)]))
                F = [[i*na+j, (i+1)*na+j, (i+1)*na+j+1, i*na+j+1] for i in range(nb-1) for j in range(na-1)]
                o = maillage('paup', V, F, s.P, s.t); m = o.modifiers.new('e', 'SOLIDIFY'); m.thickness = .012; m.offset = 0; L.append(o)
                L.append(balayage('bord', bord[1:-1], [.0095*(.55+.45*math.sin(math.pi*(i+1)/(nb-1))) for i in range(nb-2)], s.P, s.t))
        s.mob['paup'] = L; s._pau = (haut, bas, incl)
    def surface(s, x, z, sortie=0):
        P = np.array([[x, -.6, z]], np.float32); f = s.sdf_tete('neutre')
        for _ in range(40): P[0, 1] += float(f(P)[0])*.8
        return np.array([x, P[0, 1]-sortie, z])
    def sourcils(s, mont=0., incl=0., fronce=0.):
        """mont : hauteur ; incl > 0 : intérieur relevé (peur, tristesse) ; < 0 : colère."""
        oter(s.mob.pop('sour', [])); L = []
        for c in (-1, 1):
            x = [.062-fronce, .115-fronce*.6, .175, .235, .275]; z = [.2+incl*.09, .222+incl*.035, .228-incl*.01, .208-incl*.04, .175-incl*.06]
            p = lisser_pts([s.surface(c*a, b+mont, .008) for a, b in zip(x, z)], 22); rr = np.interp(np.linspace(0, 1, 22), [0, .12, .5, .85, 1], [.013, .02, .021, .013, .005])
            L.append(balayage('sourcil', p, rr*(.8 if s.age else 1), s.SO, s.t, 28, 7, .12))
        s.mob['sour'] = L
    def coiffer(s, c):
        g = random.Random(5)
        if c == 'boucles':
            f = lambda P: smax(smax(ell(P, CRANE_C+np.array([0, .012, .012]), CRANE_R+.012), -(P[:, 2]-.215+np.clip(P[:, 1]+.05, 0, .5)*1.35), .03), -(P[:, 1]+.33), .02)+bosses(P, .006, 20, 8)
            sculpter('calotte', f, (-.42, -.42, -.32), (.42, .44, .47), .012, s.C[2], s.t); mod = []
            for v in range(9):
                tours = g.uniform(1.9, 2.7); n = 40; h = g.uniform(.03, .062); R = g.uniform(.04, .052); sg = g.choice((-1, 1)); pts = []; ra = []
                for i in range(n):
                    t = i/(n-1); a = sg*t*tours*2*math.pi; r = R*(1-.72*t**1.2); pts.append((r*math.cos(a), r*math.sin(a), h*t**.9)); ra.append(.0185*(.55+.45*min(1, t*8))*(1-.35*t))
                o = balayage('boucle', pts, ra, s.C[v % 3], None, 10); mod.append(o.data); bpy.data.objects.remove(o)
            N = 430
            for i in range(N):
                a = i*2.39996; h = 1-i/N*1.42; r = math.sqrt(max(0, 1-h*h)); d = Vector((r*math.cos(a), r*math.sin(a), h)); d = (d+Vector([g.uniform(-.05, .05) for _ in '123'])).normalized()
                p = Vector(_crane(d, .018+g.uniform(0, .022)))
                lim = .262+.02*math.sin(9*p.x) if p.y < -.05 else .262-(p.y+.05)*1.55
                if p.z < lim: continue
                o = bpy.data.objects.new('b', g.choice(mod)); bpy.context.collection.objects.link(o); o.parent = s.t; o.location = p
                dn = (d+Vector([g.uniform(-.42, .42) for _ in '123'])).normalized(); q = dn.to_track_quat('Z', 'Y'); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q; o.scale = (g.uniform(.72, 1.12),)*3
        elif c == 'chignon':
            nais = lambda a: .98-.95*np.cos(a)**2-np.where(np.sin(a) > 0, .55*np.sin(a), 0)   # ligne de naissance des cheveux
            def f(P):
                q = (P-CRANE_C.astype(np.float32))/CRANE_R.astype(np.float32); h = np.linalg.norm(q[:, :2], axis=-1); a = np.arctan2(q[:, 1], q[:, 0])
                return smax(ell(P, CRANE_C+np.array([0, .008, .006]), CRANE_R+.007), (h*(nais(a)+.07)-q[:, 2])*.22, .012)
            sculpter('calotte', f, (-.42, -.42, -.32), (.42, .44, .47), .011, s.C[2], s.t); ch = np.array([0, .13, .45])
            for i in range(150):
                a = -math.pi*.5+(i+.5)/150*2*math.pi+g.uniform(-.012, .012)
                dep = np.array([math.cos(a), math.sin(a), float(nais(a))+g.uniform(-.07, .06)])*CRANE_R; arr = ch-CRANE_C; arr = arr/np.linalg.norm(arr); de = dep/np.linalg.norm(dep); pts = []
                for t in np.linspace(0, 1, 18):
                    d = de*(1-t)+arr*t; pts.append(_crane(d, -.006+.034*min(1, t*4)+.012*t))
                rr = np.interp(np.linspace(0, 1, 18), [0, .1, .6, 1], [.003, .0135, .0145, .011])*g.uniform(.8, 1.35); balayage('meche', pts, rr, s.C[g.choice((0, 0, 1, 2))], s.t, 12, 3, .12)
            for i in range(11):    # chignon enroulé
                ax = Vector((g.uniform(-1, 1), g.uniform(-.6, .6), g.uniform(.4, 1))).normalized(); q = ax.to_track_quat('Z', 'Y'); R = .092+g.uniform(-.006, .012)
                balayage('ch', [ch+np.array([0, 0, .075])+np.array(q@Vector((R*math.cos(t), R*math.sin(t), .05*math.sin(t*2+i)))) for t in np.linspace(0, 5.6, 34)], .029, s.C[i % 3], s.t, 12, 3, .12)
            boule(tuple(ch+np.array([0, 0, .075])), .1, s.C[2], s.t)
            for c0, y in ((-1, -.13), (1, -.09)):   # mèches échappées
                balayage('folle', lisser_pts([(c0*.33, y, .22), (c0*.392, y-.05, .1), (c0*.385, y-.07, -.03), (c0*.36, y-.09, -.12)], 18), np.linspace(.013, .004, 18), s.C[1], s.t)
            for c0 in (-1, 1): boule((c0*.392, .015, -.125), .021, matiere('or', '#d9a441', .22, .05, metal=1), s.t)
        elif c == 'ras':
            m = argile('ras', '#1c1614', .85, 0, 0); f = lambda P: smax(ell(P, CRANE_C+np.array([0, .008, .006]), CRANE_R+.007), -(P[:, 2]-.245+np.clip(P[:, 1]+.12, 0, .5)*1.2+.012*np.sin(P[:, 0]*30)), .012)+bosses(P, .0022, 130, 4)
            sculpter('ras', f, (-.42, -.42, -.32), (.42, .44, .47), .006, m, s.t)
    # corps -------------------------------------------------------------------------
    EP = (.205, 0, .885)
    def bras(s, d=((.33, -.06, .5), (0, 0, -1), (-1, 0, 0), 'repos'), g=((-.33, -.06, .5), (0, 0, -1), (1, 0, 0), 'repos'), coude=((.4, .35, -.3), (-.4, .35, -.3)), pas=None, l=.235):
        """Chaque main : (poignet, direction des doigts, direction de la paume, pose). Le coude est trouvé tout seul."""
        oter(s.mob.pop('corps', [])); L = []; pas = pas or s.pas*1.15; seg = []
        for c, m, cd in ((1, d, coude[0]), (-1, g, coude[1])):
            a = Vector((c*s.EP[0], s.EP[1], s.EP[2])); w = Vector(m[0]); v = w-a; n = v.length; ll = max(l, n/2*1.004); h = math.sqrt(max(0, ll*ll-n*n/4))
            p = Vector(cd); p = (p-v*(p.dot(v)/v.dot(v))).normalized(); e = (a+w)/2+p*h; seg.append((a, e, w, c)); L += s.main(w, m[1], m[2], m[3], c)
            ax = (w-e).normalized(); L.append(bord_cote('poignet', w-ax*.012, ax, .052, .018, .036, 13 if not s.robe else 0, s.Hc if not s.robe else s.creme, s.r))
        SEG = [(np.array(a, np.float32), np.array(b, np.float32)) for q in seg for a, b in ((q[0], q[1]), (q[1], q[2]))]
        def manches(P):
            r = None
            for (a, e, w, c) in seg:
                m = smin(cone(P, a, e, .108, .088), cone(P, e, w, .09, .066), .03)
                q = P-np.array(e, np.float32); di = np.linalg.norm(q, axis=-1); ax = np.array((Vector(w)-Vector(a)).normalized(), np.float32)
                m = m+.0055*np.sin((q@ax)*95+1.3*np.sin(P[:, 0]*22))*np.exp(-(di/.1)**2); w2 = P-np.array(w, np.float32); m = m+.005*np.sin((w2@ax)*105)*np.exp(-(np.linalg.norm(w2, axis=-1)/.1)**2)
                r = m if r is None else np.minimum(r, m)
            return r
        s.manches = manches
        if s.robe: tronc = lambda P: smin(cone(P, (0, 0, .62), (0, -.01, .86), .205, .19, .8), cone(P, (-.14, 0, .885), (.14, 0, .885), .1, .1), .07)
        else:
            tronc = lambda P: smin(smax(cone(P, (0, 0, .48), (0, 0, .83), .262, .2, .8), -(P[:, 2]-.455), .02), cone(P, (-.14, 0, .885), (.14, 0, .885), .105, .105), .08)+.005*np.sin(P[:, 2]*62+3*np.sin(P[:, 0]*8)+P[:, 1]*9)*np.exp(-((P[:, 2]-.55)/.09)**2)
        f = lambda P: smin(tronc(P), manches(P), .03)+bosses(P, .0045, 12, s.graine+7)
        def uv(v):
            best = tronc(v); u = np.arctan2(v[:, 0], -v[:, 1])/(2*np.pi)*46; w = v[:, 2]/.034
            for (a, b) in SEG:
                di = cone(v, a, b, .1, .08); ax = (b-a)/np.linalg.norm(b-a); r1 = np.cross(ax, [0, 1, .01]); r1 /= np.linalg.norm(r1); r2 = np.cross(ax, r1); q = v-a
                k = di < best; u = np.where(k, np.arctan2(q@r1, q@r2)/(2*np.pi)*18, u); w = np.where(k, -(q@ax)/.034, w); best = np.minimum(best, di)
            return np.stack([u, w], -1)
        X = max(abs(q[i][0]) for q in seg for i in range(3))+.13; ys = [q[i][1] for q in seg for i in range(3)]; zs = [q[i][2] for q in seg for i in range(3)]
        L.append(sculpter('buste', f, (-X, min(-.26, min(ys)-.13), min(.42, min(zs)-.13)), (X, max(.26, max(ys)+.13), max(1.03, max(zs)+.13)), pas, s.H, s.r, uv))
        if not s.robe: L += [bord_cote('col', (0, -.005, .985), (0, -.12, 1), .125, .026, .034, 26, s.Hc, s.r), bord_cote('ourlet', (0, 0, .475), (0, 0, 1), .245, .022, .042, 44, s.Hc, s.r, 1, .82)]
        s.mob['corps'] = L
    def avant_bras(s, c, coude, poignet, dirn, paume, pose):
        """Une manche et une main seules, pour les plans vus par tes yeux."""
        a, b = np.array(coude, np.float32), np.array(poignet, np.float32); ax = (b-a)/np.linalg.norm(b-a); r1 = np.cross(ax, [0, .1, 1.]); r1 /= np.linalg.norm(r1); r2 = np.cross(ax, r1)
        f = lambda P: cone(P, a, b, .1, .064)+.006*np.sin(((P-b)@ax)*88+1.5*np.sin((P@r1)*20))*np.exp(-(np.linalg.norm(P-b, axis=-1)/.14)**2)+bosses(P, .005, 12, c+4)
        uv = lambda v: np.stack([np.arctan2((v-a)@r1, (v-a)@r2)/(2*np.pi)*18, -((v-a)@ax)/.034], -1); m = np.minimum(a, b)-.14; M = np.maximum(a, b)+.14
        L = [sculpter('manche', f, m, M, .0065, s.H, s.r, uv), bord_cote('poignet', Vector(b)-Vector(ax)*.012, ax, .052, .018, .036, 13, s.Hc, s.r)]; return L+s.main(poignet, dirn, paume, pose, c)
    POSES = {  # courbure des 3 phalanges pour (auriculaire, majeur, index), pouce (écart, courbure), écartement
        'posee': ([.12, .3, .3], (.95, .25), .22), 'repos': ([.45, .35, .25], (.5, .3), .1), 'ouverte': ([.08, .05, .12], (1.05, .05), .3), 'poing': ([1.45, 1.45, 1.5], (.2, 1.1), 0.), 'pince': ([1.05, .85, .62], (.25, .62), .05), 'crochet': ([1.35, 1.3, .22], (.35, .7), .06), 'griffe': ([.75, .7, .65], (.8, .45), .22)}
    def main(s, w, dirn, paume, pose, c, ech=1.16):
        z = Vector(dirn).normalized(); y = -Vector(paume); y = (y-z*y.dot(z)).normalized(); x = y.cross(z); M = Matrix((x, y, z)).transposed().to_4x4()
        co, (pe, pc), ec = s.POSES[pose]; doigts = []; ong = []
        for i, (bx, cu) in enumerate(zip((-.043, 0., .043), co)):
            p = Vector((c*bx, 0, .102-.012*abs(i-1)-(.008 if i == 0 else 0))); a = 0; pts = [p.copy()]; sp = (i-1)*ec*c
            for ln in (.05, .038, .03):
                a += cu; p = p+Vector((math.sin(sp)*math.cos(a), -math.sin(a)*1., math.cos(a)*math.cos(sp)))*ln; pts.append(p.copy())
            doigts.append([tuple(q) for q in pts]); ong.append((p, a, sp))
        p = Vector((c*.045, -.008, .03)); pts = [p.copy()]; a = pe
        for ln in (.048, .042, .03): p = p+Vector((c*math.sin(a), -math.sin(pc)*.75, math.cos(a)))*ln; a *= .72; pts.append(p.copy())
        th = [tuple(q) for q in pts]
        def f(P):
            d = smin(ell(P, (0, .003, .06), (.066, .036, .064)), cone(P, (0, .004, -.022), (0, .002, .02), .038, .043), .035); d = smin(d, ell(P, (c*.035, -.014, .035), (.032, .028, .04)), .02); u = None
            for q in doigts: e = ligne(P, q, [.0245, .0225, .021, .0185], .006); u = e if u is None else smin(u, e, .004)
            return smin(smin(d, u, .014), ligne(P, th, [.029, .0255, .024, .02], .006), .012)+bosses(P, .0012, 30, 3)
        B = .3; o = sculpter('main', f, (-.17, -.17, -.12), (.17, .09, .27), min(s.pas*.62, .0045), s.P, s.r); T = Matrix.Translation(Vector(w))@M@Matrix.Scale(ech, 4); o.matrix_local = T; L = [o]
        for (p, a, sp) in ong:
            q = boule((0, 0, 0), .0155, s.ONG, s.r, (1, 1, 1)); dehors = Vector((0, math.cos(a), math.sin(a))); ax = Vector((0, -math.sin(a), math.cos(a)))
            q.matrix_local = T@Matrix.Translation(p+dehors*.0125+ax*.001)@Matrix((Vector((1, 0, 0)), dehors, ax)).transposed().to_4x4()@Matrix.Diagonal((.82, .48, 1.02, 1)); L.append(q)
        s.prise = getattr(s, 'prise', {}); s.prise[c] = [T@Vector(q) for q in doigts[2]]+[T@Vector(th[-1])]
        return L
    def jambes(s, ec=.13, avance=0):
        """avance > 0 : assis, genoux en avant, pieds au sol."""
        pied = vide('pieds', (0, -avance, 0), s.r) if avance else s.r
        for c in (-1, 1):
            f = lambda P: smin(cone(P, (c*.1, 0, .5), (c*ec, 0, .13), .128, .098), cone(P, (-.09, 0, .5), (.09, 0, .5), .13, .13, .9), .03)+.006*np.sin(P[:, 2]*70+P[:, 0]*20+2*np.sin(P[:, 1]*14))*np.exp(-((P[:, 2]-.2)/.1)**2)+bosses(P, .005, 14, 5+c)
            if avance:
                f = lambda P: smin(smin(cone(P, (c*.1, .02, .52), (c*ec, -avance, .5), .132, .108), cone(P, (c*ec, -avance, .5), (c*ec, -avance, .13), .106, .096), .03), cone(P, (-.09, 0, .5), (.09, 0, .5), .13, .13, .9), .03)+bosses(P, .006, 14, 5+c)
            sculpter('jean', f, (-.32, -.24-avance, .06), (.32, .24, .68), .0085, s.B, s.r); boule((c*ec, 0, .13), .02, s.B, pied)
            bord_cote('revers', (c*ec, 0, .125), (0, 0, 1), .1, .017, .034, 0, argile('revers', '#5d7597', .75, .6, 0), pied)
            co = Vector((c*(ec+.012), -.06, 0)); bl = s.creme
            cx = c*(ec+.012); g1 = lambda P: smin(smin(ell(P, (cx, -.095, .062), (.092, .12, .062)), ell(P, (cx, .03, .085), (.078, .1, .082)), .04), ell(P, (cx, -.03, .115), (.05, .06, .05)), .03)
            g = lambda P: smax(g1(P), -(P[:, 2]-.03), .008)+bosses(P, .0015, 25, 2); sculpter('basket', g, (cx-.14, -.26, 0), (cx+.14, .17, .2), .006, argile('toile', '#d8d2c4', .6, .8, 0), pied)
            se = lambda P: smax(smin(ell(P*np.array([1, 1, .001], np.float32), (cx, -.085, 0), (.106, .137, 1)), ell(P*np.array([1, 1, .001], np.float32), (cx, .03, 0), (.09, .115, 1)), .05), np.abs(P[:, 2]-.024)-.022, .012)
            sculpter('semelle', se, (cx-.14, -.26, -.01), (cx+.14, .19, .07), .006, argile('caoutchouc', '#e6dfd0', .5, .6, 0), pied)
            for i in range(4):
                y = -.115+i*.033; z = .117+i*.013; balayage('lacet', lisser_pts([(cx-.045, y+.006, z-.014), (cx, y, z+.008), (cx+.045, y-.004, z-.014)], 10), .0085, s.creme, pied, 8)
            for q in (-1, 1): balayage('boucle_lacet', lisser_pts([(cx, -.02, .166), (cx+q*.05, -.045, .185), (cx+q*.062, -.075, .155), (cx+q*.02, -.05, .16)], 16), .007, s.creme, pied, 8)
    def corps_robe(s):
        def f(P):
            a = np.arctan2(P[:, 0], -P[:, 1]); t = np.clip((.66-P[:, 2])/.6, 0, 1); q = P*np.array([1, 1.22, 1], np.float32); rr = np.linalg.norm(q[:, :2], axis=-1)
            r = .2+.135*t**.8+.02*t*np.cos(a*13+.8*np.sin(P[:, 2]*7)); return smax((rr-r)*.75, np.abs(P[:, 2]-.37)-.31, .02)+bosses(P, .004, 11, 9)
        sculpter('jupe', f, (-.42, -.38, .02), (.42, .38, .72), .0085, s.H, s.r)
        bord_cote('ceinture', (0, 0, .665), (0, 0, 1), .197, .016, .03, 0, argile('ceinture', '#4d1420', .6, .5, 0), s.r, 1, .84)
        for c in (-1, 1):
            f2 = lambda P: smax(smax(ell(P, (c*.075, -.13, .955), (.098, .1, .055)), -ell(P, (c*.075, -.125, .935), (.09, .092, .045)), .006), P[:, 0]*-c, .004)
            sculpter('col', f2, (-.2, -.26, .86), (.2, 0, 1.03), .005, s.creme, s.r)
            boule((c*.1, -.1, .04), .08, argile('chausson', '#5c4a52', .8, .7, 0), s.r, (1, 1.45, .62))
        for z in (.87, .8, .73): boule((0, -.176-(.87-z)*.05, z), .017, s.creme, s.r, (1, .55, 1))

# --- Décor : bois, tissu, papier peint --------------------------------------------------
def bois_use(nom, c1, c2, axe='y', rug=.42, vernis=.12, ech=1., ecaille=None):
    """Bois : veines étirées, chaque planche a sa teinte, rayures, peinture écaillée en option."""
    N = _N(nom); inf = N.n.new('ShaderNodeObjectInfo'); mp = N.n.new('ShaderNodeMapping'); s = [9*ech]*3; s['xyz'.index(axe)] = .7*ech; mp.inputs['Scale'].default_value = s
    N.l.new(N.co.outputs['Object'], mp.inputs[0]); c = N.n.new('ShaderNodeCombineXYZ')
    for i in range(3): N.l.new(N.math('MULTIPLY', inf.outputs['Random'], 37.+i*11), c.inputs[i])
    N.l.new(c.outputs[0], mp.inputs['Location']); v = mp.outputs[0]
    veine = N.bruit(1.1, 4, 1.4, v); fibre = N.bruit(9, 2, 0, v); an = N.math('SINE', N.math('MULTIPLY', veine, 42.)); g = N.math('ADD', N.math('MULTIPLY', veine, .75), N.math('MULTIPLY', an, .09))
    col = N.mel(N.rampe(g, [(.28, 0.), (.62, 1.)]), c1, c2); h = N.n.new('ShaderNodeHueSaturation'); N.l.new(col, h.inputs['Color'])
    k = N.n.new('ShaderNodeMapRange'); k.inputs['To Min'].default_value = .62; k.inputs['To Max'].default_value = 1.25; N.l.new(inf.outputs['Random'], k.inputs['Value']); N.l.new(k.outputs[0], h.inputs['Value']); col = h.outputs[0]
    ht = N.math('ADD', N.math('MULTIPLY', an, .25), N.math('MULTIPLY', fibre, .8)); ta = N.bruit(2.3, 3, .5)
    if ecaille: m = N.rampe(N.bruit(5.5, 5, .6), [(.60, 0.), (.63, 1.)]); col = N.mel(m, ecaille, col); ht = N.math('SUBTRACT', N.math('MULTIPLY', ht, .5), N.math('MULTIPLY', m, .5))
    N.l.new(col, N.b.inputs['Base Color']); N.l.new(N.relief(ht, .5, .006), N.b.inputs['Normal'])
    q = N.n.new('ShaderNodeMapRange'); q.inputs['To Min'].default_value = rug-.2; q.inputs['To Max'].default_value = rug+.25; N.l.new(ta, q.inputs['Value']); N.l.new(q.outputs[0], N.b.inputs['Roughness']); N.b.inputs['Coat Weight'].default_value = vernis; N.b.inputs['Coat Roughness'].default_value = .25
    return N.m

def papier_peint(nom, fond, motif, pas=.2, rug=.85):
    """Papier peint à petites feuilles, taché, décollé par endroits."""
    N = _N(nom); s = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(N.co.outputs['Object'], s.inputs[0]); X = N.math('ADD', s.outputs[0], s.outputs[1])
    u = N.math('DIVIDE', X, pas); col = N.math('FLOOR', u); w = N.math('ADD', N.math('DIVIDE', s.outputs[2], pas), N.math('MULTIPLY', N.math('PINGPONG', col, 1.), .5))
    fu = N.math('SUBTRACT', N.math('FRACT', u), .5); fw = N.math('SUBTRACT', N.math('FRACT', w), .5); r = None
    for sx, dz in ((1, .08), (-1, .08), (1, -.14), (-1, -.14)):   # quatre feuilles et une tige
        a = N.math('SUBTRACT', N.math('MULTIPLY', fu, float(sx)), .12); b = N.math('SUBTRACT', fw, dz); p = N.math('ADD', N.math('MULTIPLY', a, .7), N.math('MULTIPLY', b, .7)); q = N.math('SUBTRACT', N.math('MULTIPLY', b, .7), N.math('MULTIPLY', a, .7))
        d = N.math('ADD', N.math('POWER', N.math('ABSOLUTE', N.math('DIVIDE', p, .135)), 1.6), N.math('POWER', N.math('ABSOLUTE', N.math('DIVIDE', q, .055)), 1.6)); r = d if r is None else N.math('MINIMUM', r, d)
    t = N.math('ADD', N.math('MULTIPLY', N.math('ABSOLUTE', fu), 55.), N.math('MULTIPLY', N.math('POWER', N.math('ABSOLUTE', N.math('DIVIDE', fw, .32)), 6.), 1.)); r = N.math('MINIMUM', r, t)
    m = N.math('MULTIPLY', N.math('SUBTRACT', 1.25, r, borne=True), N.rampe(N.bruit(7, 4), [(.3, .25), (.6, 1.)])); ta = N.bruit(1.1, 5, .8)
    c = N.mel(m, fond, motif); c = N.mel(1., c, N.rampe(ta, [(.3, .5), (.62, 1.1)]), 'MULTIPLY'); N.l.new(c, N.b.inputs['Base Color'])
    n = N.relief(N.bruit(3.2, 3, .4), .5, .03); n = N.relief(m, .35, .004, n); N.l.new(N.relief(N.bruit(70, 2), .3, .003, n), N.b.inputs['Normal']); N.b.inputs['Roughness'].default_value = rug; return N.m

def _teinte(h, k):
    h = h.lstrip('#'); return '#'+''.join('%02x' % max(0, min(255, int(int(h[i:i+2], 16)*k))) for i in (0, 2, 4))

def zone_union(boites, marge=.02):
    """Règle la zone de calcul sur l'union de rectangles (x0, y0, x1, y1) en coordonnées d'image."""
    b = np.array(boites); r = bpy.context.scene.render; r.use_border = True; r.use_crop_to_border = False
    r.border_min_x, r.border_min_y = max(0, b[:, 0].min()-marge), max(0, b[:, 1].min()-marge); r.border_max_x, r.border_max_y = min(1, b[:, 2].max()+marge), min(1, b[:, 3].max()+marge)
    return r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y
def cadre_ecran(objets):
    from bpy_extras.object_utils import world_to_camera_view as v
    s = bpy.context.scene; bpy.context.view_layer.update(); q = [v(s, s.camera, e.matrix_world@Vector(c)) for o in objets if not isinstance(o, Vector) for e in [o, *o.children_recursive] if e.type in ('MESH', 'CURVE') and not e.hide_render for c in e.bound_box]+[v(s, s.camera, o) for o in objets if isinstance(o, Vector)]
    return min(a.x for a in q), min(a.y for a in q), max(a.x for a in q), max(a.y for a in q)
