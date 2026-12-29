"""Personnages du style « série d'animation 3D » : Humain redessiné (6,5 têtes, grands yeux, mâchoire nette), cheveux en grosses mèches
sculptées, vêtements cousus et plissés. Tout est construit UNE fois au repos puis déformé à chaque image (0,3 s), sans simulation."""
import humains as H
from humains import *
from humains import _B, _repere
from serie3d import maille
from scipy.sparse import coo_matrix, csr_matrix, diags, vstack as svstack
NB = len(OS); W0 = np.zeros((len(WI), NB), np.float32)
for _j in range(WI.shape[1]): np.add.at(W0, (np.arange(len(WI)), WI[:, _j]), WW[:, _j])
def lis(x): x = np.clip(x, 0, 1); return x*x*(3-2*x)
def nrm(v): return v/np.linalg.norm(v, axis=-1, keepdims=True).clip(1e-9)
def normales(V, Q):
    n = np.cross(V[Q[:, 2]]-V[Q[:, 0]], V[Q[:, 3]]-V[Q[:, 1]]); N = np.zeros_like(V)
    for i in range(4): np.add.at(N, Q[:, i], n)
    return nrm(N)
def voisinage(Q, n, bord=True):
    """Matrice de lissage ; les bords ne se lissent qu'entre eux."""
    E = np.concatenate([Q[:, [i, (i+1) % 4]] for i in range(4)]); E = E[E[:, 0] != E[:, 1]]; k = np.sort(E, 1); u, c = np.unique(k, axis=0, return_counts=True); B = u[c == 1]; eb = np.zeros(n, bool); eb[B.ravel()] = True
    U = np.concatenate([u[~(eb[u].any(1))], ]) if False else u; a = np.concatenate([U, U[:, ::-1]]); garde = ~eb[a[:, 0]]; a = np.concatenate([a[garde], B, B[:, ::-1]]) if bord else a; M = coo_matrix((np.ones(len(a)), (a[:, 0], a[:, 1])), (n, n)).tocsr(); d = np.asarray(M.sum(1)).ravel(); iso = d == 0; d[iso] = 1; return diags(1/d)@M+diags(iso.astype(float))
def subdiv(Q, n, fois=2):
    """Subdivision : rend (matrice fin <- grossier, faces)."""
    S = None
    for _ in range(fois):
        E = np.concatenate([Q[:, [i, (i+1) % 4]] for i in range(4)]); k = np.sort(E, 1); u, inv = np.unique(k, axis=0, return_inverse=True); inv = inv.ravel(); m, e = len(Q), len(u); f = m
        I = np.arange(n); A = coo_matrix((np.ones(n), (I, I)), (n, n)); Bm = coo_matrix((np.full(2*e, .5), (np.repeat(np.arange(e), 2), u.ravel())), (e, n)); C = coo_matrix((np.full(4*m, .25), (np.repeat(np.arange(m), 4), Q.ravel())), (m, n)); T = svstack([A, Bm, C]).tocsr()
        ed = [n+inv[i*m:(i+1)*m] for i in range(4)]; c = n+e+np.arange(m); Q = np.concatenate([np.stack([Q[:, i], ed[i], c, ed[(i-1) % 4]], 1) for i in range(4)]); n = n+e+m; L = voisinage(Q, n); L = .5*L+.5*diags(np.ones(n)); T = L@T; S = T if S is None else T@S
    return S.tocsr(), Q
class Piece:
    """Un maillage attaché au squelette. V : repos ; W : poids denses ; S : subdivision ; detail(P, s) : relief le long des normales."""
    def __init__(p, nom, V, Q, W, mat, S=None, detail=None, lissage=0, solid=0, sub=0, teinte=None, attrs=None, retard=None, tete=False, offs=1.):
        p.nom, p.V, p.W, p.S, p.detail, p.retard = nom, np.asarray(V, np.float64), W, S, detail, retard; p.Q = np.asarray(Q); p.nf = len(V) if S is None else S.shape[0]; p.L = (voisinage(p.Q, p.nf), lissage) if lissage else None; p.R = p.V if S is None else S@p.V
        p.o = maille(nom, p.R, p.Q, mat, True, teinte); a = p.o.data.attributes.new('repos', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', p.R.astype(np.float32).ravel())
        for k, v in (attrs or {}).items(): p.o.data.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(v, np.float32))
        if solid: m = p.o.modifiers.new('e', 'SOLIDIFY'); m.thickness = solid; m.offset = offs; m.use_rim = True
        if sub: m = p.o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = sub
    def pose(p, s, V=None):
        X = s.lbs(p.V if V is None else V, p.W)
        if p.S is not None: X = p.S@X
        if p.L: 
            for _ in range(p.L[1]): X = .5*X+.5*(p.L[0]@X)
        if p.detail is not None: X = X+normales(X, p.Q)*p.detail(p.R, s)[:, None]
        X = s.monde(X)
        if p.retard is not None: X = X+p.retard(p.R, s)
        return X
def poser_sommets(o, A, B=None):
    """Écrit les sommets. Avec B : flou de mouvement réel, de A (image 0,75) à B (image 1,25)."""
    m = o.data
    if B is None and not m.shape_keys: m.vertices.foreach_set('co', A.astype(np.float32).ravel()); m.update(); return
    if not m.shape_keys:
        o.shape_key_add(name='a'); k = o.shape_key_add(name='b'); k.value = 0; k.keyframe_insert('value', frame=.75); k.value = 1; k.keyframe_insert('value', frame=1.25); ac = m.shape_keys.animation_data.action
        for fc in (ac.fcurves if hasattr(ac, 'fcurves') else ac.layers[0].strips[0].channelbags[0].fcurves): [setattr(q, 'interpolation', 'LINEAR') for q in fc.keyframe_points]
    m.vertices.foreach_set('co', A.astype(np.float32).ravel()); m.shape_keys.key_blocks[0].data.foreach_set('co', A.astype(np.float32).ravel()); m.shape_keys.key_blocks[1].data.foreach_set('co', (A if B is None else B).astype(np.float32).ravel()); m.update()

# ---------------------------------------------------------------- matières
def mat_peau_serie(coul, rose='#d9534a', levres='#b5524a', fonce=None):
    """Peau lisse : joues et nez rosés, lumière diffusée sous la surface, aucun pore."""
    N = Noeuds('peau'); a = N.n.new('ShaderNodeAttribute'); a.attribute_name = 'repos'; v = a.outputs['Vector']; c = N.mel(N.plage(N.bruit(9, 3, .5, v), .35, .7, 0, .10), coul, rose); c = N.mel(N.op('MULTIPLY', N.attr('rouge'), .27), c, rose); c = N.mel(N.op('MULTIPLY', N.attr('levres'), .72), c, levres); N.met('Base Color', c)
    N.met('Roughness', N.op('SUBTRACT', .47, N.op('MULTIPLY', N.attr('levres'), .17))); N.met('Subsurface Weight', .32); N.b.inputs['Subsurface Radius'].default_value = (.016, .0055, .003); N.met('Subsurface Scale', 1.); N.met('Specular IOR Level', .42); N.met('Coat Weight', .10); N.met('Coat Roughness', .32); return N.m
def mat_oeil_serie(haut, bas, r=.60, pup=.27):
    """Iris foncé en haut, clair en bas ; un grand reflet et un petit ; cerne sombre."""
    N = Noeuds('oeil'); sp = N.n.new('ShaderNodeSeparateXYZ'); N.l.new(N.co.outputs['Object'], sp.inputs[0]); X, Y, Z = sp.outputs[0], sp.outputs[1], sp.outputs[2]; di = lambda x, z, kx=1., kz=1.: N.op('SQRT', N.op('ADD', N.op('POWER', N.op('MULTIPLY', N.op('SUBTRACT', X, x), kx), 2.), N.op('POWER', N.op('MULTIPLY', N.op('SUBTRACT', Z, z), kz), 2.)))
    d = di(0., 0.); av = N.op('LESS_THAN', Y, 0.); an = N.op('ARCTAN2', Z, X); w = N.n.new('ShaderNodeCombineXYZ'); N.l.new(N.op('MULTIPLY', N.op('COSINE', an), 6.), w.inputs[0]); N.l.new(N.op('MULTIPLY', N.op('SINE', an), 6.), w.inputs[1]); N.l.new(N.op('MULTIPLY', d, 1.2), w.inputs[2]); st = N.bruit(1.6, 3, .6, w.outputs[0])
    ir = N.mel(N.plage(Z, .34*r/.6, -.42*r/.6), haut, bas); clair = N.op('MULTIPLY', N.plage(di(0., -.30, 1., 1.25), .34, .04), .55); ir = N.mel(clair, ir, '#fff0c8'); ir = N.mel(N.op('MULTIPLY', N.plage(st, .45, .7), .30), ir, haut); ir = N.mel(N.plage(d, r-.10, r-.01, 0, .92), ir, '#140a10'); ir = N.mel(N.plage(d, pup+.03, pup-.01), ir, '#050305')
    bl = N.mel(N.plage(Z, .15, .75, 0, .55), '#f7f1ee', '#b7b2cf'); c = N.mel(N.op('MULTIPLY', N.plage(d, r+.012, r-.012), av), bl, ir); g = N.op('MULTIPLY', N.op('MAXIMUM', N.plage(di(-.20, .24, 1.15, 1.), .165, .145), N.plage(di(.20, -.24), .075, .058)), av); c = N.mel(g, c, '#ffffff'); N.met('Base Color', c)
    N.met('Emission Color', c); N.met('Emission Strength', N.op('ADD', N.op('MULTIPLY', g, 1.1), N.op('MULTIPLY', N.op('MULTIPLY', N.plage(d, r+.012, r-.012), av), .16))); N.met('Roughness', .25); N.met('Coat Weight', 1.); N.met('Coat Roughness', .03); N.met('Specular IOR Level', .5); return N.m
