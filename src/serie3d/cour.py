"""La cour du vieux lycée. Usage : python src/serie3d/cour.py <vue> <sortie> [largeur] [hauteur] [échantillons]"""
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'outils'))
from serie3d import *
M = 7; HM = .155; GM = .34; ZP = M*HM            # 7 marches ; palier
AX = 2.75; RA = .92; ZS = ZP+2.75                # entraxe des arcades, rayon, naissance de l'arc
ZE = ZP+4.45                                     # bas de l'entablement
def fronton(pi, r=RA): return ZS+r

def vantaux(cx, y, bois, boisf, verre, laiton, porte=True, z0=ZP, r=RA-.10, carre=None):
    """Menuiserie d'une arcade : dormant, imposte en éventail, puis deux battants à petits carreaux."""
    ep = .055; Y = lambda a, b: (y+a, y+b); zt = ZS-.02; boite((cx-RA-.05, y-.05, zt-.06), (cx+RA+.05, y+.09, zt+.07), boisf, .012); boite((cx-RA-.05, y-.075, zt+.035), (cx+RA+.05, y+.02, zt+.075), boisf, .012)
    # dormant (cadre en arc)
    ext = arche(cx, z0, ZS, RA+.03); inte = arche(cx, z0+.0, ZS, r); plaque([ext+inte[::-1]], *Y(-.045, .10), boisf, .010, 'dormant')
    # éventail
    a = np.linspace(0, math.pi, 40); plaque([[(cx+r*1.01*math.cos(t), ZS+.05+(r*1.0-.03)*math.sin(t)) for t in a]], *Y(.03, .042), verre, .002, 'verre'); rr = .30
    for t in np.linspace(0, math.pi, 8)[1:-1]: d = np.array([math.cos(t), 0, math.sin(t)]); p = np.array([cx, y, ZS+.05]); P = [p+d*rr, p+d*(r+.01)]; moulure(P, np.array([0, -1., 0]), np.cross(d, [0, 1., 0]), arrondir([(-.05, -.019), (.012, -.019), (.028, -.008), (.028, .008), (.012, .019), (-.05, .019)], .004, 2), bois)
    for q, e in ((rr, .024), (r*.70, .016)):
        P = np.array([[cx+q*math.cos(t), y, ZS+.05+q*math.sin(t)] for t in a]); N_ = np.broadcast_to([0, -1., 0], P.shape); B_ = (P-[cx, y, ZS+.05])/q; moulure(P, N_, B_, arrondir([(-.05, -e), (.014, -e), (.032, -e*.4), (.032, e*.4), (.014, e), (-.05, e)], .004, 2), bois)
    P = [[cx+.09*math.cos(t), y-.03, ZS+.075+.09*math.sin(t)] for t in a]; plaque([[(p[0], p[2]) for p in P]], y-.04, y+.03, boisf, .01)
    # battants
    haut = zt-.06
    for g in (-1, 1):
        x0, x1 = sorted((cx+g*.006, cx+g*(r-.004))); la = x1-x0; mo = .095; bas = z0+.02; tr = z0+1.02 if porte else z0+.30; zi = (bas+mo*1.7, tr, haut-mo)
        trous = [[(x0+mo, tr+mo*.55), (x0+mo, haut-mo), (x1-mo, haut-mo), (x1-mo, tr+mo*.55)], [(x0+mo, bas+mo*1.7), (x0+mo, tr-mo*.55), (x1-mo, tr-mo*.55), (x1-mo, bas+mo*1.7)]]
        plaque([[(x0, bas), (x1, bas), (x1, haut), (x0, haut)]]+trous, *Y(0, ep), bois, .007, 'battant')
        # verre et petits bois
        X0, X1, Z0, Z1 = x0+mo, x1-mo, tr+mo*.55, haut-mo; boite((X0-.01, y+.026, Z0-.01), (X1+.01, y+.034, Z1+.01), verre, 0); nx, nz = 2, 4 if porte else 6
        for i in range(1, nx+0): x = X0+(X1-X0)*i/nx; boite((x-.012, y+.006, Z0-.01), (x+.012, y+.05, Z1+.01), bois, .005)
        for i in range(1, nz): z = Z0+(Z1-Z0)*i/nz; boite((X0-.01, y+.008, z-.012), (X1+.01, y+.05, z+.012), bois, .005)
        for (a0, a1, b0, b1) in ((X0, X1, Z0, Z1), (X0, X1, bas+mo*1.7, tr-mo*.55)):     # baguette moulurée
            C = np.array([[a0, y, b0], [a1, y, b0], [a1, y, b1], [a0, y, b1]]); c = C.mean(0); dedans = np.sign(c-C)*[1, 0, 1]; prof = arrondir([(-.012, -.004), (.010, -.004), (.014, .004), (.006, .012), (.004, .018), (-.03, .020)], .003, 2)
            moulure(C, np.array([0, -1., 0]), dedans, prof, boisf, True)
        # panneau du bas, en pointe de diamant adoucie
        a0, a1, b0, b1 = X0-.005, X1+.005, bas+mo*1.7-.005, tr-mo*.55+.005; boite((a0, y+.028, b0), (a1, y+.045, b1), bois, 0); e = .055; f = .045; V = [(a0+f*.4, y+.028, b0+f*.4), (a1-f*.4, y+.028, b0+f*.4), (a1-f*.4, y+.028, b1-f*.4), (a0+f*.4, y+.028, b1-f*.4), (a0+f+e, y+.004, b0+f+e), (a1-f-e, y+.004, b0+f+e), (a1-f-e, y+.004, b1-f-e), (a0+f+e, y+.004, b1-f-e)]
        maille('panneau', V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], bois, True, arrondi=.008, angle=8)
        if porte:
            xh = cx+g*.058; tour([(0, 0), (.026, 0), (.026, .004), (.010, .010), (.009, .036), (.020, .044), (.027, .056), (.024, .070), (.012, .078), (0, .079)], (0, 0, 0), laiton, 28, 'poignee').matrix_world = Matrix.Translation((xh, y, z0+1.12)) @ Matrix.Rotation(math.pi/2, 4, 'X'); boite((xh-.024, y-.006, z0+.98), (xh+.024, y+.003, z0+1.22), laiton, .003)
            boite((x0+.04, y-.006, bas+.02), (x1-.04, y+.004, bas+.13), laiton, .003)
    if porte: boite((cx-.022, y-.022, z0+.02), (cx+.022, y+.01, haut), boisf, .009)
