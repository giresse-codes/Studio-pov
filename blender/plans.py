"""Bibliothèque de plans de la classe. Un plan = un cadrage, deux ambiances (panne / repare), sans texte au tableau.
python3 blender/plans.py <plan> <ambiance> <sortie.png> [largeur=1296] [echantillons=64] [--pose nom] 
Écrit aussi <sortie>.json : coins des écrans et de l'ardoise (fractions de l'image) pour poser le contenu dans Remotion."""
import sys, os; sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import *
import json
Q = {}   # repères : nom -> 4 points 3D (haut gauche, haut droite, bas droite, bas gauche) vus de face

def repere(nom, o, pts): Q[nom] = (o, [Vector(p) for p in pts])

def ardoise():
    m, n, l, b = _m2('ardoise'); co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, .5, 0); mp.inputs['Scale'].default_value = (.7, 1, 3.2)
    a = n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 1.7; a.inputs['Detail'].default_value = 9; a.inputs['Distortion'].default_value = 1.1   # traces d'éponge
    g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 150; g.inputs['Detail'].default_value = 3
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = rgb('#173a30'); r.color_ramp.elements[1].color = rgb('#3a5f52'); r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .82
    l.new(co.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], a.inputs['Vector']); l.new(co.outputs['Object'], g.inputs['Vector']); l.new(a.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .72; b.inputs['Specular IOR Level'].default_value = .25
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .12; bu.inputs['Distance'].default_value = .002; l.new(g.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal']); return m
from studio import _mat as _m2, _mesh

def cadre_vide(c, l, h, ep, prof, mat, y=0):
    """Vrai cadre à quatre montants."""
    x, z = c
    for s in (-1, 1): boite((x, y, z+s*(h+ep)/2), (l+2*ep, prof, ep), mat[0], arrondi=.018); boite((x+s*(l+ep)/2, y, z), (ep, prof, h), mat[1], arrondi=.018)

def livre(p, l, h, prof, c, ang=0):
    e = bpy.data.objects.new('livre', None); bpy.context.collection.objects.link(e); M = fine('couv', c, None, (.5, .65), .12, 30, ao=.4); W = uni('papier', '#efe3c8', .8); O = uni('or', '#e8c069', .35, .6)
    boite((0, 0, h/2), (l, prof, h), M, e, arrondi=.008); boite((0, .008, h/2), (l*.78, prof, h*.95), W, e, arrondi=0)
    for z in (.18, .82): boite((0, -prof/2-.001, h*z), (l*1.01, .004, .012), O, e, arrondi=0)
    e.location = p; e.rotation_euler = (0, ang, 0)

def plante(p, r=.13, n=16, h=.42, graine=1):
    rnd = random.Random(graine); T = fine('terre', '#c96f4a', '#b35c3a', (.7, .85), .2, 10, ao=.4); V = fine('feuille', '#2f6b3f', '#5c9a4c', (.35, .5), .2, 6, vernis=.2, sss=.05, ao=.3)
    o = tour([(r*.68, 0), (r*.74, .02), (r*.95, r*1.35), (r*1.1, r*1.4), (r*1.1, r*1.7), (r*.95, r*1.72), (r*.9, r*1.45)], T); o.location = p; sphere((p[0], p[1], p[2]+r*1.4), r*.92, fine('sol', '#2e1d14', None, bosse=.6), ech=(1, 1, .3))
    for i in range(n):
        a = i*2.4; R = rnd.uniform(.5, 1)*h*.75; z = h*rnd.uniform(.55, 1.05); q = Vector((math.cos(a), math.sin(a), 0)); b = Vector(p)+Vector((0, 0, r*1.45)); f = b+q*R+Vector((0, 0, z*.75))
        boudin([tuple(b+q*.02), tuple(b+q*R*.35+Vector((0, 0, z*.6))), tuple(f)], .006, V, n=12, seg=8); boudin([tuple(f-q*.05), tuple(f+q*.05+Vector((0, 0, .03))), tuple(f+q*.15+Vector((0, 0, -.03)))], [.02, .062, .006], V, n=14, seg=14, plat=.16)

def tasse(p, c='#f4c65a', r=.055):
    C = uni('ceram', c, .22, vernis=.6); o = tour([(r*.75, 0), (r*.95, .006), (r, .03), (r, .105), (r*.97, .112), (r*.9, .108), (r*.88, .06)], C); o.location = p
    boudin([(p[0]+r*.95, p[1], p[2]+.092), (p[0]+r*1.7, p[1], p[2]+.085), (p[0]+r*1.65, p[1], p[2]+.035), (p[0]+r*.95, p[1], p[2]+.026)], .0095, C); bpy.ops.mesh.primitive_cylinder_add(radius=r*.9, depth=.004, location=(p[0], p[1], p[2]+.09), vertices=48); bpy.context.object.data.materials.append(uni('cafe', '#2a130a', .08))

def croissant(p, rot=0, t=1):
    K = fine('croute', '#a2541a', '#e6a24a', (.28, .45), .35, 9, (1, 1, 1), .01, .55, .35, bornes=(.3, .62)); e = bpy.data.objects.new('cr', None); bpy.context.collection.objects.link(e); A = uni('assiette', '#f3efe8', .15, vernis=.7)
    tour([(.05, 0), (.08, .002), (.125, .016), (.128, .019), (.12, .018), (.075, .008), (.001, .007)], A, e)
    N = 11
    for i in range(N):
        u = i/(N-1); a = math.pi*(1.14-1.28*u)-.0; r = .068; ep = .014+.026*math.sin(math.pi*u)**.8; c = Vector((math.cos(a)*r, math.sin(a)*r-.025, .012+ep)); tg = Vector((-math.sin(a), math.cos(a), 0)); w = .013
        boudin([tuple(c-tg*w), tuple(c), tuple(c+tg*w)], [ep*.86, ep*1.06, ep*.8], K, e, 12, 24)
    e.location = p; e.rotation_euler = (0, 0, rot); e.scale = (t,)*3

def portable2(p, rot=0, t=1, ecran='#ffffff', force=3.2, incl=.3):
    e = bpy.data.objects.new('portable', None); bpy.context.collection.objects.link(e); A = fine('alu', '#aeb3ba', '#c3c7cc', (.26, .34), .03, 90, metal=.9); N = uni('touche', '#17181b', .42); B = uni('bord', '#0b0b0d', .2, vernis=.8); T = uni('pave', '#a2a7ae', .28, .8)
    boite((0, 0, .014), (.72, .48, .022), A, e, arrondi=.01); boite((0, .055, .0255), (.64, .235, .002), uni('fond', '#2a2c30', .5), e, arrondi=0); boite((0, -.15, .0255), (.24, .14, .002), T, e, arrondi=.001)
    for j, (n, w) in enumerate(((13, .0455), (13, .0455), (12, .0455), (11, .0455))):
        for i in range(n): boite(((i-(n-1)/2)*.0488, .148-j*.0475, .0295), (w-.004, .04, .007), N, e, arrondi=.003)
    for x, w in ((-.255, .09), (-.15, .09), (.0, .19), (.15, .09), (.255, .09)): boite((x, -.045, .0295), (w, .036, .007), N, e, arrondi=.003)
    c = bpy.data.objects.new('capot', None); bpy.context.collection.objects.link(c); c.parent = e; c.location = (0, .236, .026); c.rotation_euler = (-incl, 0, 0)
    boudin([(-.3, .005, .0), (.3, .005, .0)], .011, B, c); boite((0, .006, .245), (.72, .014, .47), A, c, arrondi=.006); boite((0, -.0015, .245), (.705, .003, .455), B, c, arrondi=.001)
    l, h = .67, .4; x, z = l/2, .255; E = uni('ecran', ecran, .12, emission=force); boite((0, -.0035, z), (l, .001, h), E, c, arrondi=0)
    repere('portable', c, [(-x, -.0045, z+h/2), (x, -.0045, z+h/2), (x, -.0045, z-h/2), (-x, -.0045, z-h/2)]); e.location = p; e.rotation_euler = (0, 0, rot); e.scale = (t,)*3; return e

def telephone(p, rot=0, t=1, force=1.6, allume=True, leve=0, ecran='#ffffff'):
    e = bpy.data.objects.new('telephone', None); bpy.context.collection.objects.link(e); C = uni('coque', '#e2564a', .4, vernis=.3); N = uni('verre', '#08080a', .06, vernis=1)
    def dalle(l, h, r, z0, z1, mat):
        P = [(sx*(l/2-r)+math.cos(a)*r, sy*(h/2-r)+math.sin(a)*r) for sx, sy, a0 in ((1, 1, 0), (-1, 1, math.pi/2), (-1, -1, math.pi), (1, -1, 1.5*math.pi)) for a in np.linspace(a0, a0+math.pi/2, 10)]; k = len(P)
        o = _mesh('dalle', [(x, y, z0) for x, y in P]+[(x, y, z1) for x, y in P], [tuple(range(k))[::-1], tuple(range(k, 2*k))]+[(i, (i+1) % k, k+(i+1) % k, k+i) for i in range(k)], mat, e); o.data.shade_flat(); return o
    dalle(.215, .43, .036, 0, .021, C).modifiers.new('b', 'BEVEL').width = .004; dalle(.2, .415, .03, .0205, .0225, N); l, h = .188, .4
    dalle(l, h, .024, .022, .0232, uni('ecranT', ecran, .1, emission=force) if allume else N)
    repere('telephone', e, [(-l/2, h/2, .0233), (l/2, h/2, .0233), (l/2, -h/2, .0233), (-l/2, -h/2, .0233)]); e.location = p; e.rotation_euler = (0, leve, rot); e.scale = (t,)*3; return e

BUREAU = .855
def salle2(plan='large'):
    vider(); Q.clear()
    mur = fine('mur', '#d8cbb4', '#e9dfcc', (.8, .92), .1, 4.5, dist=.012, ao=.45); lam = veine('lambris', '#6d4d36', '#94704f', 'z', .8); sol = veine('sol', '#75553b', '#b28c62', 'y', .8, .35)
    cx, cz = veine('cadrex', '#5e3c26', '#8c6242', 'x'), veine('cadrez', '#5e3c26', '#8c6242', 'z'); joint = uni('joint', '#2a170c', .9); rnd = random.Random(3)
    boite((0, -1, -.075), (9, 9, .02), joint, arrondi=0)
    for i in range(24):
        y = -5.6+rnd.uniform(0, 1.6)
        while y < 2.6: g = rnd.uniform(1.4, 2.3); boite((-3.45+i*.3, y+g/2, -.03), (.292, g-.008, .06), sol, arrondi=.006); y += g
    boite((0, 2.6, 3.4), (8, .12, 7), mur, arrondi=0)
    for i in range(32): boite((-3.72+i*.24, 2.525, .47), (.232, .035, .94), lam, arrondi=.008)
    boite((0, 2.5, .965), (8, .09, .05), cx, arrondi=.012); boite((0, 2.505, .09), (8, .06, .18), cx, arrondi=.012)
    boite((.1, 2.5, 2.35), (3.34, .04, 2.34), ardoise(), arrondi=0); cadre_vide((.1, 2.35), 3.3, 2.3, .09, .11, (cx, cz), 2.48); boite((.1, 2.37, 1.085), (3.45, .2, .035), cx, arrondi=.012); boite((.1, 2.275, 1.11), (3.45, .018, .04), cx, arrondi=.008)
    repere('ardoise', None, [(-1.55, 2.479, 3.5), (1.75, 2.479, 3.5), (1.75, 2.479, 1.2), (-1.55, 2.479, 1.2)])
    for x, c, r, g in ((-1.05, '#ffffff', .06, .14), (-.86, '#f7c948', -.1, .12), (.02, '#ffffff', .2, .1), (.2, '#ef6a57', -.05, .13), (.36, '#79c98b', .12, .09), (1.35, '#ffffff', .1, .12)):
        o = boudin([(-g/2, 0, 0), (g/2, 0, 0)], .0165, fine('craie', c, None, (.9, .95), .15, 30), n=10, seg=20); o.location = (x, 2.35, 1.12); o.rotation_euler = (0, 0, r)
    boite((-.42, 2.36, 1.128), (.26, .09, .05), fine('feutre', '#35506b', '#48688a', (.9, .95), .5, 60), arrondi=.012); boite((-.42, 2.36, 1.168), (.26, .085, .035), veine('brosse', '#b98552', '#dfb27c', 'x'), arrondi=.012)
    # étagère, livres, plante, horloge, fanions : le mur du haut vit
    boite((-.95, 2.4, 3.92), (1.55, .28, .045), cx, arrondi=.01); x = -1.62
    for i, c in enumerate(('#b8483a', '#2c6a70', '#e2a93b', '#3c4c7c', '#8c5878', '#5c8c52', '#d97b4e', '#305a55')):
        l = (.085, .11, .07, .1, .085, .12, .075, .09)[i]; livre((x+l/2, 2.4, 3.943), l, .36+.045*((i*3) % 4), .21, c, .0 if i != 7 else -.2); x += l+.006+(.05 if i == 6 else 0)
    plante((-.42, 2.38, 3.943), .1, 15, .34, 4)
    H = uni('cadran', '#fbf3e2', .4, vernis=.4); bpy.ops.mesh.primitive_cylinder_add(radius=.29, depth=.05, location=(1.05, 2.51, 4.12), rotation=(1.5708, 0, 0), vertices=96); bpy.context.object.data.materials.append(H)
    boudin([(1.05+math.cos(a)*.3, 2.49, 4.12+math.sin(a)*.3) for a in np.linspace(0, 6.283, 40)], .033, uni('cercle', '#d6543f', .3, vernis=.5), n=90, seg=18, bout=False); K = uni('noir', '#1c1a19', .4)
    for i in range(12): a = i*math.pi/6; boite((1.05+math.sin(a)*.235, 2.483, 4.12+math.cos(a)*.235), (.014 if i % 3 else .022, .006, .045), K, rot=(0, a, 0), arrondi=0)
    for a, g, w in ((math.radians(210), .13, .024), (0, .19, .016)): boite((1.05+math.sin(a)*g/2, 2.475, 4.12+math.cos(a)*g/2), (w, .006, g), K, rot=(0, a, 0), arrondi=0)   # 7 heures pile
    sphere((1.05, 2.473, 4.12), .022, uni('axe', '#d6543f', .3))
    P = [(-2.6, 2.4, 5.25), (-1.3, 2.35, 4.86), (0, 2.35, 4.78), (1.3, 2.35, 4.86), (2.6, 2.4, 5.25)]; boudin(P, .008, uni('fil', '#4b3423', .8), n=60, seg=8); C = courbe(P, 17)
    for i, c in enumerate(C[1:-1]):
        F = maille('fanion', ('#d9614a', '#f0b53e', '#4f8f86', '#efe2c6', '#39527d')[i % 5], (8, 8)); w, h = .125, .26; o = _mesh('fanion', [(-w, 0, 0), (w, 0, 0), (0, -.02, -h)], [(0, 2, 1)], F, uv=[(0, 1), (.5, 0), (1, 1)]); o.location = c; s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .012
    # rideau et fenêtre à gauche
    R = fine('rideau', '#c65b45', '#d97a5a', (.8, .9), .3, 40, (1, 1, .2), .004, .3); bpy.ops.mesh.primitive_grid_add(x_subdivisions=120, y_subdivisions=4, size=1, location=(-2.1, 2.4, 2.75), rotation=(1.5708, 0, 0)); o = bpy.context.object; o.scale = (.52, 3.2, 1); 
    for v in o.data.vertices: v.co.z = .045*math.sin(v.co.x*44)
    o.data.materials.append(R); o.data.shade_smooth(); boudin([(-3.4, 2.4, 4.38), (-1.8, 2.4, 4.38)], .022, uni('tringle', '#8a6a3a', .3, .8)); sphere((-1.78, 2.4, 4.38), .045, uni('tringle', '#8a6a3a', .3, .8))
    # bureau du prof
    bx = veine('plateau', '#6b4a32', '#a57d55', 'x', .9, .4); g = plan in ('bureau', 'telephone'); boite((.75, .93 if g else 1.18, .83), (2.4, 1.52, .05) if g else (1.8, 1.02, .05), bx, arrondi=.018)
    for x in (-.08, 1.58):
        for y in (.76, 1.6): boite((x, y, .4), (.075, .075, .81), cz, arrondi=.012)
    boite((.75, .79, .56), (1.6, .03, .46), bx, arrondi=.01)
    for x in (.35, 1.15): cadre_vide((x, .56), .62, .3, .03, .02, (cx, cz), .775)

def courbe(P, n):
    from studio import _courbe; return _courbe(P, n)

def table(x, y):
    b = veine('table', '#a98660', '#d8bb90', 'x', 1, .35); boite((x, y, .62), (1.0, .56, .045), b, arrondi=.016); M = uni('pied', '#39434d', .35, .8)
    for sx in (-1, 1): boudin([(x+sx*.42, y-.2, 0), (x+sx*.42, y-.2, .52), (x+sx*.42, y+.2, .52), (x+sx*.42, y+.2, 0)], .02, M, n=40)

def eleves(leo={}, ines={}):
    for x, k in ((-.98, dict(style='boucles', pull='#f0ad2c', chev=('#1f110a', '#5e3a25'), teint='#e8b48c')), (1.0, dict(style='chignon', pull='#e9806e', chev=('#0d0807', '#38241b'), teint='#8a5638'))):
        table(x, -.98); d = leo if x < 0 else ines
        perso((x, -1.62, -.14), 3.14+d.get('rot', 0), .93, corps=1.05, main_d=d.get('main_d', (.27, -.42, .72)), main_g=d.get('main_g', (-.27, -.42, .72)), pose_d=d.get('pose_d', 'douce'), pose_g='douce', tete=d.get('tete', (0, 0, .35 if x < 0 else -.35)), **{**k, **{q: v for q, v in d.items() if q in ('bouche', 'regard', 'ouv', 'sourcils')}})
        boite((x+.12, -.93, .652), (.3, .22, .02), fine('cahier', '#4f8f86' if x < 0 else '#d9614a', None), rot=(0, 0, .15), arrondi=.004); o = boudin([(-.09, 0, 0), (.08, 0, 0)], .009, uni('crayon', '#f2b632', .4)); o.location = (x-.2, -.95, .655); o.rotation_euler = (0, 0, .5)

def soleil(force, coul, cible=(.1, 2.4, 1.6)):
    """Lumière de fenêtre : un projecteur derrière de vrais croisillons."""
    p = Vector((-5.2, -1.6, 4.6)); c = Vector(cible); o = lampe(p, c, force, coul, .05, 'SPOT', 34); o.data.spot_blend = .3; d = (c-p).normalized(); u = d.cross(Vector((0, 0, 1))).normalized(); v = u.cross(d); q = p+d*2.2; M = uni('croisillon', '#201510', .9); rq = d.to_track_quat('-Z', 'Y').to_euler()
    for a, l, h in ((u*0, .05, 2), (v*.0, 2, .05), (u*.62, .6, 2), (u*-.62, .6, 2), (v*.72, 2, .6), (v*-.72, 2, .6)): boite(tuple(q+a), (l, h, .02), M, arrondi=0, rot=rq)

def lumieres2(amb, plan):
    r = amb == 'repare'
    soleil((9500 if r else 4200)*(.45 if plan == 'tableau' else .5 if plan == 'prof' else .8 if plan == 'large' else 1), '#ffc98a' if r else '#ff9d6a')
    lampe((0, -3.4, 4.2), (.1, 1.6, 1.4), 165 if r else 78 if plan in ('large', 'moyen') else 40, '#fff0dc' if r else '#a9bdea', 2.4); lampe((2.8, -.8, 3.4), (.3, 1.6, 1.5), 60 if r else 34, '#c9dcff' if r else '#7f9bff', 1.2)
    lampe((-2.2, 2.1, 3.3), (-.3, .9, 1.4), 260 if r else 120, '#ffd09a' if r else '#ff8a6a', .25, 'SPOT', 46)   # liseré
    if not r: lampe((.2, -1.2, 3.6), (.1, 2.45, 2.2), 260 if plan == 'tableau' else 55, '#b4cdc4' if plan == 'tableau' else '#8fb0c8', 1.6)   # l'ardoise reste lisible dans la pénombre
    if plan == 'prof' and not r: lampe((.75, .55, 1.25), (-.62, 1.1, 1.95), 26, '#f2f6ff', .5); lampe((-2.4, .2, 1.9), (-.6, 1.3, 1.6), 38, '#ff3d2e', .5)   # écran blanc en plein visage, rouge derrière
    if plan != 'tableau': lampe((-2.6, -2.6, 2.4), (.8, -1.6, 1), 34 if r else 14, '#ffd2a6', .8); lampe((2.7, -.6, 1.7), (0, -1.7, 1), 34 if r else 40, '#cfe0ff' if r else '#ff4a38', .8)

def objets_bureau(amb, tel=(0, 0, 0), plan='large'):
    r = amb == 'repare'; z = BUREAU
    portable2((.72, 1.24, z), -.03 if plan == 'bureau' else -.1, 1.0, '#ffffff', 2.6 if plan == 'bureau' else 1.7)
    g = plan == 'bureau'; telephone(((.66 if g else .22)+tel[0], (.71 if g else .95)+tel[1], z+.002+abs(tel[2])*.1), (-.1 if g else .25)+tel[2], 1, 1.5, leve=tel[2]*.35)
    tasse((.31 if g else 1.33, .86 if g else 1.0, z)); croissant((1.16, .74, z) if g else (1.42, 1.3, z), .5, 1.15)
    livre((1.36, 1.5, z), .1, .36, .24, '#3c4c7c'); livre((1.47, 1.5, z), .09, .31, .24, '#e2a93b'); plante((.1 if not g else .14, 1.52, z), .08, 14, .3 if not g else .22, 9)
    T = tour([(.05, 0), (.052, .1), (.05, .13), (.045, .128), (.044, .02)], uni('pot', '#4f8f86', .35, vernis=.4)); T.location = (1.24, 1.42, z)
    for i, c in enumerate(('#f2b632', '#d9614a', '#39527d', '#5c9a4c')): a = i*1.7; boudin([(1.24+math.cos(a)*.01, 1.42+math.sin(a)*.01, z+.02), (1.24+math.cos(a)*.05, 1.42+math.sin(a)*.05, z+.26+.02*i)], .0085, uni('cr', c, .4), n=8, seg=10)
    o = boudin([(-.05, 0, 0), (.05, 0, 0)], .013, fine('craie', '#ffffff', None, (.9, .95), .15, 30)); o.location = (.42 if not g else .36, .8 if not g else .6, z+.013); o.rotation_euler = (0, 0, .7)
    lampe((.72, .95, 1.5), (.72, .6, .9), 1.2 if r else .7, '#fff0dc' if r else '#ff5a45', .3)

def tabourets():
    for x in (-.93, .95):
        o = tour([(.0, .455), (.17, .455), (.18, .47), (.17, .49), (0, .49)], veine('tabouret', '#a98660', '#d8bb90', 'x', 1, .35)); o.location = (x, -1.72, 0)
        for a in (-.16, .16):
            for b in (-.14, .14): boudin([(x+a, -1.72+b, 0), (x+a*.7, -1.72+b*.7, .46)], .016, uni('pied', '#39434d', .35, .8), n=8)
def cahiers():
    for x in (-.98, 1.): boite((x+.12, -.93, .652), (.3, .22, .02), fine('cahier', '#4f8f86' if x < 0 else '#d9614a', None), rot=(0, 0, .15), arrondi=.004)

def fond_classe():
    """Mur du fond, vu quand la caméra regarde les élèves : lambris, étagère, manteaux, affiche, guirlande."""
    y = -4.7; mur = fine('mur', '#d8cbb4', '#e9dfcc', (.8, .92), .1, 4.5, dist=.012, ao=.45); lam = veine('lambris', '#6d4d36', '#94704f', 'z', .8); cx, cz = veine('cadrex', '#5e3c26', '#8c6242', 'x'), veine('cadrez', '#5e3c26', '#8c6242', 'z')
    boite((0, y-.06, 3), (9, .12, 6), mur, arrondi=0); [boite((-4+i*.24, y+.015, .47), (.232, .035, .94), lam, arrondi=.008) for i in range(34)]; boite((0, y+.04, .965), (9, .09, .05), cx, arrondi=.012)
    boite((0, y+.9, -.04), (9, 2, .05), veine('solf', '#75553b', '#b28c62', 'y', .8, .35), arrondi=0)
    boite((-1.9, y+.15, 2.35), (1.7, .28, .045), cx, arrondi=.01); x = -2.65
    for i, c in enumerate(('#2c6a70', '#e2a93b', '#b8483a', '#5c8c52', '#3c4c7c', '#d97b4e', '#8c5878')): l = (.1, .08, .11, .07, .12, .09, .08)[i]; livre((x+l/2, y+.16, 2.373), l, .34+.04*((i*3) % 4), .2, c); x += l+.006
    plante((-1.4, y+.16, 2.373), .1, 14, .34, 6)
    boite((.55, y+.03, 1.72), (1.9, .05, .09), cz, arrondi=.012)
    for i, c in enumerate(('#4f8f86', '#d9614a', '#e2a93b', '#39527d')):   # manteaux accrochés
        X = -.2+i*.5; M = fine('manteau', c, None, (.85, .95), .35, 30, ao=.4); boudin([(X, y+.05, 1.74), (X, y+.14, 1.73), (X, y+.15, 1.78)], .014, uni('patere', '#8a6a3a', .3, .8)); boudin([(X, y+.12, 1.74), (X, y+.13, 1.66), (X, y+.13, 1.56), (X, y+.13, 1.2), (X+.01, y+.13, .92)], [.05, .075, .17, .165, .19], M, plat=.42)
        for g in (-1, 1): boudin([(X+g*.13, y+.13, 1.58), (X+g*.19, y+.15, 1.35), (X+g*.185, y+.17, 1.06)], [.05, .058, .05], M, plat=.8)
        boudin([(X-.07, y+.17, 1.68), (X, y+.2, 1.6), (X+.07, y+.17, 1.68)], .03, M); boudin([(X, y+.215, 1.56), (X, y+.215, .95)], .005, uni('zip', '#e8dcc0', .5))
    cadre_vide((.55, 2.65), 1.15, .8, .05, .04, (cx, cz), y+.03); boite((.55, y+.01, 2.65), (1.15, .02, .8), fine('affiche', '#4b8d93', '#7db3ad', None or (.7, .8), .05, 3), arrondi=0)
    for a, b, w, h, c in ((-.25, .1, .36, .26, '#f0d9a0'), (.12, -.08, .3, .34, '#e6b56a'), (.36, .16, .24, .2, '#f0d9a0')): sphere((.55+a, y+.022, 2.65+b), .5, uni('terre'+c, c, .8), ech=(w, .008, h))

PLANS = ('leo', 'ines', 'eleves', 'horloge', 'large', 'tableau', 'bureau', 'telephone', 'prof', 'moyen')
def construire(plan, amb, prof=None, tel=(0, 0, 0), leo=None, ines=None, gens=True):
    """Décor, objets, vrais humains (equipe.py), lumière et cadrage. Rend les personnages construits, pour rejouer()."""
    import equipe
    salle2(plan); G = {}
    if plan != 'tableau': objets_bureau(amb, tel, 'bureau' if plan == 'telephone' else plan)
    if plan in ('large', 'prof', 'moyen') and gens:
        G['prof'] = equipe.PROF(**(prof or {}))
        if plan != 'prof': table(-.98, -.98); table(1., -.98); tabourets(); cahiers(); G['leo'] = equipe.LEO(**(leo or {})); G['ines'] = equipe.INES(**(ines or {}))
    if plan in ('leo', 'ines', 'eleves'): fond_classe()
    lumieres2(amb, plan); r = amb == 'repare'
    if plan == 'leo': camera((-.30, 1.0, 1.66), (-.80, -1.6, 1.42), 72, net=(-.93, -1.62, 1.4), ouverture=2)
    if plan == 'ines': camera((.40, 1.0, 1.56), (.98, -1.6, 1.30), 72, net=(.95, -1.62, 1.36), ouverture=2)
    if plan == 'eleves': camera((-.12, 1.75, 1.62), (-.14, -1.6, 1.30), 57, net=(-.3, -1.65, 1.35), ouverture=1.8)
    if plan in ('leo', 'ines', 'eleves'): X = {'leo': -.93, 'ines': .95}.get(plan, -.15); lampe((X+1.2, .7, 2.5), (X, -1.65, 1.3), 48 if r else 70, '#ffe4c4' if r else '#fff0e6', 1.1); lampe((X-1.5, -3.2, 2.7), (X, -1.65, 1.35), 90 if r else 80, '#ffc98a' if r else '#ff4a35', .4); lampe((0, -2.6, 3.8), (0, -4.6, 1.8), 75 if r else 34, '#ffe6c8' if r else '#7f9bff', 1.6)
    if plan == 'horloge': camera((1.0, -.4, 3.75), (1.03, 2.5, 4.08), 100, net=(1.05, 2.48, 4.12), ouverture=4)
    if plan in ('large', 'prof', 'moyen'): lampe((.5, -1.3, 2.7), (-.62, 1.35, 1.8), 15 if r else 16, '#ffe9d2' if r else '#dfe8ff', .9)   # visage du prof toujours lisible
    if plan == 'large': camera((.03, -6.9, 2.4), (.05, 1.2, 1.86), 47, net=(-.5, 1.1, 1.8), ouverture=2.8)
    if plan == 'prof': camera((-.05, -2.7, 1.98), (-.50, 1.35, 1.73), 100, net=(-.62, 1.15, 2.0), ouverture=3.2)
    if plan == 'moyen': camera((.03, -6.9, 2.3), (-.02, 1.2, 1.74), 51, net=(-.6, 1.2, 1.9), ouverture=3.4)
    if plan == 'tableau': camera((.1, -3.4, 2.32), (.1, 2.4, 2.32), 76, ouverture=8)
    if plan == 'bureau': camera((.74, -.62, 1.86), (.745, 1.12, 1.09), 36.5, net=(.74, 1.3, 1.1), ouverture=4)
    if plan == 'telephone': camera((.66, -.02, 1.62), (.68, .7, .9), 60, net=(.66, .66, .88), ouverture=4)
    return G

def coins(sortie):
    from bpy_extras.object_utils import world_to_camera_view as v
    s = bpy.context.scene; bpy.context.view_layer.update(); R = {}
    for k, (o, P) in Q.items(): R[k] = [[round(q.x, 5), round(1-q.y, 5)] for q in (v(s, s.camera, (o.matrix_world @ p) if o else p) for p in P)]
    json.dump(R, open(sortie, 'w'))

EXPO = {'panne': -.05, 'repare': .22}
def calcul(sortie, amb, l=1296, ech=64):
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = l, l*16//9; coins(os.path.splitext(sortie)[0]+'.json')
    b = os.environ.get('BORD')   # retouche : « x0,y0,x1,y1 » (0 à 1, origine en haut à gauche), le reste de l'image reste vide
    if b: x0, y0, x1, y1 = map(float, b.split(',')); q = s.render; q.use_border = True; q.use_crop_to_border = False; q.border_min_x, q.border_max_x, q.border_min_y, q.border_max_y = x0, x1, 1-y1, 1-y0
    s.cycles.adaptive_threshold = .035; rendre(sortie, l, l*16//9, ech, '#3a3f4c' if amb == 'panne' else '#6a5a48', EXPO[amb], int(os.environ.get('REBONDS', 6)))
if __name__ == '__main__':
    a = sys.argv; construire(a[1], a[2]); calcul(os.path.abspath(a[3]), a[2], int(a[4]) if len(a) > 4 else 1296, int(a[5]) if len(a) > 5 else 64)