def mat_meche(nom, coul, clair, fonce, reflet='#ffd9d0'):
    """Mèche sculptée : racine sombre, pointe plus claire, fines stries en relief, long reflet étiré le long de la mèche."""
    N = Noeuds(nom); u, t, r = N.attr('u'), N.attr('t'), N.attr('teinte'); w = N.n.new('ShaderNodeCombineXYZ'); N.l.new(N.op('MULTIPLY', u, 9.), w.inputs[0]); N.l.new(N.op('MULTIPLY', t, .9), w.inputs[1]); N.l.new(N.op('MULTIPLY', r, 40.), w.inputs[2]); s = N.bruit(1.9, 3, .55, w.outputs[0]); w2 = N.n.new('ShaderNodeCombineXYZ'); N.l.new(N.op('MULTIPLY', u, 34.), w2.inputs[0]); N.l.new(N.op('MULTIPLY', t, 1.2), w2.inputs[1]); N.l.new(N.op('MULTIPLY', r, 40.), w2.inputs[2]); s2 = N.bruit(1.6, 2, .5, w2.outputs[0])
    c = N.mel(N.plage(t, .0, .32, 1, 0), coul, fonce); c = N.mel(N.op('MULTIPLY', N.plage(t, .45, 1.), .75), c, clair); c = N.mel(N.plage(s, .40, .72, 0, .55), c, clair); c = N.mel(N.plage(s, .50, .28, 0, .65), c, fonce); N.met('Base Color', c); N.met('Roughness', .34); N.met('Specular IOR Level', .75); N.met('Specular Tint', reflet); N.met('Anisotropic', .82)
    tg = N.n.new('ShaderNodeAttribute'); tg.attribute_name = 'tang'; N.met('Tangent', tg.outputs['Vector']) if False else None; N.met('Coat Weight', .22); N.met('Coat Roughness', .22); N.met('Sheen Weight', .12); r_ = N.relief(s, .55, .004); N.met('Normal', N.relief(s2, .35, .0012, r_)); return N.m
def mat_toile(nom, coul, ombre, typ='toile', rug=.78, pique=None, clair=None):
    """Tissu : fond légèrement varié, tissage fin, coutures creusées et piquées (attribut « couture » en mètres)."""
    N = Noeuds(nom); a = N.n.new('ShaderNodeAttribute'); a.attribute_name = 'repos'; v = a.outputs['Vector']; c = N.mel(N.plage(N.bruit(6, 3, .5, v), .35, .7, 0, .35), coul, ombre)
    if typ == 'jean':
        w = N.n.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 170; w.bands_direction = 'DIAGONAL'; w.inputs['Distortion'].default_value = 1.; N.l.new(v, w.inputs[0]); c = N.mel(N.op('MULTIPLY', N.attr('delave'), .8), c, clair or '#c9dcf0'); c = N.mel(N.plage(w.outputs[1], .2, .9, 0, .14), c, '#e3edf7'); c = N.mel(N.plage(N.bruit(1, 3, .6, v, (420, 420, 30)), .45, .8, 0, .3), c, ombre); r = N.relief(w.outputs[1], .25, .0007)
    elif typ == 'molleton': r = N.relief(N.bruit(330, 3, .6, v), .30, .0011); N.met('Sheen Weight', .30); N.met('Sheen Roughness', .4)
    elif typ == 'cote': w = N.op('SINE', N.op('MULTIPLY', N.attr('u'), 1.)); r = N.relief(w, .9, .0020); c = N.mel(N.plage(w, -1, .2, .5, 0), c, ombre)
    else: r = N.relief(N.bruit(1, 2, .6, v, (700, 700, 160)), .2, .0006); r = N.relief(N.bruit(1, 2, .6, v, (160, 160, 700)), .2, .0006, r); N.met('Sheen Weight', .10)
    h = N.attr('haut'); c = N.mel(N.plage(h, -.5, -1., 0, .28), c, ombre); k = N.op('ADD', N.op('ABSOLUTE', N.attr('couture')), N.op('MULTIPLY', N.op('LESS_THAN', N.attr('cm'), .97), .05)); cr = N.plage(k, .0005, .0026, 1, 0); r = N.relief(cr, .9, -.0018, r); c = N.mel(N.op('MULTIPLY', cr, .5), c, ombre)
    pts = N.op('MULTIPLY', N.plage(N.op('ABSOLUTE', N.op('SUBTRACT', k, .0062)), .0006, .0013, 1, 0), N.op('GREATER_THAN', N.op('SINE', N.op('MULTIPLY', N.attr('long'), 1050.)), -.25)); c = N.mel(N.op('MULTIPLY', pts, .55), c, pique or ombre); r = N.relief(pts, .5, .0008, r); N.met('Base Color', c); N.met('Roughness', rug); N.met('Specular IOR Level', .3); N.met('Normal', r); return N.m