def colonne(x, y, pi, pit):
    """Colonne ronde : piédestal, base attique, fût galbé, chapiteau à feuilles, tailloir."""
    z = ZP; ped = .62; boite((x-.27, y-.27, z), (x+.27, y+.27, z+.10), pit, .014, .4); boite((x-.235, y-.235, z+.10), (x+.235, y+.235, z+ped-.09), pit, .014, .7)
    C = np.array([[x-1, y-1, 0], [x+1, y-1, 0], [x+1, y+1, 0], [x-1, y+1, 0]]); S = np.sign(C-[x, y, 0])*[1, 1, 0]; moulure([[x+a*.235, y+b*.235, z+.10] for a, b in S[:, :2]], S, np.array([0, 0, 1.]), arrondir([(.035, 0), (.035, .012), (.012, .040), (0, .05)], .006), pi, True); moulure([[x+a*.235, y+b*.235, z+ped-.10] for a, b in S[:, :2]], S, np.array([0, 0, 1.]), arrondir([(0, 0), (.010, .015), (.038, .045), (.045, .06), (.045, .10), (-.30, .10)], .006), pi, True)
    zb = z+ped; r = .185; tore = lambda c, h, e: [(c+e*math.cos(t), h+e*math.sin(t)) for t in np.linspace(-math.pi/2, math.pi/2, 9)]; P = [(.0, 0), (r*1.36, 0)]+tore(r*1.24, .034, .034)[0:]+[(r*1.22, .072), (r*1.13, .085), (r*1.10, .100), (r*1.13, .116), (r*1.16, .122)]+tore(r*1.10, .143, .020)+[(r*1.06, .168), (r*1.01, .185)]
    zc = ZE-.02; h = zc-zb; hc = .36; f0 = .185; f1 = h-hc; fut = [(r*(1-.14*max(0, (t-.33)/.67)**1.7), f0+(f1-f0)*t) for t in np.linspace(0, 1, 24)]; r1 = r*.86; P += fut+tore(r1+.004, f1+.014, .013)+[(r1*.98, f1+.032), (r1*.98, f1+.06), (r1*1.02, f1+.14), (r1*1.16, f1+.21), (r1*1.42, f1+.26), (r1*1.46, f1+.275), (r1*1.40, f1+.285), (0, f1+.285)]; tour(P, (x, y, zb), pit, 72, 'colonne', .5)
    for rang, (n, ha, de, zz) in enumerate(((8, .15, .055, f1+.035), (8, .20, .085, f1+.045))):      # feuilles sculptées, recourbées
        for k in range(n):
            a = 2*math.pi*(k+.5*rang)/n; d = np.array([math.cos(a), math.sin(a), 0]); t_ = np.array([-math.sin(a), math.cos(a), 0]); V = []; J, I = 12, 7
            for j in range(J):
                q = j/(J-1); la = .060*(math.sin(math.pi*min(1, q*.80+.20))**.7)*(1-.35*q); ou = r1*1.0+.012+de*q**2.6; hz = zz+ha*(q-.22*max(0, q-.78)/.22); ou += .012*max(0, q-.8)/.2
                for i in range(I): u = i/(I-1)*2-1; V.append(np.array([x, y, zb+hz])+d*(ou-.016*u*u+.007*(1-abs(u))**3+.004*math.cos(u*9)*(1-q))+t_*u*la)
            o = maille('feuille', V, [[j*I+i, j*I+i+1, (j+1)*I+i+1, (j+1)*I+i] for j in range(J-1) for i in range(I-1)], pit, True, [.6]*len(V)); s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = .012; s.offset = 0; s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
    zt = zb+f1+.28; e = .27; n = 14; T = []                                                                    # tailloir aux côtés creusés
    for c in range(4):
        A, B_ = np.array([[-e, -e], [e, -e], [e, e], [-e, e]])[[c, (c+1) % 4]]; no = np.array([(B_-A)[1], -(B_-A)[0]])/np.linalg.norm(B_-A)
        T += [A+(B_-A)*(.06+.88*u)-no*.035*math.sin(math.pi*u) for u in np.linspace(0, 1, n)]
    T = np.array(T); nn = len(T); pr = arrondir([(-.24, 0), (0, .004), (0, .035), (.012, .045), (.018, .075), (-.2, .078)], .005); N_ = np.c_[T/np.linalg.norm(T, axis=1, keepdims=True), np.zeros(nn)]; moulure(np.c_[T+[x, y], np.full(nn, zt)], N_, np.array([0, 0, 1.]), pr, pit, True)
