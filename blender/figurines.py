"""À ta place : briques 3D réutilisables (Blender / bpy, moteur Cycles).
Figurines modelées à la main, décors miniatures, lumière de cinéma.
Chaque série change de MATIERE et de palette ; la construction reste la même."""
import bpy, math, os
from mathutils import Vector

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
    elif coiffe == 'meche':
        boule((0, .06, .07), .378, C, t, (1.02, .94, .98))
        for i in range(7): boule((-.24+i*.08, -.2-.05*math.sin(i*.55), .31+.035*math.sin(i*.9)), .1, C, t, (1.25, .8, .7), (0, .5-.12*i, .3))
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