# ---------------------------------------------------------------- le personnage
class Vedette(H.Humain):
    def __init__(s, sexe=0, age=19, taille=1.68, visage=None, tetes=6.5, oeil=1.36, muscle=.42, poids=.30, ethnie=None, ecart=.0028, baisse=-.004, knez=1., **k):
        s.ecart, s.baisse, s.knez = ecart, baisse, knez
        s.deforme = None; base = {'armslegs/upperlegs-height-incr': 1.05, 'armslegs/lowerlegs-height-incr': 1.05, 'torso/torso-scale-horiz-decr': .75, 'torso/torso-scale-depth-decr': .35, 'hip/hip-scale-horiz-decr': .45, 'torso/torso-scale-vert-decr': .35}; super().__init__(sexe=sexe, age=age, taille=taille, muscle=muscle, poids=poids, ethnie=ethnie or {'caucasian': .6, 'african': .4}, visage={**{q: w for q, w in base.items() if q in CIBLES}, **(visage or {})}, stylise=0, **k)
        N = s.Vn; s._ex = {c: s.jh[IO['eye.'+c]].copy() for c in 'LR'}; ids = {c: np.unique(F[f'helper-{c.lower()}-eye']) for c in 'LR'}; s._ex = {c: (N[i].min(0)+N[i].max(0))/2 for c, i in ids.items()}; s._er = {c: np.ptp(N[i][:, 0])/2 for c, i in ids.items()}; s.kx = oeil; hw = W0[:, IO['head']]; top = N[:13380, 2].max(); s._cou = s.jh[IO['head']].copy(); jaw = (W0[:13380, IO['jaw']] > .3) if 'jaw' in IO else None
        bas = N[:13380][(np.abs(N[:13380, 0]) < .012) & (N[:13380, 1] < s._ex['L'][1]+.02) & (N[:13380, 2] > s._ex['L'][2]-.13)]; y0 = s._ex['L'][1]; av = bas[bas[:, 1] < y0+.012]; s._men = av[:, 2].min(); s.h_tete0 = top-s._men; s.kt = (taille/tetes)/s.h_tete0*1.; s.kt = 1+(s.kt-1)*1.08; s._zc = s._men-.012
        mz = N[:13380]; fr = mz[(np.abs(mz[:, 0]) < .008) & (mz[:, 2] < s._ex['L'][2]-.012) & (mz[:, 2] > s._ex['L'][2]-.062)]; tip = fr[np.argmin(fr[:, 1])]; s._nez = tip+[0, .024, -.004]
        s.deforme = s._style; s._rest(); N = s.Vn; s.h_tete = N[:13380, 2].max()-s._style(np.array([[0, y0-.03, s._men]]))[0, 2]; k_ = taille/(N[:13380, 2].max()); s.kfin = k_; s._rest(); s.deforme_ok = True; s.lag = {}; s.pieces = []; s.flex = {}; s._tete()
    def _style(s, P):
        """Agrandit les yeux sans toucher au reste du visage, puis la tête entière, puis remet à la bonne taille."""
        P = P.copy()
        for c, e in s._ex.items():
            r = s._er[c]; g = 1 if c == 'L' else -1; q = P-e; d = np.linalg.norm(q*[.86, .60, 1.], axis=1); w = 1/(1+(d/(r*1.75))**3); wy = 1-lis((np.linalg.norm(q, axis=1)-r*1.02)/(r*.8)); f = np.array([0, -r, 0.])
            D = (s.kx-1)*np.stack([q[:, 0], np.zeros(len(P)), q[:, 2]], 1)*w[:, None]; D[:, 1] = (s.kx-1)*(q[:, 1]+r*.72)*wy; P = P+D+w[:, None]*np.array([g*s.ecart, 0, s.baisse])
        n = s._nez; q = P-n; d = np.linalg.norm(q*[1.15, .62, .80], axis=1); w = 1/(1+(d/.021)**4); P = P+w[:, None]*q*(np.array([.80, .74, .84])-1)*s.knez+w[:, None]*np.array([0, 0, .0022])*s.knez
        w = lis((P[:, 2]-s._zc+.045)/.06)*lis(1.6-np.abs(P[:, 0])/.11); c = np.array([0, s._cou[1], s._zc]); P = P+w[:, None]*(s.kt-1)*(P-c); return P*getattr(s, 'kfin', 1.)
    # --- squelette
    def lbs(s, V, W): A = np.concatenate([s.G.reshape(NB, 9), s.T-np.einsum('nij,nj->ni', s.G, s.jh)], 1); M = W@A; return np.einsum('nij,nj->ni', M[:, :9].reshape(-1, 3, 3), V)+M[:, 9:]
    def repos(s): s.G = np.tile(np.eye(3), (NB, 1, 1)); s.T = s.jh.copy(); return s
    def poids_proches(s, V, k=4, source=None):
        from scipy.spatial import cKDTree
        src, W = source if source else (s.Vn[:13380], W0[:13380]); d, i = cKDTree(src).query(V, k=k); w = 1/(d+1e-4)**2; w /= w.sum(1, keepdims=True); return (W[i]*w[..., None]).sum(1).astype(np.float32)
    def ajoute(s, *a, **k): p = Piece(*a, **k); s.pieces.append(p); return p
    def flexions(s):
        """Angles des coudes et des genoux : les plis se creusent quand ça plie."""
        for c in 'LR':
            for n, a, b, d in (('coude', 'upperarm01', 'lowerarm01', 'wrist'), ('genou', 'upperleg01', 'lowerleg01', 'foot')): u, v = nrm(s.T[IO[f'{b}.{c}']]-s.T[IO[f'{a}.{c}']]), nrm(s.T[IO[f'{d}.{c}']]-s.T[IO[f'{b}.{c}']]); s.flex[n+c] = float(np.arccos(np.clip(u@v, -1, 1)))
    # --- construction
    def batir(s, peau, iris, cheveux, sourcil, tenue, levres='#b5524a', rose='#d9534a'):
        s.repos(); s.rng = np.random.default_rng(3); Vn = s.Vn; q = Vn[:13380][(np.abs(Vn[:13380, 2]-s.jh[IO['spine03']][2]) < .03) & (np.abs(Vn[:13380, 0]) < .1)]; s.ct = (q[:, 1].min()+q[:, 1].max())/2; lev = np.clip(sum(masque(f'mouth/mouth-{q}lip-volume-incr') for q in ('upper', 'lower'))*1.4, 0, 1); k = s.kfin*s.kt; oc = s._oc['L']; ax = np.abs(Vn[:, 0]); dv = Vn[:, 1] < s.cy-.01; rg = dv*(.95*np.exp(-((ax-oc[0]-.010*k)/(.0165*k))**2-((Vn[:, 2]-oc[2]+.031*k)/(.0125*k))**2)+.75*np.exp(-(ax/(.0125*k))**2-((Vn[:, 2]-oc[2]+.034*k)/(.013*k))**2)); ea = sum(masque(f'ears/{c}-ear-scale-incr') for c in 'lr'); rg = np.clip(rg+ea*.6, 0, 1)
        m = mat_peau_serie(peau, rose, levres); garde = s.visible(Vn); Fb = F['body'][garde[F['body']].any(1)]; u, inv = np.unique(Fb, return_inverse=True); s.ub = u; s.corps = maille('peau', Vn[u], inv.reshape(-1, 4), m); a = s.corps.data.attributes
        for k, v in (('levres', lev), ('rouge', rg)): a.new(k, 'FLOAT', 'POINT').data.foreach_set('value', v[u].astype(np.float32))
        a.new('repos', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', Vn[u].astype(np.float32).ravel()); q = s.corps.modifiers.new('s', 'SUBSURF'); q.levels = 1; q.render_levels = 2; me = mat_oeil_serie(*iris); s.yeux = {}
        for c in 'LR': bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=1); e = bpy.context.object; e.name = 'oeil'; e.data.shade_smooth(); e.data.materials.append(me); e.rotation_mode = 'QUATERNION'; s.yeux[c] = e
        md = mat_simple('dents', '#f6f0e8', .22, .5); ml = mat_simple('langue', '#c25a58', .4, .3); mb = mat_simple('bouche', '#5a2024', .6); s.dents = []
        for g, mm in (('helper-upper-teeth', md), ('helper-lower-teeth', md), ('helper-tongue', ml)): u_, inv = np.unique(F[g], return_inverse=True); o = maille(g, Vn[u_], inv.reshape(-1, 4), mm, sub=1); s.dents.append((o, u_))
        s._cils_serie(); s._sourcils_serie(**sourcil); cheveux(s); [t(s) for t in tenue]; return s
    def visible(s, V): return (V[:, 2] > s.jh[IO['neck01']][2]-.075) & (W0[:, [IO['head'], IO['neck01'], IO['neck02'], IO['neck03'], IO['spine01'], IO['jaw']]+[IO['clavicle.'+c] for c in 'LR']+[i for i, b in enumerate(OS) if b.startswith(('oris', 'orbi', 'oculi', 'leva', 'temp', 'riso', 'special', 'eye'))]].sum(1) > .35) | (W0[:, [i for i, b in enumerate(OS) if b.startswith(('finger', 'metac', 'wrist', 'lowerarm02'))]].sum(1) > .4) | ((V[:, 2] < .26) & (V[:, 2] > .05) & (np.abs(V[:, 0]) < .3))
    def surf(s): return BVHTree.FromPolygons(s.Vn.tolist(), F['body'].tolist())
    def bary(s, p, f):
        A = np.stack([s.Vn[k] for k in F['body'][f][:3]], 1); return F['body'][f][:3], np.linalg.lstsq(np.vstack([A, np.ones(3)*.1]), np.append(np.array(p), .1), rcond=None)[0]
    def _cils_serie(s, long=1.):
        """Cils sculptés : trait épais le long de la paupière et pointes groupées, relevées vers l'extérieur."""
        from scipy.spatial import cKDTree
        kd = cKDTree(s.Vn[:13380]); V, W, Q, off = [], [], [], []; s.cil = []; m = mat_simple('cils', '#160c12', .45); g = np.random.default_rng(5)
        for c in 'lr':
            for num in (1, 2):
                f = F[f'helper-{c}-eyelashes-{num}']; u = np.unique(f); d = dict(zip(u.tolist(), kd.query(s.Vn[u])[0])); ro = []
                for q in f:
                    e = [(q[i], q[(i+1) % 4]) for i in range(4)]; k = min(range(4), key=lambda i: d[e[i][0]]+d[e[i][1]]); a, b = e[k]; ro.append((a, b))
                s.cil.append((c, num, ro))
        s.cil_haut = {}
        for c in 'lr':        # paupière du haut : la rangée la plus haute
            R = [(num, ro) for cc, num, ro in s.cil if cc == c]; z = [np.mean([s.Vn[a][2] for a, b in ro]) for _, ro in R]; o = np.argsort(z)
            for rang, i in enumerate(o):
                ro = R[i][1]; nb = {}; [(nb.setdefault(a, set()).add(b), nb.setdefault(b, set()).add(a)) for a, b in ro]; ch = [];
                P = sorted(nb, key=lambda k: s.Vn[k][0]*(1 if c == 'l' else -1)); s.cil_haut[c, rang] = np.array(P)
        s.mc = m; s.cils_o = None
    def _cils_pose(s, X):
        """X : peau posée (repère personnage). Rend (V, Q) des cils pour cette pose."""
        V, Q = [], []; R = s.G[IO['head']]; hx, hy, hz = R[:, 0], R[:, 1], R[:, 2]; nv = 0
        for (c, rang), P in s.cil_haut.items():
            g = 1 if c == 'l' else -1; L = X[P]; e = s.G[IO['head']]@(s._oc[c.upper()]-s.jh[IO['head']])+s.T[IO['head']]; v = L-e; lx, lz = v@hx*g, v@hz; o_ = np.argsort(np.arctan2(lz if rang else -lz, -lx)[...]) if False else np.argsort(lx); L = L[o_]; lx, lz = lx[o_], lz[o_]; ok = np.ones(len(L), bool); md = np.median(lz); ok = (lz > md-.35*np.ptp(lx)) & (lz < md+.35*np.ptp(lx)); ok &= (lx > lx.min()+.10*np.ptp(lx)); L = L[ok]; bl = lx[ok]; gb = np.linspace(bl.min(), bl.max(), 9); L = np.array([L[np.abs(bl-q_) < .09*np.ptp(bl)+1e-6].mean(0) if (np.abs(bl-q_) < .09*np.ptp(bl)+1e-6).any() else L[np.argmin(np.abs(bl-q_))] for q_ in gb]); dl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; t = dl/dl[-1]; n = 30; q = np.linspace(0, 1, n); C = np.stack([np.interp(q, t, L[:, j]) for j in range(3)], 1)
            for _ in range(3): C[1:-1] = .5*C[1:-1]+.25*(C[:-2]+C[2:])
            out = nrm(C-e); ex = q*1.; ep = (.00115 if rang else .00035)*(.35+.9*np.sin(np.pi*np.clip(q*.86+.10, 0, 1)))*(1+.5*ex)*s.kfin; T = nrm(np.gradient(C, axis=0)); Nn = nrm(np.cross(T, out)); k = 6; a = np.linspace(0, 2*math.pi, k, endpoint=False); C2 = C+out*.0004
            V.append((C2[:, None]+out[:, None]*(np.cos(a)[None, :, None]*ep[:, None, None])+Nn[:, None]*(np.sin(a)[None, :, None]*ep[:, None, None]*.8)).reshape(-1, 3)); Q += [[nv+i*k+j, nv+i*k+(j+1) % k, nv+(i+1)*k+(j+1) % k, nv+(i+1)*k+j] for i in range(n-1) for j in range(k)]; nv += n*k
            nc = s.__dict__.get('ncils', (7, 0))[0 if rang else 1]; 
            for i in range(nc):
                u = .30+.70*(i+1)/nc; p = np.array([np.interp(u, q, C[:, j]) for j in range(3)]); o = nrm(np.array([np.interp(u, q, out[:, j]) for j in range(3)])); la = (s.__dict__.get('lcils', .0088) if rang else .0032)*(.45+.85*u)*(1.08 if i % 2 else .92); d0 = nrm(o*.9+hx*g*(u-.35)*.85+hz*(.25 if rang else -.55)); d1 = hz*(.75 if rang else -.25)+hx*g*(.25+.5*u); K = 6; w0 = (.00125 if rang else .0005)*(.7+.5*u); b = nrm(np.cross(d0, hy)); b2 = nrm(np.cross(d0, b))
                for z in np.linspace(0, 1, K): x = p+d0*la*z+d1*la*.55*z*z; w = w0*(1-z)**.75+1e-5; V.append(np.stack([x+b*w, x+b2*w*.55, x-b*w, x-b2*w*.55]))
                Q += [[nv+r*4+j, nv+r*4+(j+1) % 4, nv+(r+1)*4+(j+1) % 4, nv+(r+1)*4+j] for r in range(K-1) for j in range(4)]; nv += K*4
        return np.concatenate(V), Q
    def _sourcils_serie(s, coul='#2a1015', haut=.0215, epais=.0046, arc=.0055, long=.043, fin=.35):
        """Sourcil sculpté : une seule forme fuselée, bombée, striée."""
        bv = s.surf(); s.src = []; ex = abs(s._oc['L'][0]) if hasattr(s, '_oc') else None; k = s.kfin
        for g in (1, -1):
            n, w = 26, 7; T, B, base = [], [], []
            for i in range(n):
                q = i/(n-1); x = ex-.0195*k+q*long*k; z = s._oc['L'][2]+(haut+arc*math.sin(min(1, q/.62)*math.pi/2)-.0125*max(0, q-.62)/.38)*k; e = epais*k*(min(1, .62+q*2.2)*(1-(1-fin*.2)*max(0, (q-.35)/.65)**1.5))
                for j in range(w):
                    v = j/(w-1)*2-1; r = bv.ray_cast(Vector((g*x, s.cy-.5, z+v*e)), Vector((0, 1, 0))); t, b = s.bary(r[0], r[2]); T.append(t); B.append(b); base.append(.0002+.0021*k*(1-v*v)**.6*min(1, (1-q)*5+.05)*min(1, q*9+.25))
            s.src.append((np.array(T), np.array(B), np.array(base), n, w))
        n, w = 26, 7; Q = [[i*w+j, i*w+j+1, (i+1)*w+j+1, (i+1)*w+j] for i in range(n-1) for j in range(w-1)]; Q = Q+[[q+n*w for q in f][::-1] for f in Q]; u = np.tile(np.linspace(-1, 1, w), n*2); t = np.tile(np.repeat(np.linspace(0, 1, n), w), 2); o = maille('sourcils', np.zeros((2*n*w, 3)), Q, mat_meche('sourcil', coul, coul, coul), sub=1); [o.data.attributes.new(a, 'FLOAT', 'POINT').data.foreach_set('value', v.astype(np.float32)) for a, v in (('u', u*.5), ('t', t*.4+.3), ('teinte', t*0+.3))]; s.sr_o = o
    def _rest(s):
        super()._rest()
        if getattr(s, '_ex', None): s._oc = {c: (lambda P: (P.min(0)+P.max(0))/2)(s.Vn[np.unique(F[f'helper-{c.lower()}-eye'])]) for c in 'LR'}; s._or = {c: np.ptp(s.Vn[np.unique(F[f'helper-{c.lower()}-eye'])][:, 0])/2 for c in 'LR'}
    # --- une image
    def formes(s):
        """Calcule tous les sommets de la pose courante, dans l'ordre de s.objets_()."""
        s._squelette(); s.flexions(); X = s.lbs(s.Vr, W0); s.Xp = X; M = s.monde; out = [M(X[s.ub])]+[M(X[u]) for _, u in s.dents]; V, Q = s._cils_pose(X); s._Qc = Q; out.append(M(V)); N = normales(X, F['body']); S = []
        for T, B, b, n, w in s.src: p = (X[T]*B[:, :, None]).sum(1); no = nrm((N[T]*B[:, :, None]).sum(1)); S.append(p+no*b[:, None])
        out.append(M(np.concatenate(S))); out += [p.pose(s) for p in s.pieces]; return out
    def objets_(s): return [s.corps]+[o for o, _ in s.dents]+[s.cils_o, s.sr_o]+[p.o for p in s.pieces]
    def tous(s): return s.objets_()+list(s.yeux.values())
    def _yeux(s):
        r = {}
        for c in 'LR': ih = IO['head']; ce = s.G[ih]@(s._oc[c]-s.jh[ih])+s.T[ih]; rx = s.regard_[0]+(s.__dict__.get('converge', 0.)*(-1 if c == 'L' else 1)); R = s.Rm@s.G[ih]@euler(x=-s.regard_[1], z=rx); r[c] = (s.monde(ce), Matrix(R.tolist()).to_quaternion(), s._or[c]*1.02)
        return r
    def appliquer(s, A=None, B=None, yA=None, yB=None):
        """Met à jour les objets. Sans argument : pose courante, sans flou."""
        if A is None: A = s.formes(); yA = s._yeux()
        if s.cils_o is None: i = 1+len(s.dents); s.cils_o = maille('cils', A[i], s._Qc, s.mc); s.cils_o.visible_shadow = False
        for o, a, *b in zip(s.objets_(), A, *([B] if B is not None else [])): poser_sommets(o, a, b[0] if b else None)
        for c, e in s.yeux.items():
            e.animation_data_clear(); p, q, r = yA[c]; e.scale = (r,)*3; e.location = p; e.rotation_quaternion = q
            if yB: [e.keyframe_insert(k, frame=.75) for k in ('location', 'rotation_quaternion')]; p, q2, r = yB[c]; e.location = p; e.rotation_quaternion = q2 if q2.dot(q) > 0 else -q2; [e.keyframe_insert(k, frame=1.25) for k in ('location', 'rotation_quaternion')]
        return s
    def montrer(s, oui=True):
        for o in s.tous(): o.hide_render = not oui