def corniche(x0, x1, y, z, prof, mat, retour=.8):
    """Corniche droite qui tourne aux deux bouts."""
    P = np.array([[x0, y+retour, z], [x0, y, z], [x1, y, z], [x1, y+retour, z]]); N_ = np.array([[-1, 0, 0], [-1, -1, 0], [1, -1, 0], [1, 0, 0]], float); return moulure(P, N_, np.array([0, 0, 1.]), prof, mat)
def lanterne(x, y0, z, fer, verre):
    """Lanterne en fer pendue à une potence en volute. y0 : nu du mur."""
    av = .62; y = y0-av; boite((x-.045, y0-.02, z+.30), (x+.045, y0+.01, z+.82), fer, .008); fil([(x, y0, z+.74), (x, y0-.2, z+.755), (x, y-.05, z+.74), (x, y-.10, z+.755), (x, y-.115, z+.79), (x, y-.09, z+.81)], .014, fer)
    v = [(x, y0-.02-.40*(1-math.cos(t*math.pi/2)), z+.34+.385*math.sin(t*math.pi/2)) for t in np.linspace(0, 1, 16)]; fil(v, .011, fer); sp = [(x, y0-.13+(.085-.075*t)*math.cos(t*9+1.9), z+.62+(.085-.075*t)*math.sin(t*9+1.9)) for t in np.linspace(0, 1, 34)]; fil(sp, .008, fer)
    for k in range(5):
        q = [(x+(.014*math.cos(a) if k % 2 else 0), y+(0 if k % 2 else .014*math.cos(a)), z+.725-k*.034+.022*math.sin(a)) for a in np.linspace(0, 2*math.pi, 16, endpoint=False)]; fil(q, .0042, fer, True, 3)
    a6 = [(math.cos(a), math.sin(a)) for a in np.linspace(0, 2*math.pi, 6, endpoint=False)]; h0, h1, r0, r1 = z+.02, z+.40, .105, .155
    for (r_a, za, r_b, zb) in ((r0, h0, r1, h1),):
        for c, s in a6: fil([(x+r_a*c, y+r_a*s, za), (x+r_b*c, y+r_b*s, zb)], .0095, fer)
        for r_, zz, e in ((r0, h0, .013), (r1, h1, .015), ((r0+r1)/2, (h0+h1)/2, .006)): fil([(x+r_*c, y+r_*s, zz) for c, s in a6], e, fer, True)
        V = [(x+r_*.96*c, y+r_*.96*s, zz) for r_, zz in ((r_a, za), (r_b, zb)) for c, s in a6]; maille('vl', V, [(i, (i+1) % 6, 6+(i+1) % 6, 6+i) for i in range(6)], verre, False)
    pr = [(.0, h0-.05), (.02, h0-.045), (.028, h0-.02), (r0*1.02, h0-.008), (r0*1.04, h0+.004), (0, h0+.005)]; tour([(r, q-0) for r, q in pr], (x, y, 0), fer, 6); tour([(0, h1), (r1*1.18, h1), (r1*1.20, h1+.014), (r1*.72, h1+.085), (r1*.40, h1+.125), (r1*.42, h1+.140), (.022, h1+.165), (.026, h1+.18), (0, h1+.195)], (x, y, 0), fer, 6)
    tour([(0, h0+.0), (.028, h0+.0), (.028, h0+.02), (.017, h0+.03), (.017, h0+.16), (.006, h0+.165), (0, h0+.165)], (x, y, 0), mat_uni('bougie', '#fff0c8', .5, emission=2.2), 16)
def pavage(x0, x1, y0, y1, mat, exclu=None):
    """Pavés en vrais petits blocs, rangs décalés."""
    g = np.random.default_rng(3); pw, ph = .30, .165; B = []; j = 0; y = y1-ph/2
    while y > y0:
        x = x0+(j % 2)*pw/2+g.uniform(-.02, .02)
        while x < x1:
            w = pw*g.uniform(.86, 1.14)
            if not (exclu and exclu(x+w/2, y)): B.append((x+w/2, y, -.06+g.normal()*.0022, w/2-.006, ph/2-.006, .06, g.random()))
            x += w
        y -= ph; j += 1
    blocs(B, mat, .016, 'paves')
def ailes(pi, pit, bois, boisf, verre, ardoise, toit, creme):
    """Bâtiments autour de la cour et toits voisins : vus de loin et depuis le ciel."""
    for g in (-1, 1):
        X = g*9.4; xi, xe = X, X+g*7; H = 8.1; boite((xi, -16, -.2), (xe, 3., H), pi, .015)
        for z, pr in ((4.3, .10), (H, .22)): P = np.array([[xi, 3., z], [xi, -16., z]]); moulure(P, np.array([-g*1., 0, 0]), np.array([0, 0, 1.]), arrondir([(-.05, -.20), (.02, -.20), (.03, -.12), (pr*.6, -.05), (pr, -.02), (pr, .05), (-.05, .07)], .01), pit)
        for y in np.arange(-14.4, 2.4, 2.8):
            for z0, hz in ((1.15, 2.2), (5.2, 1.95)):
                x_ = xi-g*.02; boite((x_-.09, y-.70, z0-.12), (x_+.05, y+.70, z0-.0), pit, .012, .5)
                for a, b in (((y-.68, z0), (y-.56, z0+hz)), ((y+.56, z0), (y+.68, z0+hz)), ((y-.72, z0+hz), (y+.72, z0+hz+.16))): boite((x_-.05, a[0], a[1]), (x_+.05, b[0], b[1]), pit, .012, .7)
                boite((x_-.004, y-.56, z0), (x_+.05, y+.56, z0+hz), verre, 0)
                for q in (-.55, 0, .55): boite((x_-.03, y+q-.035, z0), (x_+.03, y+q+.035, z0+hz), bois, .006)
                for q in np.linspace(0, hz, 5): boite((x_-.022, y-.56, z0+q-.018), (x_+.03, y+.56, z0+q+.018), bois, .005)
        toiture(sorted((xi-g*.25, xe+g*.25)), (-16.3, 3.3), H+.05, 2.7, ardoise, axe='y')
    r = np.random.default_rng(8)
    for x, y, w, d, h in ((-19, 13, 10, 9, 8), (-7, 17, 9, 9, 9.5), (5, 19, 9, 9, 8.5), (16, 14, 11, 9, 9), (-24, -4, 9, 12, 7), (25, -4, 9, 12, 8), (-20, -24, 12, 10, 7), (-6, -29, 11, 9, 8), (7, -28, 11, 9, 7), (20, -24, 11, 10, 8), (30, 14, 12, 10, 7), (-33, 12, 12, 10, 7)):
        boite((x-w/2, y-d/2, -.2), (x+w/2, y+d/2, h), creme, .02); ax = 'x' if r.random() < .6 else 'y'; toiture((x-w/2-.3, x+w/2+.3), (y-d/2-.3, y+d/2+.3), h, 3., toit if r.random() < .6 else ardoise, axe=ax); cx, cy = x+r.uniform(-2, 2), y+r.uniform(-1, 1); boite((cx-.4, cy-.3, h+1), (cx+.4, cy+.3, h+3.9), creme, .02); [tour([(.12, 0), (.13, .1), (.10, .4), (.12, .42), (0, .42)], (cx+q, cy, h+3.9), toit, 14) for q in (-.2, .2)]
def toiture(xs, ys, z, h, mat, axe='x', croupe=1.6):
    """Toit à croupes en vraies tuiles qui se chevauchent."""
    (x0, x1), (y0, y1) = xs, ys; B = []; g = np.random.default_rng(int(abs(x0*7+y0*3)) % 999)
    if axe == 'y': x0, x1, y0, y1 = y0, y1, x0, x1
    ym = (y0+y1)/2; dd = (y1-y0)/2; V, F_, T = [], [], []; p = .34; tw = .30; L = math.hypot(dd, h); n = int(L/p)
    def pose(o, u, v, larg):          # o : coin bas ; u : le long du bas ; v : vers le haut de la pente ; larg(t) : (début, fin)
        nn = np.cross(u, v); nn = nn/np.linalg.norm(nn)
        for j in range(n+1):
            a, b = larg(min(1, j/n)); k = max(1, int((b-a)/tw)); w = (b-a)/k
            for i in range(-(j % 2), k):
                s0, s1 = max(a, a+(i+.5*(j % 2))*w)+.006, min(b, a+(i+1+.5*(j % 2))*w)-.006
                if s1-s0 < .03: continue
                q = o+v*(j*p); lv = p*1.25; z_ = .035+g.normal()*.004; b0 = len(V); V.extend([q+u*s0+nn*z_, q+u*s1+nn*z_, q+u*s1+v*lv+nn*.012, q+u*s0+v*lv+nn*.012, q+u*s0+nn*(z_-.022), q+u*s1+nn*(z_-.022), q+u*((s0+s1)/2)-v*.03+nn*(z_+.002), q+u*((s0+s1)/2)-v*.03+nn*(z_-.022)]); F_.extend([[b0, b0+6, b0+1, b0+2, b0+3], [b0+4, b0+7, b0+6, b0], [b0+7, b0+5, b0+1, b0+6]]); T.extend([g.random()]*8)
    a = lambda *q: np.array(q, float); v1 = a(0, dd, h)/L; pose(a(x0, y0, z), a(1, 0, 0), v1, lambda t: (croupe*t, x1-x0-croupe*t)); v2 = a(0, -dd, h)/L; pose(a(x1, y1, z), a(-1, 0, 0), v2, lambda t: (croupe*t, x1-x0-croupe*t))
    Lc = math.hypot(croupe, h); s = L/Lc; pose(a(x0, y1, z), a(0, -1, 0), a(croupe, 0, h)/L, lambda t: (dd*t, 2*dd-dd*t)); pose(a(x1, y0, z), a(0, 1, 0), a(-croupe, 0, h)/L, lambda t: (dd*t, 2*dd-dd*t)); V = np.array(V)
    if axe == 'y': V = V[:, [1, 0, 2]]; F_ = [f[::-1] for f in F_]
    AR = np.array([[[xa, yb, z+.05], [xa+c_, ym, z+h+.05]] for xa, c_ in ((x0, croupe), (x1, -croupe)) for yb in (y0, y1)]); [fil(q if axe == 'x' else q[:, [1, 0, 2]], .075, mat) for q in AR]
    maille('toit', V, F_, mat, False, T); K = np.array([[x0+croupe, ym, z+h+.04], [x1-croupe, ym, z+h+.04]]); K = K if axe == 'x' else K[:, [1, 0, 2]]; fil(K, .09, mat)