# ---------------------------------------------------------------- cheveux : grosses mèches sculptées
class Coiffe:
    """Repère de tête : a = azimut (0 devant, + vers sa gauche), e = élévation, en degrés. Les mèches glissent sur le crâne puis pendent."""
    def __init__(c, s):
        c.s = s; h, b, l = s.hb; V = s.Vn; c.o = np.array([0, s.cy+s.dp*.06, s.oe[2]+s.dh*.18]); ea = sum(masque(f'ears/{q}-ear-scale-incr') for q in 'lr'); ie = np.where(ea[:13380] > .03)[0]; Lb = voisinage(F['body'], len(V), False)[ie]; Vb = V.copy(); [Vb.__setitem__(ie, Lb@Vb) for _ in range(400)]; c.bv = BVHTree.FromPolygons(Vb.tolist(), F['body'].tolist());      # oreilles effacées
        c.V, c.Q, c.U, c.T, c.C, c.nv = [], [], [], [], [], 0; c.r = np.random.default_rng(7); c.k = s.dh/.13
    def dirn(c, a, e): a, e = math.radians(a), math.radians(e); return np.array([math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)])
    def racine(c, a, e):
        d = c.dirn(a, e); q = c.bv.ray_cast(Vector(c.o+d*.4), Vector(-d)); return np.array(q[0]), nrm(np.array(q[1])*1.)
    def calotte(c, mat, front=.66, tempe=.30, nuque=-.52, ep=.006):
        """Fond de chevelure : le cuir chevelu légèrement épaissi, jamais de trou entre les mèches."""
        s = c.s; w = s._cuir(front, tempe, nuque); f = F['body'][(w[F['body']] > .18).all(1)]; u, inv = np.unique(f, return_inverse=True); N = normales(s.Vn, F['body'])[u]; V = s.Vn[u]+N*(ep*lis(w[u]*1.6))[:, None]-N*.0004; o = s.ajoute('calotte', V, inv.reshape(-1, 4), np.eye(NB, dtype=np.float32)[np.full(len(u), IO['head'])], mat, sub=1, attrs=dict(u=np.arctan2(V[:, 0], -(V[:, 1]-s.cy)), t=np.full(len(u), .28), teinte=np.full(len(u), .4))); return o
    def meche(c, a, e, vers, L=.12, larg=.030, ep=.011, vol=.012, grav=.35, courbe=0., releve=0., tors=0., n=22, tenu=1., plat=.55):
        """Une mèche : part de (a, e), suit « vers » (direction en 3D), reste à la distance « vol » du crâne, finit en pointe."""
        k = c.k; p, N = c.racine(a, e); v = nrm(np.array(vers, float)); v = nrm(v-N*(v@N)); P, NN = [p-N*.004+0*v], [N]; pas = L*k/(n-1); lat0 = np.cross(N, v)
        for i in range(1, n):
            t = i/(n-1); q = P[-1]+v*pas; h = c.bv.find_nearest(Vector(q)); hn = nrm(np.array(h[1])); hp = np.array(h[0]); ds = (q-hp)@hn; cible = vol*k*(math.sin(min(1, t*2.2)*math.pi/2))+releve*k*max(0, t-.55)**2*4
            if ds < cible: q = q+hn*(cible-ds)*(.75 if i > 1 else .5)
            elif tenu and ds > cible and t < .8 and q[2] > c.s.oe[2]-.02: q = q-hn*(ds-cible)*.35*tenu
            nv = nrm(q-P[-1]); lat = nrm(np.cross(hn, nv)); v = nrm(nv+np.array([0, 0, -1.])*grav*pas/.012*.10+lat*courbe*pas/.012*.12+hn*releve*pas/.012*(1.2 if t > .6 else 0)); P.append(q); NN.append(hn if ds < .06 else nrm(NN[-1]))
        P, NN = np.array(P), np.array(NN); 
        for _ in range(4): P[1:-1] = .5*P[1:-1]+.25*(P[:-2]+P[2:]); NN[1:-1] = .5*NN[1:-1]+.25*(NN[:-2]+NN[2:])
        c.tube(P, NN, larg*k, ep*k, tors, plat); return P
    def tube(c, P, NN, larg, ep, tors=0., plat=.55, pointe=.8):
        m = 40; q0 = np.linspace(0, 1, len(P)); from scipy.interpolate import CubicSpline; q = np.linspace(0, 1, m); P = CubicSpline(q0, P)(q); NN = CubicSpline(q0, NN)(q); T = nrm(np.gradient(P, axis=0)); NN = nrm(NN-T*(NN*T).sum(1, keepdims=True)); B = np.cross(T, NN)
        if tors: an = tors*q**1.2; NN, B = NN*np.cos(an)[:, None]+B*np.sin(an)[:, None], B*np.cos(an)[:, None]-NN*np.sin(an)[:, None]
        w = np.interp(q, [0, .12, .42, .75, .92, 1], [.50, .82, 1, .66, .24, .004]); w = np.convolve(np.pad(w, 3, 'edge'), np.ones(7)/7, 'valid'); w[-1] = .004; w[-2] = min(w[-2], .07); te = c.r.random(); K = 20; a = np.linspace(0, 2*math.pi, K, endpoint=False); ph = c.r.uniform(0, 6)
        x = np.sign(np.cos(a))*np.abs(np.cos(a))**.9; z = np.where(np.sin(a) > 0, np.abs(np.sin(a))**1.0, -np.abs(np.sin(a))*plat); st = 1+.10*np.cos(x*7.5+ph)*(np.sin(a) > -.1)+.05*np.cos(x*17+ph*2)*(np.sin(a) > -.1)            # grandes stries sculptées
        V = P[:, None]+B[:, None]*(x[None]*larg/2*w[:, None])[..., None]+NN[:, None]*(z[None]*st[None]*ep*(w[:, None]**.8))[..., None]; n0 = c.nv; c.V.append(V.reshape(-1, 3)); c.Q += [[n0+i*K+j, n0+i*K+(j+1) % K, n0+(i+1)*K+(j+1) % K, n0+(i+1)*K+j] for i in range(m-1) for j in range(K)]; c.nv += m*K
        c.U.append(np.tile(x*.5, m)); c.T.append(np.repeat(q, K)); c.C.append(np.full(m*K, te))
    def fin(c, mat, souple=1.):
        V = np.concatenate(c.V); T = np.concatenate(c.T); s = c.s; d = np.linalg.norm(V-c.o, axis=1); W = np.eye(NB, dtype=np.float32)[np.full(len(V), IO['head'])]; s.poids_meche = T**1.8*souple; k = s.poids_meche
        return s.ajoute('meches', V, c.Q, W, mat, attrs=dict(u=np.concatenate(c.U), t=T, teinte=np.concatenate(c.C)), retard=lambda R, s: k[:, None]*np.asarray(s.lag.get('cheveux', (0, 0, 0)))[None])