def mat_tuile(nom, a, b): N = Noeuds(nom); N.met('Base Color', N.mel(N.attr('teinte'), a, b)); N.met('Roughness', .6); return N.m
def corps(simple=False):
    """Façade principale : arcades, colonnes, étage, corniches, toit."""
    pi = mat_pierre(); pit = mat_pierre('pierre_taillee', '#e6cdbb', '#d6b0a8', '#f1e0d0', None, True); lisse = mat_pierre('pierre_lisse', '#e6cdbb', '#d6b0a8', '#f1e0d0', None); bois = mat_bois(); boisf = mat_bois('bois_fonce', '#a34c14', '#c9691f', '#7a330c'); verre = mat_verre(); laiton = mat_uni('laiton', '#e0a63c', .28, 1.); fer = mat_uni('fer', '#2b2a35', .45, .6, .2, .3, 90); pave = mat_pave(); sombre = mat_uni('interieur', '#2c3550', .9)
    ardoise = mat_tuile('ardoise', '#5b6790', '#7f8bb4'); toit = mat_tuile('tuile', '#c4684a', '#e09468'); creme = mat_pierre('creme', '#e6d2c0', '#d8b8ac', '#f0e3d4', None); W = 5.85; Z2 = ZE+.62; ZH = Z2+3.55; feu = mat_feuille(); feu2 = mat_feuille('#2f7a4a', '#7dbb55', 'feuille2'); fl = mat_feuille('#e0567a', '#ffb0b8', 'fleur')
    trous = [arche(k*AX, ZP-.05, ZS, RA) for k in (-1, 0, 1)]; trous[0] = arche(-AX, ZP+.62, ZS, RA); trous[2] = arche(AX, ZP+.62, ZS, RA); trous[1][0] = (RA, ZP); trous[1][-1] = (-RA, ZP)
    bord = [(-W, 0), (W, 0), (W, ZE+.05), (-W, ZE+.05)]; plaque([bord]+trous, 0, .95, pi, .018, 'mur'); 
    for k in (-1, 0, 1):
        cx = k*AX; r = RA+.0; ns = 15; jo = .0035; z0 = ZP if k == 0 else ZP+.62                               # claveaux en relief et clé
        for i in range(ns):
            a0, a1 = math.pi*i/ns, math.pi*(i+1)/ns; cle = i == ns//2; e0, e1 = r-.004, r+(.40 if cle else .29); ex = .035 if cle else 0; m = .0; a0 += jo/r/2-(.012 if cle else 0); a1 -= jo/r/2-(.012 if cle else 0); s = 6; an = np.linspace(a0, a1, s); C = [(cx+e1*math.cos(t), ZS+e1*math.sin(t)) for t in an]+[(cx+e0*math.cos(t), ZS+e0*math.sin(t)) for t in an[::-1]]; n = len(C)
            V = [(x, -.05-ex, z) for x, z in C]+[(x, .25, z) for x, z in C]; maille('claveau', V, [list(range(n)), list(range(n, 2*n))[::-1]]+[[j, n+j, n+(j+1) % n, (j+1) % n] for j in range(n)], pit, True, [((i*7+k*5) % 11)/10]*2*n, .010, 3, angle=50)
        a = np.linspace(0, math.pi, 64); P = np.stack([cx+(r+.29)*np.cos(a), np.full(64, -.05), ZS+(r+.29)*np.sin(a)], 1); B_ = np.stack([np.cos(a), 0*a, np.sin(a)], 1); moulure(P, np.array([0, -1., 0]), B_, arrondir([(-.06, -.004), (.020, -.004), (.045, .012), (.050, .030), (.030, .045), (.030, .055), (.012, .070), (-.06, .074)], .005), lisse)
        for g in (-1, 1):       # imposte moulurée au départ de l'arc
            x = cx+g*(r+.145); P = np.array([[x-.165, .6, ZS-.10], [x-.165, 0, ZS-.10], [x+.165, 0, ZS-.10], [x+.165, .6, ZS-.10]]); N_ = np.array([[-1, 0, 0], [-1, -1, 0], [1, -1, 0], [1, 0, 0]], float); moulure(P, N_, np.array([0, 0, 1.]), arrondir([(-.05, 0), (.012, .0), (.016, .03), (.045, .065), (.055, .075), (.055, .105), (-.05, .11)], .005), lisse)
            for q, zz in enumerate(np.arange(z0, ZS-.12, .33)): h = min(.33, ZS-.10-zz); boite((x-.151+(0 if g > 0 else -.0), -.035, zz+.0018), (x+.151, .3, zz+h-.0018), pit, .010, ((q*3+k+g) % 7)/6)
        vantaux(cx, .60 if k == 0 else .42, bois, boisf, verre, laiton, k == 0, z0)
        boite((cx-RA-.1, 1.05, z0), (cx+RA+.1, 1.10, ZS+RA+.1), sombre, 0)
        if k: boite((cx-RA-.34, -.17, z0-.10), (cx+RA+.34, .5, z0+.028), pit, .014, .5); [boite((cx+q-.09, -.12, z0-.32), (cx+q+.09, .1, z0-.10), pit, .02, .3) for q in (-.95, .95)]
        else: boite((cx-RA, -.02, ZP-.1), (cx+RA, .7, ZP+.02), pit, .012, .4)
    for x in (-1.5*AX, -.5*AX, .5*AX, 1.5*AX): colonne(x, -.42, lisse, pit); boite((x-.24, -.06, ZP), (x+.24, .1, ZE), pi, .014)
    # entablement : architrave à trois bandeaux, frise, corniche à denticules
    zc = ZE; yo = -.62; boite((-W-.0, yo+.02, zc), (W, .4, zc+.60), pi, .01); corniche(-W, W, yo, zc, arrondir([(-.05, 0), (.0, 0), (.0, .07), (.014, .072), (.014, .15), (.028, .152), (.028, .17), (.045, .20), (.05, .215), (-.05, .22)], .005), lisse)
    corniche(-W, W, yo, zc+.42, arrondir([(-.05, 0), (.012, 0), (.02, .02), (.05, .045), (.055, .05), (.055, .10), (.15, .105), (.20, .108), (.20, .165), (.215, .17), (.225, .19), (.262, .235), (.268, .25), (.268, .27), (-.25, .31)], .006), lisse); B = [(x, yo-.085, zc+.495, .032, .035, .032, .5) for x in np.arange(-W, W, .118)]; blocs(B, pit, .006, 'denticules')
    # étage
    f2 = [[(k*AX-.62, Z2+.75), (k*AX+.62, Z2+.75)]+[(k*AX+.62*math.cos(t), Z2+2.35+.20*math.sin(t)) for t in np.linspace(0, math.pi, 16)] for k in (-1, 0, 1)]; plaque([[(-W, zc+.5), (W, zc+.5), (W, ZH), (-W, ZH)]]+f2, 0, .7, pi, .018, 'etage')
    for k in (-1, 0, 1):
        cx = k*AX; C = [np.array(q) for q in f2[k+1]]; P = np.array([[cx+.62, 0, Z2+.72]]+[[cx+.62*math.cos(t), 0, Z2+2.35+.20*math.sin(t)] for t in np.linspace(0, math.pi, 16)]+[[cx-.62, 0, Z2+.72]]); T_ = np.gradient(P, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); B_ = np.cross(T_, [0, -1., 0])*-1; B_ = B_*np.sign((B_*(P-[cx, 0, Z2+1.6])).sum(1, keepdims=True)); moulure(P, np.array([0, -1., 0]), B_, arrondir([(-.2, -.002), (.03, -.002), (.03, .05), (.045, .06), (.055, .11), (.075, .13), (.075, .155), (-.05, .16)], .006), lisse)
        boite((cx-.85, -.16, Z2+.62), (cx+.85, .2, Z2+.73), pit, .014, .5); boite((cx-.09, -.12, Z2+2.52), (cx+.09, .05, Z2+2.82), pit, .014, .8); y = .30; plaque([[(a_, b_) for a_, b_ in f2[k+1]]], y+.03, y+.04, verre, .001)
        for x in (-.60, -.03, .03, .60): boite((cx+x-.035, y-.02, Z2+.72), (cx+x+.035, y+.05, Z2+2.6), bois, .007)
        for q in (.77, 1.28, 1.80, 2.32): boite((cx-.62, y-.01, Z2+q-.022), (cx+.62, y+.05, Z2+q+.022), bois, .006)
        for g in (-1, 1): boite((cx+g*.32-.01, y, Z2+.72), (cx+g*.32+.01, y+.05, Z2+2.6), bois, .005)
        boite((cx-.7, .72, Z2+.6), (cx+.7, .75, Z2+2.7), sombre, 0); boite((cx-.66, -.43, Z2+.70), (cx+.66, -.16, Z2+.90), mat_uni('terre', '#c96f4c', .7, 0, 0, .2), .02) if k else None
        if k: boite((cx-.70, -.45, Z2+.62), (cx+.70, -.1, Z2+.70), pit, .012, .4); [buisson((cx+q, -.30, Z2+.95), (.26, .17, .17), feu, 420, .045, 30+int(q*10)+k) for q in (-.42, 0, .42)]; buisson((cx, -.33, Z2+1.0), (.62, .20, .17), fl, 330, .032, 20+k, lobes=14)
    for x in (-1.5*AX, -.5*AX, .5*AX, 1.5*AX): boite((x-.22, -.10, Z2+.10), (x+.22, .1, ZH-.18), pi, .014); boite((x-.27, -.15, Z2+.0), (x+.27, .1, Z2+.16), pit, .014, .4); corniche(x-.22, x+.22, -.10, ZH-.40, arrondir([(-.05, 0), (.01, 0), (.012, .03), (.04, .07), (.055, .09), (.055, .15), (-.05, .16)], .005), lisse, .1)
    corniche(-W, W, 0, ZH-.16, arrondir([(-.05, 0), (.03, 0), (.035, .05), (.07, .09), (.085, .10), (.085, .19), (.30, .20), (.36, .203), (.36, .28), (.38, .29), (.40, .32), (.45, .385), (.46, .40), (.46, .43), (-.2, .48)], .007), lisse); B = [(x, -.17, ZH-.005, .055, .10, .045, .5) for x in np.arange(-W, W+.01, .30)]; blocs(B, pit, .010, 'modillons'); toiture((-W-.42, W+.42), (-.42, 6.4), ZH+.30, 2.7, ardoise); boite((-W, .7, 0), (W, 6., ZH+.2), creme, 0)
    # horloge au centre du toit
    zc_ = ZH+1.05; y = -.12; a = np.linspace(0, 2*math.pi, 72, endpoint=False); plaque([[(-1.0, ZH+.28), (1.0, ZH+.28), (1.0, zc_+.0)]+[(1.0*math.cos(t), zc_+.0+.86*math.sin(t)) for t in np.linspace(0, math.pi, 40)]+[(-1., zc_)]], y, 1.4, lisse, .02, 'lucarne'); P = np.stack([1.0*np.cos(np.linspace(0, math.pi, 48)), np.full(48, y), zc_+.86*np.sin(np.linspace(0, math.pi, 48))], 1); B_ = np.stack([np.cos(np.linspace(0, math.pi, 48)), 0*P[:, 0], np.sin(np.linspace(0, math.pi, 48))], 1); moulure(P, np.array([0, -1., 0]), B_, arrondir([(-1.4, -.06), (.02, -.06), (.05, -.02), (.10, 0), (.12, .02), (.12, .07), (-1.4, .09)], .008), lisse)
    P = np.stack([.56*np.cos(a), np.full(72, y), zc_+.08+.56*np.sin(a)], 1); B_ = np.stack([np.cos(a), 0*a, np.sin(a)], 1); moulure(P, np.array([0, -1., 0]), B_, arrondir([(-.02, -.05), (.03, -.05), (.05, 0), (.05, .03), (.02, .06), (-.02, .06)], .006), laiton, True); plaque([[(.55*math.cos(t), zc_+.08+.55*math.sin(t)) for t in a]], y-.012, y+.03, mat_uni('cadran', '#fbf3e2', .4), .002)
    for i in range(12): t = i*math.pi/6; q = np.array([math.sin(t), 0, math.cos(t)]); o = np.array([0, y-.018, zc_+.08]); fil([o+q*(.40 if i % 3 else .37), o+q*.48], .009 if i % 3 else .014, fer)
    for t, l_, e in ((math.radians(-55), .24, .017), (math.radians(48), .37, .011)): fil([o-np.array([math.sin(t), 0, math.cos(t)])*.06, o+np.array([math.sin(t), 0, math.cos(t)])*l_], e, fer)
    return dict(pi=pi, pit=pit, lisse=lisse, bois=bois, boisf=boisf, verre=verre, laiton=laiton, fer=fer, pave=pave, ardoise=ardoise, toit=toit, creme=creme, feu=feu, feu2=feu2, fl=fl, W=W, ZH=ZH)
def cour(tout=True):
    m = corps(); pit, W = m['pit'], m['W']; g = np.random.default_rng(5); yb = -.95; LM = 3.75
    boite((-W, yb, -.2), (W, .3, ZP-.02), m['pi'], .014); B = []                                              # palier dallé
    for j, y in enumerate((-.23, -.70)):
        x = -W+(j % 2)*.45
        while x < W: w = g.uniform(.8, 1.05); w = min(w, W-x); B.append((x+w/2, y, ZP-.05, w/2-.002, .235, .05, g.random())); x += w
    for k in range(M-1):          # marches : dalles à nez arrondi, joints fins
        z = ZP-(k+1)*HM; y0 = yb-k*GM; x = -LM-k*0
        while x < LM-.01: w = g.uniform(1.5, 2.3); w = w if LM-x-w > .6 else LM-x; B.append((x+w/2, y0-GM/2-.0+.03, z-HM/2, w/2-.0018, GM/2+.045, HM/2, g.random())); x += w
    blocs(B, pit, .016, 'marches'); boite((-LM+.01, yb-.2-GM*0, -.1), (LM-.01, yb+.02, .1), pit)
    for s in (-1, 1):             # murets de l'escalier et vasques
        x = s*(LM+.27); yv = yb-(M-1)*GM-.12; boite((x-.26, yv, -.1), (x+.26, yb+.05, .62), m['pi'], .016); boite((x-.31, yv-.05, .62), (x+.31, yb+.05, .74), pit, .018, .6); boite((x-.31, yv-.05, -.1), (x+.31, yb+.05, .13), pit, .016, .3)
        tour([(0, 0), (.17, 0), (.17, .03), (.10, .06), (.075, .11), (.10, .14), (.20, .19), (.265, .28), (.285, .37), (.31, .39), (.31, .42), (.28, .43), (.26, .40), (0, .39)], (x, yv+.34, .74), pit, 48, 'vasque', .5); buisson((x, yv+.34, 1.42), (.36, .36, .30), m['feu'], 1300, .05, 40+s); buisson((x, yv+.34, 1.44), (.37, .37, .31), m['fl'], 330, .036, 50+s, lobes=14)
        for i, (dx, dy, r_, h_) in enumerate(((1.15, .85, .62, .55), (2.05, .60, .72, .72), (3.0, .95, .60, .5), (.75, 1.45, .42, .40), (2.55, 1.6, .55, .48))): buisson((s*(LM+dx), yb-dy, h_*.42), (r_, r_*.85, h_), m['feu' if i % 2 else 'feu2'], int(5200*r_*r_)+900, .062, 60+i*3+s)
        boite((s*(LM+.55), yb-2.35, -.1), (s*9.3, yb-2.2, .16), pit, .018, .5); boite((s*(LM+.55), yb-2.2, -.1), (s*9.3, 0, .04), mat_uni('terre_', '#7a5147', .95, 0, 0, .6, 30), 0)
    vl = mat_verre('#f0d08a', '#fff2c8'); [lanterne(q*5.12, 0, ZP+2.05, m['fer'], vl) for q in (-1, 1)]
    pavage(-9.4, 9.4, -16., -2.6, m['pave'], lambda x, y: (abs(x) < LM+.55 and y > yb-(M-1)*GM-.0) or (abs(x) >= LM+.55 and y > yb-2.35)); boite((-40, -40, -.2), (40, 30, -.018), mat_uni('joint', '#8a7f92', .95), 0)
    arbre((4.75, -8.2, 0), m)
    if tout: ailes(m['pi'], pit, m['bois'], m['boisf'], m['verre'], m['ardoise'], m['toit'], m['creme'])
    return m