def cheveux_nora(s):
    """Carré très court bordeaux : raie à sa gauche, grande frange balayée, pointes qui rebiquent."""
    m = mat_meche('cheveux_nora', '#5e0c24', '#a3243c', '#2a0514', '#ffb8b0'); c = Coiffe(s); c.calotte(m, .60, .30, -.60, .008); D = c.dirn; r = c.r
    for a in (180, 152, -152, 124, -124): c.meche(a, 10, (0, .2, -1), .105, .046, .014, .010, .3, 0, .0)             # nuque, sous-couche
    for a in (166, -166, 138, -138, 110, -110): g = np.sign(a); c.meche(a, 42, D(a, -50)+[0, 0, -.8], .165, .050, .016, .017, .5, -g*.05, .012)
    for g in (1, -1):              # côtés, couvrent le haut des oreilles
        for a, e, L, w in ((92, 32, .125, .042), (72, 36, .150, .036), (58, 38, .150, .028), (100, 52, .180, .046), (82, 58, .195, .044)): c.meche(g*a, e, D(g*(a+4), -65)+[0, 0, -.8], L, w, .015, .017+.005*(e > 45), .5, -g*.10, .010)
    for a, L in ((152, .205), (-152, .205), (180, .21), (120, .205), (-120, .205)): c.meche(a, 72, D(a, 0), L, .054, .017, .024, .5, 0, .012)
    for a, e, L, w, co in ((44, 60, .175, .050, .20), (34, 56, .195, .046, .12), (24, 51, .180, .042, .10), (38, 70, .200, .052, .26), (15, 47, .135, .032, .04)): c.meche(a, e, (-1, -.55, .0), L, w, .017, .020 if e > 58 else .015, .42, co, .01, tenu=.8)      # frange vers sa droite
    for a, e, L, w in ((48, 57, .165, .038), (54, 49, .150, .032)): c.meche(a, e, (.75, -.5, -.6), L, w, .014, .014, .55, -.10, .012)       # petit côté de la raie
    c.meche(8, 46, (-.45, -.5, -.8), .080, .018, .008, .011, .4, .06, .0); return c.fin(m)
def cheveux_ilyes(s):
    """Boucles noires : grosses mèches en vrille, courtes sur les côtés, hautes dessus."""
    m = mat_meche('cheveux_ilyes', '#120d14', '#2f2838', '#050307', '#c9d2ff'); c = Coiffe(s); c.calotte(m, .60, .08, -.52, .011); r = c.r; D = c.dirn
    def boucle(a, e, L, R, tours, larg, d=None, pend=.4):
        p, N = c.racine(a, e); d = nrm((N if d is None else nrm(np.array(d, float))*.8+N*.6)); n = 34; t = np.linspace(0, 1, n); e1 = nrm(np.cross(d, [.3, .2, 1])); e2 = np.cross(d, e1); ph = r.uniform(0, 6.28); g = r.choice([-1, 1]); an = ph+g*tours*2*math.pi*t; k = c.k; R_ = R*k*np.clip(t*3.2, 0, 1)*(1-.25*t)
        P = p-N*.006+d[None]*(L*k*(t-.10*t*t))[:, None]+e1[None]*(np.cos(an)*R_)[:, None]+e2[None]*(np.sin(an)*R_)[:, None]+np.array([0, 0, -1.])*(pend*L*k*t**2)[:, None]; NN = e1[None]*np.cos(an)[:, None]+e2[None]*np.sin(an)[:, None]+N*.25
        for i in range(n):
            h = c.bv.find_nearest(Vector(P[i])); q = (P[i]-np.array(h[0]))@np.array(h[1])
            if q < .004: P[i] = np.array(h[0])+np.array(h[1])*.004
        c.tube(P, nrm(NN), larg*k, larg*k*.44, 0, .75)
    for a in (-165, -118, 118, 165): boucle(a, -8 if abs(a) > 140 else 4, .034, .012, .9, .034, D(a, -40), .5)
    for a in (180, -146, -108, -82, 82, 108, 146): boucle(a, 20 if abs(a) > 90 else 26, .042, .0135, 1.0, .037, D(a, -10), .45)
    for a in (-166, -128, -94, -66, 66, 94, 128, 166): boucle(a, 42, .052, .015, 1.1, .038, D(a, 20), .40)
    for a in (-150, -100, -56, -22, 22, 56, 100, 150): boucle(a+4, 60, .062, .0165, 1.2, .039, D(a, 50), .35)
    for a in (-120, 0, 120): boucle(a, 80, .066, .0175, 1.2, .041, D(a, 75), .2)
    for a, e in ((-46, 47), (-26, 45), (-6, 43), (14, 43), (34, 46), (52, 47)): boucle(a, e, .058, .0145, 1.25, .032, D(a-10, 5)+[0, 0, .15], .95)       # boucles qui tombent sur le front
    return c.fin(m, .7)

# ---------------------------------------------------------------- vêtements cousus : coque prise sur le corps, plis sculptés, bords montés
TI = F['helper-tights']; BRAS = [i for i, b in enumerate(OS) if b.startswith(('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal', 'shoulder'))]; MAIN_ = [i for i, b in enumerate(OS) if b.startswith(('wrist', 'finger', 'metacarpal'))]
def plis(u, f, C):
    """Plis sculptés : (u0, angle0, pente, largeur, hauteur, étendue). u : le long du membre (m) ; f : angle autour."""
    h = np.zeros(len(u))
    for u0, f0, pe, la, am, et in C: df = (f-f0+math.pi) % (2*math.pi)-math.pi; x = (u-u0-pe*np.sin(df))/la; h += am*(np.exp(-x*x)-.6*np.exp(-((x-1.45)/1.05)**2))*np.exp(-(df/et)**2)
    return h
def bras_uv(s, R, WR):
    """Le long du bras (0 au coude, en m) et angle autour. Poids du bras."""
    g = np.where(R[:, 0] > 0, 1, -1); Q = R*[1, 1, 1]; Q[:, 0] = np.abs(Q[:, 0]); E, W, S0 = (s.jh[IO[q+'.L']] for q in ('lowerarm01', 'wrist', 'upperarm01')); ax = nrm(W-S0); d = Q-E; t = d@ax; e1 = nrm(np.cross(ax, [0, 1, 0])); e2 = np.cross(ax, e1); r = d-t[:, None]*ax; return t, np.arctan2(r@e2, r@e1), WR[:, BRAS].sum(1), g
def coque(s, nom, garde, ecart, mat, forme=None, lisse=6, detail=None, epais=.004, sub=2, lissage=2, couture=None, haut=None, attrs=None, retard=None, solid_off=1.):
    """Vêtement : faces du corps choisies, écartées, tombantes, subdivisées."""
    V = s.Vn; c = V[TI].mean(1); WF = W0[TI].mean(1); fa = TI[garde(c, WF)]; u, inv = np.unique(fa, return_inverse=True); Q = inv.reshape(-1, 4); Nn = normales(V, TI)[u]; X = V[u].copy(); W = W0[u].copy(); [W.__setitem__((slice(None), IO['lowerarm02.'+q]), W[:, IO['lowerarm02.'+q]]+W[:, [i for i in MAIN_ if OS[i].endswith(q)]].sum(1)) for q in 'LR']; W[:, MAIN_] = 0; L = voisinage(Q, len(u)); Lw = voisinage(Q, len(u), False)
    X = X+Nn*ecart(X, W)[:, None]
    if forme is not None: X = forme(X, W, V[u])
    for _ in range(lisse): X = .5*X+.5*(L@X)
    for _ in range(5): W = .5*W+.5*(Lw@W)
    S, QF = subdiv(Q, len(u), sub); WS = np.asarray(S@W, np.float32); p = Piece(nom, X, QF, W, mat, S, None, lissage, epais, 0, None, None, retard, offs=solid_off); p.WF = WS; R = p.R; at = dict(couture=np.full(len(R), .05), long=R[:, 2], haut=np.zeros(len(R)), delave=np.zeros(len(R)), u=np.zeros(len(R)))
    if couture is not None: Lf = voisinage(QF, len(R)); Wc = WS.astype(np.float64); [None for _ in range(14) if (Wc.__setitem__(slice(None), .4*Wc+.6*(Lf@Wc)) or False)]; at['couture'] = couture(R, Wc)
    if attrs: at.update(attrs(R, WS))
    if detail is not None: H0, H1 = detail(R, WS); p.detail = lambda P, s, H0=H0, H1=H1: H0+sum(H1[k]*max(0., s.flex.get(k, 0)-.12) for k in H1); at['haut'] = H0/max(1e-6, np.abs(H0).max())
    at['cm'] = (np.abs(at['couture']) < .016)*1.
    for k, v in at.items(): p.o.data.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(v, np.float32))
    s.pieces.append(p); p.bords = bords(R, QF); return p
def bords(R, Q):
    E = np.concatenate([Q[:, [i, (i+1) % 4]] for i in range(4)]); k = np.sort(E, 1); u, c = np.unique(k, axis=0, return_counts=True); nb = {}; [(nb.setdefault(a, []).append(b), nb.setdefault(b, []).append(a)) for a, b in u[c == 1].tolist()]; vu, L_ = set(), []
    for d in nb:
        if d in vu: continue
        L = [d]; vu.add(d)
        while True:
            n = [x for x in nb[L[-1]] if x not in vu]
            if not n: break
            L.append(n[0]); vu.add(n[0])
        if len(L) > 8: L_.append(np.array(L))
    return L_
def reech(P, pas, ferme):
    Q = np.vstack([P, P[:1]]) if ferme else P; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; n = max(8, int(d[-1]/pas)); t = np.linspace(0, d[-1], n, endpoint=not ferme); return np.stack([np.interp(t, d, Q[:, j]) for j in range(3)], 1), t
def bande(s, p, P, D, larg, ep, mat, ferme=True, nom='bord', cote=.0062, galbe=.0, dedans=.006, liss=6, sort=0., pas=.005, manchette=None):
    if manchette: ax_ = nrm(np.asarray(D, float)); c_ = P.mean(0); q_ = P-c_; q_ = q_-(q_@ax_)[:, None]*ax_; r_ = np.linalg.norm(q_, axis=1, keepdims=True); P = c_+q_/r_*(.45*r_+.55*r_.mean())
    """Bande cousue (bord-côte, parement, ceinture) : part du bord P, va dans la direction D. Poids repris du vêtement p."""
    P, t = reech(P, pas, ferme); n = len(P)
    def lz(X, k):
        for _ in range(k):
            Y = .5*X+.25*(np.roll(X, 1, 0)+np.roll(X, -1, 0)); 
            if not ferme: Y[0], Y[-1] = X[0], X[-1]
            X = Y
        return X
    P = lz(P, liss); D = D(P) if callable(D) else np.broadcast_to(np.asarray(D, float), P.shape); T = nrm(np.roll(P, -1, 0)-np.roll(P, 1, 0)) if ferme else nrm(np.gradient(P, axis=0)); D = nrm(D-T*(D*T).sum(1, keepdims=True)); N = np.cross(T, D); c = P.mean(0); N = N*(np.sign(((P-c)*N).sum(1).mean()) if ferme else 1.); N = lz(nrm(N), 4)
    prof = [(-dedans, .2), (-dedans*.6, .8), (.08*larg, 1.0), (.5*larg, 1.1+galbe), (.90*larg, 1.0), (larg, .55), (larg*1.01, 0), (larg, -.45), (larg*.5, -.5), (-dedans, -.4)]; K = len(prof); V = np.concatenate([P+D*a+N*(ep*b+sort*max(0, a)/larg) for a, b in prof]); m = n if ferme else n-1; Q = [[j*n+i, j*n+(i+1) % n, ((j+1) % K)*n+(i+1) % n, ((j+1) % K)*n+i] for j in range(K) for i in range(m)]
    if not ferme: Q += [[0, n*1, n*2, n*(K-1)], [n*2, n*3, n*(K-2), n*(K-1)], [n*3, n*4, n*(K-3), n*(K-2)], [n*4, n*5, n*6, n*7]]; Q += [[q+n-1 for q in f][::-1] for f in Q[-4:]]
    W = s.poids_proches(V, 6, (p.R, p.WF)) if not manchette else np.eye(NB, dtype=np.float32)[np.full(len(V), IO['lowerarm02.'+manchette])]; return s.ajoute(nom, V, Q, W, mat, sub=1, attrs=dict(u=np.tile(t, K)*2*math.pi/cote, couture=np.full(len(V), .05), haut=np.zeros(len(V)), delave=np.zeros(len(V)), long=np.tile(t, K)), retard=p.retard)