def arbre(c, m, h=6.2, graine=4, r=2.1):
    """Tilleul de la cour : tronc noueux, grosses branches, houppier en lobes de feuilles."""
    g = np.random.default_rng(graine); c = np.array(c, float); ec = mat_uni('ecorce', '#7b5a55', .85, 0, 0, .7, 22); K = 14
    def br(a, b, r0, r1, n=9):
        q = np.linspace(0, 1, n)[:, None]; P = a*(1-q)+b*q+np.sin(q*math.pi)*g.normal(size=3)*.12*np.linalg.norm(b-a); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); u = np.cross(T, [1, .2, 0]); u /= np.linalg.norm(u, axis=1, keepdims=True); v = np.cross(T, u); an = np.linspace(0, 2*math.pi, K, endpoint=False); R = (r0*(1-q)+r1*q)*(1+.09*np.cos(an*4+q*3)[...]); V = P[:, None]+u[:, None]*(np.cos(an)*R)[..., None]+v[:, None]*(np.sin(an)*R)[..., None]
        maille('branche', V.reshape(-1, 3), [[i*K+j, i*K+(j+1) % K, (i+1)*K+(j+1) % K, (i+1)*K+j] for i in range(n-1) for j in range(K)], ec, sub=1); return P[-1]
    f = br(c, c+[.1, .05, h*.45], .24, .16)
    for k in range(7): a = k*2.4; e = c+np.array([math.cos(a)*r*.62, math.sin(a)*r*.62, h*(.68+.12*(k % 3))]); br(f, e, .10, .035); buisson(e+[0, 0, .15], (r*.62, r*.62, r*.48), m['feu' if k % 3 else 'feu2'], 3800, .085, 200+k)
    buisson(c+[0, 0, h*1.05], (r*.75, r*.75, r*.55), m['feu'], 4500, .085, 220)
def lumiere(): ciel(); soleil(); 
VUES = {'facade': ((-2.6, -17.6, 1.75), (.12, 0, 4.75), 60), 'porte': ((-1.4, -5.6, 2.6), (.25, .2, 3.25), 40), 'chapiteau': ((-.6, -3.6, 3.9), (1.5, -.3, 5.2), 48), 'toits': ((9, -34, 26), (0, -2, 3), 34), 'marches': ((-2.8, -7.2, 1.3), (-1.2, -1.5, 1.1), 45)}
if __name__ == '__main__':
    v, out = sys.argv[1:3]; l, h, e = (int(x) for x in (sys.argv[3:]+['540', '960', '24'])[:3]) if len(sys.argv) > 3 else (540, 960, 24)
    vider(); t = time.time(); cour(); lumiere(); print('construit', round(time.time()-t, 1), len(bpy.data.objects)); p, c, f = VUES[v]; camera(p, c, f); rendre(out, l, h, e)