def cordon(s, p, P, r, mat, nom='cordon', n=None, attrs=None):
    P = np.asarray(P, float); T = nrm(np.gradient(P, axis=0)); u = nrm(np.cross(T, [.1, 1, .2])); v = np.cross(T, u); K = 8; a = np.linspace(0, 2*math.pi, K, endpoint=False); rr = np.broadcast_to(r, len(P)); V = (P[:, None]+(u[:, None]*np.cos(a)[None, :, None]+v[:, None]*np.sin(a)[None, :, None])*rr[:, None, None]).reshape(-1, 3); m = len(P); Q = [[i*K+j, i*K+(j+1) % K, (i+1)*K+(j+1) % K, (i+1)*K+j] for i in range(m-1) for j in range(K)]+[[0, 1, 2, 3], [0, 3, 4, 5], [0, 5, 6, 7]]+[[(m-1)*K+q for q in f] for f in ([3, 2, 1, 0], [5, 4, 3, 0], [7, 6, 5, 0])]
    return s.ajoute(nom, V, Q, s.poids_proches(V, 6, (p.R, p.WF)), mat, sub=1, retard=p.retard)
def sur(s, p, x, z, dos=False, leve=.0):
    """Point du devant du vêtement p en (x, z)."""
    if not hasattr(p, 'bv'): p.bv = BVHTree.FromPolygons(p.R.tolist(), p.Q.tolist())
    q = p.bv.ray_cast(Vector((x, 1. if dos else -1., z)), Vector((0, -1. if dos else 1., 0))); return np.array(q[0])+np.array([0, (1 if dos else -1)*leve, 0]) if q[0] is not None else None
def detail_haut(s, am, bas, tour=1.):
    """Plis d'une veste ou d'un sweat : coudes, poignets, aisselles, bas du dos."""
    k = s.taille/1.75; z1 = s.jh[IO['upperarm01.L']][2]; hz = s.jh[IO['upperleg01.L']][2]
    def d(R, W):
        t, f, a, g = bras_uv(s, R, W); f = f*g; Lw = np.linalg.norm(s.jh[IO['wrist.L']]-s.jh[IO['lowerarm01.L']]); a_ = lis((a-.35)/.4)
        C = [(-.050, .4, .020, .011, .55, 1.5), (-.020, 2.6, -.024, .012, .9, 1.5), (.010, 1.2, .022, .012, .8, 1.7), (.040, 3.0, -.020, .012, .7, 1.4), (.075, .2, .018, .012, .5, 1.5), (Lw-.060, 1.0, .010, .010, .9, 2.4), (Lw-.032, 3.6, -.012, .010, 1.0, 2.6), (Lw-.095, 4.6, .016, .012, .6, 2.0), (-.15, 5., .03, .016, .5, 1.3), (-.115, 2.4, -.03, .016, .55, 1.4)]
        C2 = [(-.034, 2.9, .012, .010, 1., 1.2), (-.008, 3.1, -.012, .010, 1.3, 1.2), (.018, 2.9, .012, .010, 1.1, 1.2), (.046, 3.1, -.010, .011, .7, 1.2)]; hb = plis(t, f, C)*am*a_; hc = plis(t, f, C2)*am*a_
        x, z = R[:, 0], R[:, 2]; ph = np.arctan2(x, -(R[:, 1]-s.ct)); b = hz+bas; T_ = [(b+.065, .5, .02, .013, 1., 1.5), (b+.105, 2.4, -.03, .015, .9, 1.4), (b+.10, -1.6, .03, .014, .9, 1.3), (b+.045, -2.6, .015, .011, .9, 1.4), (b+.16, 1.5, .04, .017, .7, 1.1), (b+.18, -.6, -.04, .018, .5, 1.1), (z1-.075, 1.0, .11, .016, .75, .7), (z1-.075, -1.0, -.11, .016, .75, .7), (z1-.12, 1.35, .10, .015, .5, .6), (z1-.12, -1.35, -.10, .015, .5, .6), (z1-.09, 2.3, -.08, .017, .6, .7), (z1-.09, -2.3, .08, .017, .6, .7)]
        ht = plis(z, ph, T_)*am*tour*(1-a_); return hb+ht, {'coudeL': hc*(g > 0), 'coudeR': hc*(g < 0)}
    return d
def garde_haut(s, bas, col, manche=.965):
    hz = s.jh[IO['upperleg01.L']][2]; nz = s.jh[IO['neck01']]; k = s.taille/1.75; E, Wr = s.jh[IO['lowerarm01.L']], s.jh[IO['wrist.L']]; L = Wr-E
    def g(c, W): br = W[:, BRAS].sum(1) > .5; q = c.copy(); q[:, 0] = np.abs(q[:, 0]); t = ((q-E)@L)/(L@L); return (br & (t < manche)) | (~br & (c[:, 2] > hz+bas) & (c[:, 2] < nz[2]+col*k-.30*np.clip(-(c[:, 1]-nz[1])-.02, 0, .09)))
    return g
def tombe(s, bas, large=0., taille_=0.):
    """Le torse du vêtement tombe droit depuis la poitrine et les omoplates au lieu de mouler le corps."""
    hz = s.jh[IO['upperleg01.L']][2]
    def f(X, W, V):
        a = W[:, BRAS].sum(1) < .45; I = np.where(a)[0]; c = np.array([0, s.ct+.015]); d = X[I][:, :2]-c; r = np.linalg.norm(d, axis=1); ph = np.arctan2(d[:, 0], -d[:, 1]); z = X[I][:, 2]; R = r.copy()
        for i in range(len(I)): dp = np.abs((ph-ph[i]+math.pi) % (2*math.pi)-math.pi); m = (dp < .16) & (z > z[i]) & (z < z[i]+.34); R[i] = max(r[i], (r[m]*(1-.35*(z[m]-z[i]))).max() if m.any() else 0)
        w = lis((s.jh[IO['upperarm01.L']][2]-.03-z)/.10); R = r+(R-r)*w+large*w; X = X.copy(); X[I, :2] = c+d*(R/r)[:, None]; return X
    return f
def coutures_haut(s):
    def f(R, W):
        t, fi, a, g = bras_uv(s, R, W); k = s.taille/1.75; S0 = np.linalg.norm(s.jh[IO['lowerarm01.L']]-s.jh[IO['upperarm01.L']]); em = np.where(a > .42, t+S0*.80, .05); cote = np.where((a < .15) & (R[:, 2] < s.jh[IO['upperarm01.L']][2]-.07*k), R[:, 1]-s.ct-.012, .05); ds = np.where((a > .6) & (t > -S0*.55), np.sin(fi*g-1.55)*.05, .05); o = np.stack([em, cote, ds], 1); return o[np.arange(len(R)), np.abs(o).argmin(1)]
    return f
def _bras_ou(p, L): return p.WF[L][:, BRAS].sum(1).mean() > .5
def veste_nora(coul='#ffc107', ombre='#e08a12', cote='#fff1d2', raye='#24386e'):
    """Veste jaune courte : fermeture ouverte, col montant et poignets en bord-côte crème, poches passepoilées, coutures piquées."""
    def f(s):
        k = s.taille/1.75; m = mat_toile('veste', coul, ombre, 'toile', .62, pique='#ffe08a'); mc = mat_toile('cote_veste', cote, '#d9b98a', 'cote', .8); mr = mat_toile('raye', raye, '#141d44', 'cote', .8); mz = mat_simple('zip', '#d9dde6', .3, .3, 0, 60, .9); hz = s.jh[IO['upperleg01.L']][2]; bas = .092*k; g0 = garde_haut(s, bas, .030); nz = s.jh[IO['neck01']][2]
        ouv = lambda z: .022+.026*lis((z-(nz-.22))/.2); gd = lambda c, W: g0(c, W) & ~((np.abs(c[:, 0]) < ouv(c[:, 2])*k) & (c[:, 1] < s.ct-.0) & (W[:, BRAS].sum(1) < .3))
        ec = lambda X, W: (.0118+.006*lis((1.30*k-X[:, 2])/.2))*k*np.where(W[:, BRAS].sum(1) > .5, .92, 1.)
        lag = lambda R, s: None; hzz = hz+bas; wl = [None]
        def ret(R, s): w = lis((hzz+.24*k-R[:, 2])/(.24*k))*(np.abs(R[:, 0]) < .30*k)*(.55+.45*(R[:, 1] < s.ct)); return w[:, None]*np.asarray(s.lag.get('veste', (0, 0, 0)))[None]
        p = coque(s, 'veste', gd, ec, m, tombe(s, bas, .004*k), 7, detail_haut(s, .0066*k, bas), .0055, couture=coutures_haut(s), retard=ret); up = np.array([0, 0, 1.])
        for L in p.bords:
            P = p.R[L]
            if _bras_ou(p, L): g = np.sign(P[:, 0].mean()); ax = nrm((s.jh[IO['wrist.L']]-s.jh[IO['lowerarm01.L']])*[g, 1, 1]); c = P.mean(0); P = c+(P-c)*.90; bande(s, p, P, ax, .046*k, .0050*k, mc, dedans=.020, manchette='L' if g > 0 else 'R'); [bande(s, p, P+ax*q*k, ax, .0065*k, .0060*k, mr, dedans=0, manchette='L' if g > 0 else 'R') for q in (.012, .025)]
            else:
                z = P[:, 2]; av = P[:, 1] < s.ct-.03; bz = z < z.min()+.028*k; hz_ = z > z.max()-.062*k; 0
                # la boucle est coupée : bas, deux devants, col
                def suite(mask):
                    n = len(P); i0 = next(i for i in range(n) if mask[i] and not mask[i-1]); o = [];
                    for j in range(n):
                        if not mask[(i0+j) % n]: break
                        o.append((i0+j) % n)
                    return P[o]
                runs = []; n = len(P); lab = np.where(bz, 0, np.where(hz_, 2, 1)); i0 = next((i for i in range(n) if lab[i] != lab[i-1]), 0); cur = [i0]
                for j in range(1, n+1):
                    i = (i0+j) % n
                    if j == n or lab[i] != lab[cur[-1]]: runs.append((lab[cur[0]], P[cur])); cur = [i]
                    else: cur.append(i)
                bb = max((r for q, r in runs if q == 0), key=len); cc = max((r for q, r in runs if q == 2), key=len); dv = sorted([r for q, r in runs if q == 1], key=len)[-2:]; cen = bb.mean(0); bb = cen+(bb-cen)*[1.0, 1.0, 1]
                sens = lambda Q: Q if np.cross(Q[len(Q)//2]-Q[0], [0, 0, 1.])@(Q[len(Q)//4]-Q.mean(0)) > 0 else Q[::-1]
                def ori(Q, D): T = Q[len(Q)//2+1]-Q[len(Q)//2]; N = np.cross(T, D); return Q if N@((Q[len(Q)//2]-np.array([0, s.ct, Q[len(Q)//2][2]]))*[1, 1, 0]) > 0 else Q[::-1]
                Db = np.array([0, 0, -1.]); bande(s, p, ori(bb, Db), Db, .052*k, .0052*k, mc, False, dedans=.014, liss=16); Dc = lambda Q: nrm(up+(Q-[0, s.ct+.02, 0])*[1, 1, 0]*-.6); c_ = ori(cc, up); bande(s, p, c_, lambda Q: up*1.+nrm((Q-Q.mean(0))*[1, 1, 0])*.10, .042*k, .0052*k, mc, False, dedans=.012, liss=20); 
                for r in dv:      # fermeture éclair
                    r = r[np.argsort(r[:, 2])]; r = np.vstack([r, ]); g = np.sign(r[:, 0].mean()); D = np.array([-g, 0, 0.]); q = ori(r, D); bande(s, p, q, D, .010*k, .0030*k, m, False, cote=.5, dedans=.010, liss=14); rr, _ = reech(r, .006, False); [rr.__setitem__(slice(1, -1), .5*rr[1:-1]+.25*(rr[:-2]+rr[2:])) for _ in range(20)]; cordon(s, p, rr+[-g*.0115*k, -.002, 0], .0021*k*(1+.35*np.cos(np.arange(len(rr))*math.pi)), mz, 'zip')
        for g in (-1, 1):    # poches
            Q = [sur(s, p, g*x*k, hz+bas+z*k, leve=.001) for x, z in zip(np.linspace(.086, .128, 14), np.linspace(.135, .035, 14))]; Q = np.array([q for q in Q if q is not None])
            if len(Q) > 6: D = np.array([g*1., .25, .35]); Q = Q if np.cross(Q[1]-Q[0], D)[1] < 0 else Q[::-1]; bande(s, p, Q, D, .013*k, .0036*k, mc, False, cote=.004, dedans=.002, liss=3)
    return f
def tshirt(coul='#fbf7ef', ombre='#cfc6d8', bas=-.01):
    def f(s):
        k = s.taille/1.75; hz = s.jh[IO['upperleg01.L']][2]; m = mat_toile('tshirt', coul, ombre); g0 = garde_haut(s, bas, .022); gd = lambda c, W: g0(c, W) & (W[:, BRAS].sum(1) < .75); p = coque(s, 'tshirt', gd, lambda X, W: (.0022+.0036*lis((X[:, 2]-hz-.10*k)/.06))*k, m, None, 4, detail_haut(s, .0022*k, bas), .002)
        L = max(p.bords, key=lambda L: p.R[L][:, 2].mean() if not _bras_ou(p, L) and np.abs(p.R[L][:, 0].mean()) < .05 else -9); bande(s, p, p.R[L], lambda Q: np.array([0, 0, 1.])-nrm((Q-Q.mean(0))*[1, 1, 0])*.55, .014*k, .0024*k, mat_toile('cote_ts', coul, ombre, 'cote'), cote=.0035, liss=16)
    return f
def pantalon_serie(coul, ombre, typ='toile', bas_=.118, cuisse=.098, pique=None, clair=None, long=.030, revers=None, am=.006):
    """Pantalon : large ou droit, plis aux genoux, ourlet épais, ceinture et passants."""
    def f(s):
        k = s.taille/1.75; hx = abs(s.jh[IO['upperleg01.L']][0]); hz = s.jh[IO['upperleg01.L']][2]; gz = s.jh[IO['lowerleg01.L']][2]; an = s.jh[IO['foot.L']]; m = mat_toile('pantalon', coul, ombre, typ, .78, pique, clair)
        axe_ = lambda z: (np.interp(z, [an[2], gz, hz], [abs(an[0]), abs(s.jh[IO['lowerleg01.L']][0]), hx*1.02]), np.interp(z, [an[2], gz, hz], [an[1]+.0, s.jh[IO['lowerleg01.L']][1], s.jh[IO['upperleg01.L']][1]+.004]))
        gd = lambda c, W: (c[:, 2] < hz+.105*k) & (c[:, 2] > .055*k) & (W[:, BRAS].sum(1) < .3) & ~((c[:, 2] < .12*k) & (c[:, 1] < an[1]-.05*k))
        def forme(X, W, V):
            X = X.copy(); g = np.where(X[:, 0] > 0, 1, -1); x = np.abs(X[:, 0]); ax, ay = axe_(X[:, 2]); dx, dy = x-ax, X[:, 1]-ay; r = np.hypot(dx, dy); w = lis((hz-.055*k-X[:, 2])/(.16*k)); Rt = np.interp(X[:, 2], [0, gz, hz-.10*k], [bas_*k, (bas_*.55+cuisse*.45)*k, cuisse*k]); Rn = np.maximum(r+.004, Rt); R = r+(Rn-r)*w; nx, ny = ax+dx/r*R, ay+dy/r*R; nx = np.where((X[:, 2] < hz-.06*k), np.maximum(nx, .006*k), nx); X[:, 0] = g*nx; X[:, 1] = ny; X[:, 2] -= long*k*lis((.26*k-X[:, 2])/(.2*k)); return X
        def uv(R): ax, ay = axe_(R[:, 2]); g = np.where(R[:, 0] > 0, 1, -1); return np.arctan2(np.abs(R[:, 0])-ax, -(R[:, 1]-ay)), g
        def det(R, W):
            f_, g = uv(R); z = R[:, 2]; large = bas_ > .10; b = lis((hz-.02*k-z)/.08); C = [(gz+.045*k, .5, .022, .013, .7, 1.2), (gz+.012*k, -.6, -.022, .013, .7, 1.2), (gz-.035*k, 2.8, .022, .014, .8, 1.4), (gz-.075*k, .3, .02, .015, .55, 1.4), (hz-.055*k, -.6, .05, .013, .8, .8), (hz-.085*k, -.9, .045, .014, .6, .8), (hz-.10*k, 2.6, -.04, .015, .6, 1.)]
            if not large: C += [(.165*k, .4, .014, .013, 1., 1.8), (.130*k, 3., -.016, .012, 1.1, 1.9), (.200*k, 2.0, .02, .015, .7, 1.6), (.10*k, -1., .012, .011, 1., 1.8)]
            else: C += [(.10*k, .2, .02, .018, .7, 1.2), (.17*k, 2.6, -.03, .02, .6, 1.2)]
            h = plis(z, f_, C)*am*k*b
            if large: tb = lis((hz-.08*k-z)/(hz*.8)); h += am*k*(1.35*tb*np.cos(f_*5+g*.6+z*2.5)+.45*tb*np.cos(f_*9+1+g))+.0036*k*lis((hz-z)/.05)*np.exp(-(f_/.055)**2)
            c2 = plis(z, f_, [(gz+.05*k, 2.9, .012, .012, 1., 1.1), (gz+.02*k, 3.3, -.012, .012, 1.3, 1.1), (gz-.012*k, 2.9, .012, .012, 1.3, 1.1), (gz-.045*k, 3.3, -.012, .013, .9, 1.1), (gz+.06*k, .0, -.03, .02, -.4, .8)])*am*k; return h, {'genouL': c2*(g > 0), 'genouR': c2*(g < 0)}
        def cou(R, W): f_, g = uv(R); a = ((f_-math.pi/2+math.pi) % (2*math.pi)-math.pi)*.09; b = np.where(np.abs(f_+math.pi/2) < .6, (f_+math.pi/2)*.09, .05); mi = np.where((R[:, 2] > hz-.09*k), np.where(R[:, 1] < s.ct+.02, R[:, 0]-.003, R[:, 0]), .05); o = np.stack([a, b, mi], 1); return o[np.arange(len(R)), np.abs(o).argmin(1)]
        def att(R, W): f_, g = uv(R); return dict(delave=np.clip(np.cos(f_), 0, 1)**1.5*(.75*np.exp(-((R[:, 2]-.66*k)/(.15*k))**2)+.7*np.exp(-((R[:, 2]-gz)/(.06*k))**2)))
        def ret(R, s): w = lis((gz-R[:, 2])/gz)*(.8 if bas_ > .1 else .25); return w[:, None]*np.where(R[:, :1] > 0, np.asarray(s.lag.get('jambeL', (0, 0, 0)))[None], np.asarray(s.lag.get('jambeR', (0, 0, 0)))[None])
        p = coque(s, 'pantalon', gd, lambda X, W: np.full(len(X), .0085*k), m, forme, 5, det, .004, couture=cou, attrs=att, retard=ret); mb = mat_toile('ourlet', revers or coul, ombre if not revers else '#b9cbe0', typ if not revers else 'toile', .8, pique)
        for L in p.bords:
            P = p.R[L]; d = np.array([0, 0, -1.])
            if P[:, 2].mean() < .3: bande(s, p, P, np.array([0, 0, 1.]) if revers else d, (.036 if revers else .022)*k, (.0062 if revers else .0042)*k, mb, cote=.5, dedans=.004 if revers else .012, liss=10)
            else: bande(s, p, P, -d, .034*k, .0046*k, mb, cote=.5, dedans=.012, liss=20)
    return f
def sweat_ilyes(coul='#5fd0b4', ombre='#2f9a92', cote='#4bbfa6', cord='#fff6e6'):
    """Sweat vert d'eau : capuche posée dans le dos, cordons, poche kangourou, bords-côtes."""
    def f(s):
        k = s.taille/1.75; m = mat_toile('sweat', coul, ombre, 'molleton', .85, pique='#8fe3cd'); mc = mat_toile('cote_sweat', cote, ombre, 'cote', .85); hz = s.jh[IO['upperleg01.L']][2]; nz = s.jh[IO['neck01']]; bas = .005*k; Z0 = hz+bas
        def ret(R, s): w = lis((Z0+.22*k-R[:, 2])/(.22*k))*(np.abs(R[:, 0]) < .3*k)*.7; return w[:, None]*np.asarray(s.lag.get('veste', (0, 0, 0)))[None]
        poly = np.array([[.075, .215], [.125, .125], [.128, .045], [0, .045]])*k; dh = detail_haut(s, .0060*k, bas)
        def dist(R):          # distance signée au bord de la poche
            x, z = np.abs(R[:, 0]), R[:, 2]-Z0; av = R[:, 1] < s.ct-.02; cotes = []
            for a, b in ((poly[0]*0+[0, .215*k], poly[0]), (poly[0], poly[1]), (poly[1], poly[2]), (poly[2], poly[3])): t = b-a; n_ = np.array([-t[1], t[0]])/np.linalg.norm(t); cotes.append((x-a[0])*n_[0]+(z-a[1])*n_[1])
            return np.where(av, np.max(cotes, 0), .05)
        def det(R, W): h, d = dh(R, W); q = dist(R); return h*np.where(q < 0, .6, 1)+.0052*k*lis(-q/.004), d
        ch = coutures_haut(s)
        def cou(R, W): a = ch(R, W); q = dist(R)+.001; return np.where(np.abs(q) < np.abs(a), q, a)
        p = coque(s, 'sweat', garde_haut(s, bas, .024), lambda X, W: (.0122+.006*lis((1.3*k-X[:, 2])/.2))*k, m, tombe(s, bas, .006*k), 7, det, .0055, couture=cou, retard=ret)
        for L in p.bords:
            P = p.R[L]; c = P.mean(0)
            if _bras_ou(p, L): g = np.sign(c[0]); ax = nrm((s.jh[IO['wrist.L']]-s.jh[IO['lowerarm01.L']])*[g, 1, 1]); bande(s, p, c+(P-c)*.90, ax, .050*k, .0052*k, mc, dedans=.022, manchette='L' if g > 0 else 'R')
            elif c[2] < 1.2*k: bande(s, p, c+(P-c)*[1.005, 1.005, 1], [0, 0, -1.], .058*k, .0054*k, mc, dedans=.016, liss=16)
            else: col = P
        # capuche : part de l'encolure, monte, se retourne et retombe dans le dos
        C, _ = reech(col, .0062, True); [None for _ in range(1)]
        for _ in range(14): C = .5*C+.25*(np.roll(C, 1, 0)+np.roll(C, -1, 0))
        i0 = np.argmin(C[:, 1]); C = np.roll(C, -i0, 0); n = len(C); c = C.mean(0); bv = BVHTree.FromPolygons(p.R.tolist(), p.Q.tolist()); K = 16; V = []; up = np.array([0, 0, 1.])
        for i, q0 in enumerate(C):
            N = nrm((q0-c)*[1, 1, 0]); w = (.5-.5*math.cos(2*math.pi*i/n))**.75; ha = (.020+.052*w)*k; de = (.016+.098*w**1.5)*k; bas2 = .070*w**2*k
            for j in range(K):
                z = j/(K-1); a = z*math.pi*1.15; q = q0-up*.004+N*(.002+de*(1-math.cos(a))/2)+up*(ha*math.sin(a)-bas2*z**2.2)+N*.0035*w*math.sin(z*8+i*.12)*z; h = bv.find_nearest(Vector(q)); hn = np.array(h[1]); hp = np.array(h[0]); dd = (q-hp)@hn
                if z > .15 and dd < .010: q = hp+hn*(.010+.004*(1-z))
                V.append(q)
        V = np.array(V); Q = np.array([[i*K+j, i*K+j+1, ((i+1) % n)*K+j+1, ((i+1) % n)*K+j] for i in range(n) for j in range(K-1)]); Lh = voisinage(Q, len(V)); [None]; 
        for _ in range(3): V = .5*V+.5*(Lh@V)
        cv = np.full(len(V), .05); cv[np.arange(len(V)) % K == K-2] = .0; o = s.ajoute('capuche', V, Q, s.poids_proches(V, 8, (p.R, p.WF)), m, solid=.006*k, sub=1, offs=0, attrs=dict(couture=cv, haut=np.zeros(len(V)), long=np.zeros(len(V)), delave=np.zeros(len(V)), u=np.zeros(len(V)))); ml = mat_toile('cordon', cord, '#cdb9a6')
        for g, L in ((-1, .165), (1, .150)):
            P = []; x0, z0 = g*.026*k, C[0][2]+.004
            for z in np.linspace(0, L*k, 16): q = sur(s, p, x0+g*.006*k*math.sin(z*26), z0-.012-z, leve=.0055*k); P.append(q if q is not None else np.array([x0, C[0][1]-.006, z0-z]))
            P = np.array(P); P[0] += [0, .004, .006]; [P.__setitem__(slice(1, -1), .5*P[1:-1]+.25*(P[:-2]+P[2:])) for _ in range(2)]; r = np.full(16, .0030*k); r[-3:-1] = .0044*k; cordon(s, p, P, r, ml)
    return f
def baskets(coul='#fbf8f2', semelle='#ffffff', accent='#e9e2ee', languette=None):
    """Baskets : tige, semelle épaisse, bout et talon rapportés, lacets. Construites au repos puis attachées au pied."""
    def f(s):
        n0 = len(s.objets); s.Vp = s.Vn.copy(); s.pos = np.zeros(3); s.rot = 0; s.repos(); H.chaussures(coul, semelle, .098)['f'](s); nv = s.objets[n0:]; del s.objets[n0:]; pied = (s.Vn[:13380, 2] < .16) & (W0[:13380][:, BRAS].sum(1) < .1); src = (s.Vn[:13380][pied], W0[:13380][pied]); dg = bpy.context.evaluated_depsgraph_get(); mats = {}
        for o in nv:
            ev = o.evaluated_get(dg); me = ev.to_mesh(); V = np.array([v.co[:] for v in me.vertices]); Q = [list(q.vertices) for q in me.polygons]; Q = np.array([q if len(q) == 4 else (q+[q[-1]])[:4] for q in Q]); n = o.name.split('.')[0]; mt = o.data.materials[0]; ev.to_mesh_clear(); W = s.poids_proches(V, 24, src)
            if n == 'chaussure': g = np.sign(V[:, 0].mean()); y0, y1 = V[:, 1].min(), V[:, 1].max(); te = np.where(V[:, 1] < y0+.075, 1., np.where((V[:, 1] > y1-.045) & (V[:, 2] > .035), 2., 0)); mt = mats.setdefault('c', mat_basket(coul, accent)); s.ajoute('chaussure', V, Q, W, mt, attrs=dict(zone=te))
            else: s.ajoute(n, V, Q, W, mt)
            bpy.data.objects.remove(o, do_unlink=True)
    return f
def mat_basket(coul, accent):
    N = Noeuds('basket'); z = N.attr('zone'); c = N.mel(N.op('GREATER_THAN', z, .5), coul, accent); c = N.mel(N.op('LESS_THAN', N.op('ABSOLUTE', N.op('SUBTRACT', N.op('FRACT', z), .5)), .35), c, '#b7adbf'); N.met('Base Color', c); N.met('Roughness', .5); N.met('Coat Weight', .12); a = N.n.new('ShaderNodeAttribute'); a.attribute_name = 'repos'; N.met('Normal', N.relief(N.bruit(240, 3, .5, a.outputs['Vector']), .15, .001)); return N.m
def creer_nora(**k):
    s = Vedette(**{**NORA, **k}); s.lcils = .0085; return s.batir('#9d6a4e', ('#3d1a10', '#e09a42'), cheveux_nora, dict(coul='#4a1020'), [tshirt(), pantalon_serie('#22315f', '#121a3c', bas_=.112, cuisse=.088, pique='#4a62a4', am=.008), veste_nora(), baskets()], levres='#a8484a')
def creer_ilyes(**k):
    s = Vedette(**{**ILYES, **k}); s.lcils = .0045; s.ncils = (5, 0); return s.batir('#cf9d78', ('#0f3a3a', '#6fd6b0'), cheveux_ilyes, dict(coul='#17121a', epais=.0058, arc=.0035, haut=.0205, fin=.6), [pantalon_serie('#9dbfe3', '#6489b8', 'jean', bas_=.070, cuisse=.080, pique='#e8b46a', clair='#d9e9f8', long=.012, revers='#dfeaf5', am=.0055), sweat_ilyes(), baskets('#f4f1ec', '#ffffff', '#3fae95')], levres='#b9705f')
NORA = dict(sexe=0, age=19, taille=1.68, oeil=1.72, ecart=.0042, baisse=-.0055, knez=1.15, muscle=.42, poids=.26, visage={'nose/nose-point-up': .35, 'nose/nose-flaring-decr': .4, 'nose/nose-hump-decr': .3, 'head/head-invertedtriangular': .35, 'chin/chin-width-decr': .45, 'chin/chin-prominent-incr': .25, 'cheek/cheek-bones-incr': .25, 'mouth/mouth-angles-up': .45, 'mouth/mouth-trans-up': .15, 'neck/neck-scale-horiz-decr': .7, 'neck/neck-scale-depth-decr': .6, 'eyes/eye-corner2-up': .35, 'eyes/eye-height1-incr': .6, 'eyes/eye-height2-incr': .8, 'eyes/eye-height3-incr': .6, 'eyes/eye-bag-decr': .8})
ILYES = dict(sexe=1, age=19, taille=1.77, oeil=1.60, ecart=.0036, baisse=-.0045, knez=.95, muscle=.40, poids=.24, visage={'nose/nose-point-up': .15, 'nose/nose-hump-decr': .2, 'nose/nose-flaring-decr': .3, 'head/head-rectangular': .25, 'chin/chin-height-incr': .25, 'chin/chin-bones-incr': .5, 'chin/chin-prominent-incr': .4, 'chin/chin-width-decr': .15, 'cheek/cheek-bones-incr': .35, 'neck/neck-scale-horiz-decr': .5, 'neck/neck-scale-depth-decr': .4, 'mouth/mouth-angles-up': .25, 'mouth/mouth-trans-up': .15, 'ears/ear-wing-incr': .2, 'eyes/eye-height1-incr': .5, 'eyes/eye-height2-incr': .75, 'eyes/eye-height3-incr': .5, 'eyes/eye-bag-decr': .8}, ethnie={'caucasian': .7, 'african': .3})
