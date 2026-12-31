"""Série 2, partie 1 : les plans. s2_1_film.py voir <plan> <poses,> <sortie avec #> l h éch   |   rendre <plan> <dossier> l h éch"""
import json
import s1_1_film as A
from s1_1_film import seq, cl, jeu, tete, cadre_ecran, rendre_plan
from s1_1 import interp
from s2_lieux import *
from figurines import _N
def pt(h, x=0, y=0, z=0): return (h.yeux[0].location+h.yeux[1].location)/2+Vector(h.Rm@h.G[H.IO['head']]@np.array([x, y, z]))
def vue(p, q, f, net=None, ouv=5): return camera(p, tuple(q), f, net=tuple(net or q), ouverture=ouv)
def yo(v): return dict(eye_left_opened_up=v, eye_right_opened_up=v)
def base(n, u, x): return Matrix((x, -n, u)).transposed().to_euler()      # repère du téléphone : écran vers n, haut vers u
def au_lit(expr='peur', f=.8, sim=True):
    """Toi, assise dans ton lit, le téléphone dans la main droite, l'autre main serrée sur le gilet."""
    X = -.25; h = TOI((X, .52, 0), 0); h.asseoir(.50, .42, .10); h.tourner('buste', x=.02); c = Vector((X+.015, .13, .955)); n = Vector((0, .74, .67)).normalized(); u = Vector((0, -.67, .74)); x = Vector((1, 0, 0)); xt = Vector((-1, 0, 0))
    w = c-u*.112-x*.036-n*.040; h.bras('D', h.loc(w), h.vers(u*.92+x*.38), h.vers(n), ((-.04, .02, .04), (-.03, .04, .05), (.02, .10, .08), (.10, .22, .14)), (-.8, .35, -.6)); h.mains['pouceR'] = .15
    h.bras('G', h.loc((X+.045, .335, 1.045)), h.vers((-.80, .10, .45)), h.vers((-.10, .95, -.05)), 'crispee', (.35, .25, -1.)); h.expression(expr, force=f); habiller_toi(h, sim=sim); lisser_coude(h); o = telephone_p(tuple(c), base(n, u, xt)); return h, o, c, n, u
def fil_papa(o, pts=True, heure='23:12', court=False):
    """L'écran : tes messages du soir, sans réponse… puis trois petits points."""
    m = papier('entete', '#17606a', 0, .55, None); decoupe('entete', [rect(-.0352, .0530, .0352, .0762, .003)], (0, -.0016, 0), m, .0010, o); av = papier('avatar', '#f3e8cf', 0, .9, None); decoupe('avatar', [cercle(-.0235, .0632, .0072)], (0, -.0026, 0), av, .0008, o); br = papier('avatar_b', '#7a4c28', 0, .3, None); decoupe('casq', [[(-.0300, .0650), (-.0172, .0650), (-.0180, .0672), (-.0205, .0690), (-.0262, .0690), (-.0288, .0672)]], (0, -.0034, 0), br, .0008, o); decoupe('mous', [[(-.0268, .0598), (-.0235, .0612), (-.0202, .0598), (-.0212, .0588), (-.0235, .0594), (-.0258, .0588)]], (0, -.0034, 0), br, .0008, o)
    b = papier('blanc_t', '#fff3d6', 0, 1.0, None); texte('Papa', (-.0125, -.0026, .0640), .0092, b, o); texte(heure, (.0310, -.0026, .0634), .0068, b, o, align='RIGHT')
    if court is False: message(o, 'Bonne nuit papa.', .0410, l=.0560); message(o, 'Le bus était en retard.', .0215, l=.0620, taille=.0053)
    if court is None: return []
    message(o, "J'ai refait ta soupe.\nElle est ratée.", -.0025, l=.0600, h=.0215, taille=.0061)
    if not pts: return []
    message(o, '', -.0330, False, .0420, .0190, y=-.0042, lueur=1.5); return points(o, -.0105, -.0330, -.0056)
def grande_bulle(p, k=1.):
    """La bulle qui sort de l'écran : carton découpé, calque éclairé de l'intérieur, trois confettis."""
    o = vide('bulle', p, None, (0, 0, .10)); o.scale = (k,)*3; C = bulle(.150, .076, .034, -1, .030); decoupe('fond_b', [C], (0, .010, 0), papier('calque_b', '#fff0cc', .4, 1.7, None), .003, o); decoupe('cadre_b', [[(x*1.10, z*1.18) for x, z in C], [(x*.93, z*.88) for x, z in bulle(.150, .076, .030, -1, .001)]], (0, 0, 0), papier('carton_c', '#f6ead0', .3, .25), .006, o); return o, points(o, 0, 0, -.006, .0115, .038, '#1b6a70', .25)
def lum_lit(c, ec=1.): lampe(tuple(c+Vector((0, .02, .03))), tuple(c+Vector((0, .30, .30))), 1.0*ec, '#e2f3dc', .09, reflet=True); lampe((-1.7, -1.3, 2.2), (-.25, .4, 1.1), 17, '#6fb4b8', .9); lampe((1.3, .3, 1.9), (-.25, .5, 1.2), 12, '#ffb545', .5)
def visage():
    """Première image : ton visage, et la bulle qui n'aurait jamais dû apparaître."""
    chambre_p(); h, o, c, n, u = au_lit('peur', .9); couette(); lanterne((-1.22, .95, .92), .12, .26, 4); boite((-1.24, .92, .36), (.42, .40, .72), papier('chevet_p', '#a8683a', 0), None, .012); e = pt(h); b, P = grande_bulle((-.312, -.02, 1.118), .56); lampe((-.31, .02, 1.12), e, .30, '#ffd896', .10); lampe((-.75, -.9, 1.35), e, 3.4, '#ffc98a', .5); lum_lit(c); vue((-.225, -1.30, 1.20), (-.240, .3, 1.150), 90, e, 6); b0 = b.location.copy()
    def pose(i): b.location = b0+Vector((0, 0, .0035*math.sin(i*.5))); b.rotation_euler = (0, .02*math.sin(i*.37), .10); saute(P, i, .012, 0); x, z, tx, o_ = interp({0: (.10, -.32, .10, .45), 5: (.10, -.32, .10, .45), 8: (.14, -.18, .07, .75), 24: (.14, -.18, .06, .8)}, i); jeu(h, 'peur', .95, cl(i, 13), (tx, 0, -.03), (x, z), **yo(o_), mouth_open=.25, mouth_part_later=.12)
    return .55, pose, seq((0, 24, 1)), lambda: [*tete(h, .165), Vector((-.44, -.02, 1.07)), Vector((-.22, -.02, 1.175))]
def ecran():
    """Ce que tu vois : le fil « Papa », et les trois points."""
    chambre_p(); h, o, c, n, u = au_lit('peur', .9); couette(); P = fil_papa(o); lum_lit(c, .3); lampe(tuple(c+n*.30+Vector((-.25, 0, .1))), c, 1.0, '#ffd9a0', .15); lampe(tuple(c+n*.2+Vector((.3, 0, .1))), c, .9, '#8fe0dc', .2); vue(tuple(c+n*.40+Vector((.05, 0, .03))), c+u*-.008, 66, c, 7)
    def pose(i): saute(P, i, .0038, -.0330)
    return .4, pose, seq((0, 9, 1)), lambda: [o.matrix_world@Vector((x, -.006, z)) for x in (-.030, .010) for z in (-.045, -.020)]
def large():
    """La chambre entière : un théâtre de papier, et une seule lumière au milieu."""
    chambre_p(); h, o, c, n, u = au_lit('triste', .5); couette(); lanterne((-1.22, .95, .92), .12, .26, 12); boite((-1.24, .92, .36), (.42, .40, .72), papier('chevet_p', '#a8683a', 0), None, .012); lum_lit(c, 1.3); lampe((-.4, -2.6, 2.7), (0, .6, .9), 60, '#5fb8ba', 1.6); vue((-.75, -3.7, 1.75), (.12, .7, 1.27), 51, pt(h), 7)
    def pose(i): jeu(h, 'triste', .5, cl(i, 4), (.22, 0, 0), (0, -.25))
    return .6, pose, seq((0, 30, 2)), lambda: tete(h)
def immeuble():
    """« Je suis en bas. » : l'immeuble entier, une seule fenêtre allumée."""
    fond_lumineux((0, 7, 5), 26, 16, '#2f8a86', '#07222c', .55); decoupe('lune', [cercle(3.45, 9.2, .50)], (0, 6.4, 0), papier('lune', '#fff0c4', .3, 1.9, None), .03); decoupe('ciel_et', [e for e in [etoile(x, z, r) for x, z, r in ((-3.5, 9.9, .10), (-3.9, 8.7, .07), (.5, 11.2, .09), (3.9, 8.0, .07), (-2.0, 11.0, .08))]], (0, 6.3, 0), papier('et', '#ffe9b0', .2, 2., None), .02)
    ville(5.2, 0, 1.2, 2.2, 11, 9, '#1f6a70', .10, (1.6, 2.9)); ville(3.6, 0, .6, 2.0, 12, 9, '#114650', .20, (1.5, 2.7)); F = papier('facade', '#17606a', .10); F2 = papier('facade2', '#c4ae80', .15); K = []; W = []; q = random.Random(4); L, HT = 2.05, 7.55
    for j in range(6):
        for i in range(4): x, z = -1.66+i*.885, 1.42+j*1.0; W.append((i, j, x, z)); K.append(rect(x, z, x+.60, z+.68, .03))
    decoupe('facade', [[(-L, 0), (L, 0), (L, HT), (L-.35, HT+.42), (-L+.35, HT+.42), (-L, HT)], *K, rect(-.36, 0, .36, 1.02, .04)], (0, 0, 0), F, .10); decoupe('fond_im', [rect(-L, 0, L, HT)], (0, .55, 0), papier('int', '#0c3640', .15), .02)
    for j in range(1, 7): decoupe('bandeau', [[(-L-.06, .30+j), (L+.06, .30+j), (L+.06, .36+j)]+[(L+.06-k*.103, .36+j+(.028 if k % 2 else 0)) for k in range(42)]], (0, -.085, 0), F2, .05)
    decoupe('corniche', [[(-L-.14, HT-.06), (L+.14, HT-.06), (L+.14, HT+.06)]+[(L+.14-k*.146, HT+.06+(.06 if k % 2 else 0)) for k in range(31)]], (0, -.12, 0), F2, .09); [boite((x, .1, HT+.62), (.26, .26, .5), papier('chem', '#a8683a', 0), None, .01) for x in (-1.1, 1.2)]
    for i, j, x, z in W:
        on = (i, j) == (2, 3); decoupe('cadre_w', [rect(x-.05, z-.05, x+.65, z+.73, .03), rect(x, z, x+.285, z+.68), rect(x+.315, z, x+.60, z+.68)], (0, -.07, 0), F2, .03); decoupe('calque_w', [rect(x-.02, z-.02, x+.62, z+.70)], (0, .10, 0), papier('calque_on' if on else 'calque_off%d' % ((i+j) % 2), '#ffc65e' if on else ('#134d58', '#0f434e')[(i+j) % 2], .3, 3.6 if on else .10, None), .004)
        if j: decoupe('balcon', [rect(x-.10, z-.13, x+.70, z+.13, .01), *[rect(x-.06+k*.094, z-.09, x-.015+k*.094, z+.09) for k in range(8)]], (0, -.20, 0), papier('balcon', '#0f3b46', 0), .012); boite((x+.30, -.13, z-.13), (.80, .15, .02), papier('balcon', '#0f3b46', 0), None, .003)
        if on: decoupe('ombre', [[(x+.20, z), (x+.21, z+.20), (x+.255, z+.27), (x+.245, z+.33), (x+.235, z+.42), (x+.265, z+.485), (x+.325, z+.50), (x+.385, z+.475), (x+.405, z+.41), (x+.39, z+.33), (x+.385, z+.27), (x+.43, z+.20), (x+.45, z)]], (0, .07, 0), papier('ombre_t', '#4a2a12', 0, 0, None), .006); lampe((x+.3, -.35, z+.35), (x+.3, -3, z-2), 60, '#ffc050', .3, reflet=False)
        elif q.random() < .5: accordeon('rid', x+.01, x+.20, z, z+.68, .04, papier('rid_n', '#3d7f7c', .4), 4, .015)
    decoupe('porte', [rect(-.34, 0, -.02, .98), rect(-.29, .45, -.07, .90)], (0, .03, 0), papier('porte_p', '#a8683a', 0), .03); decoupe('porte', [rect(.02, 0, .34, .98), rect(.07, .45, .29, .90)], (0, .03, 0), papier('porte_p', '#a8683a', 0), .03); decoupe('hall', [rect(-.36, 0, .36, 1.02)], (0, .14, 0), papier('hall', '#d99a3c', .2, .55, None), .004)
    boite((0, -2.2, -.06), (14, 4.6, .12), papier('trot_i', '#5d7c7c', 0), None, 0); [boite((-6+i*.62, -1.1+(-.9 if k else 0)-.45, .004), (.60, .86, .016), papier('dal%d' % ((i+k) % 3), ('#5d7c7c', '#6b8b88', '#527070')[(i+k) % 3], 0), None, .006) for i in range(20) for k in range(2)]; boite((0, -6.5, -.14), (14, 4.2, .1), papier('chau_i', '#123a44', 0), None, 0)
    lampadaire((1.42, -1.75, 0), 2.25, 420, .62); lampe((-2.5, -5.5, 5.5), (0, 0, 3.6), 520, '#58b4b8', 2.2, reflet=False); lampe((3.8, -3.0, .7), (0, 0, 2.5), 90, '#ffb04a', .8, reflet=False)
    for x, y, s, g in ((-1.72, -1.5, 1., 1), (2.55, -.8, .8, 2)):       # arbres : trois couches de feuilles
        balayage('tronc', lisser_pts([(x, y, 0), (x+.03, y, .7*s), (x-.02, y, 1.4*s)], 12), [.055*s]*6+[.035*s]*6, papier('tronc', '#5a3b22', 0, 0, None)); r = random.Random(g)
        for c in range(4): decoupe('feuillage', [feuille(x+r.gauss(0, .26)*s, 1.55*s+r.gauss(0, .26)*s, .30*s, r.uniform(0, 6.28), .5) for _ in range(34)], (0, y-.16+c*.10, 0), papier('feui%d' % c, ('#3f9188', '#2c7a78', '#1f6468', '#174f58')[c], .35), .004)
    lampe((-3.4, -4.3, .3), (-1, -1.5, .1), 60, '#ffc060', .3, 'SPOT', 40, reflet=False); vue((.35, -15.5, 2.3), (.10, 0, 4.25), 53, (0, 0, 4), 9)
    def pose(i): pass
    return .45, pose, [0], None
def fenetre():
    """Dernière image : sous le lampadaire, quelqu'un porte le manteau de ton père."""
    rue_haut(); lampadaire((.62, 6.15, .03), 2.12, 480, .8); h = LOU((-.02, 5.55, .03), .10); h.appui('D', .5); h.bras('G', h.loc((.09, 5.28, 1.13)), h.vers((-.45, -.75, .45)), h.vers((-.1, .6, .75)), 'tient', (.6, .5, -.6)); h.bras('D', (-.27, -.05, .80), (0, -.12, -1), (.9, .35, 0), 'souple', (-.3, .6, -.3)); h.tourner('tete', x=-.42, z=-.05); h.expression('froid', force=.4); h.regard(0, .15); habiller_lou(h); capuche(h)
    c = (h.point('wrist.L')+h.point('finger3-1.L'))/2+Vector((-.02, -.05, .06)); n = Vector((0, -.55, .83)).normalized(); u = Vector((0, .83, .55)); o = telephone_p(tuple(c), base(n, u, Vector((1, 0, 0))), True, '#bff2e6', 2.2); lampe(tuple(c+n*.06), pt(h), .30, '#a9f0e2', .06)
    ca = Vector((-.1, -3.9, 9.6)); vue(tuple(ca), (.10, 5.75, 1.30), 100, pt(h), 34); lampe((.05, 4.75, 4.9), pt(h, 0, 0, -.55), 40, '#ffc262', .3, reflet=False); lampe((-.35, 3.3, 2.3), (-.02, 5.5, .88), 190, '#ffd08a', .10, 'SPOT', 17, reflet=False); lampe((-4, 1, 9), (0, 5.5, 0), 380, '#4fa8b0', 3., reflet=False)
    f = vide('cadre_v', tuple(ca), None, bpy.context.scene.camera.rotation_euler); R = papier('rideau_p', '#e2cf9f', .55); C = papier('creme_p', CREME, .25)
    # rideau et montant, tout près de l'objectif (repère de la caméra : x droite, y haut, -z devant)
    g = vide('rid', (0, 0, -1.9), f, (-math.pi/2, 0, 0)); accordeon('rideau', -.55, -.105, -.60, .60, 0, R, 7, .042, .0, g); accordeon('rideau2', .165, .40, -.60, .60, 0, R, 4, .042, .0, g); bpy.context.view_layer.update(); M = f.matrix_world
    lampe(tuple(M@Vector((-.45, .1, -1.3))), tuple(M@Vector((-.4, 0, -1.9))), 1.0, '#3f9aa0', .3, reflet=False); lampe(tuple(M@Vector((.45, .15, -1.75))), tuple(M@Vector((-.3, 0, -1.9))), 3.2, '#ffc56a', .06, reflet=False); lampe(tuple(M@Vector((-.3, -.2, -2.4))), tuple(M@Vector((-.4, 0, -1.9))), 1.6, '#ffbe55', .3, reflet=False)
    t = M@Vector((.012, .035, -1.845)); m = TOI((t.x-.44, t.y-.38, t.z-1.17), math.pi); m.bras('G', m.loc(t+Vector((-.085, -.055, .005))), m.vers((.80, .25, .50)), m.vers((.05, .97, -.2)), 'tient', (-.4, -1., -.1)); m.bras('D', (-.27, -.05, .80), (0, -.12, -1), (.9, .35, 0), 'souple', (-.3, .6, -.3)); habiller_toi(m); lampe(tuple(t+Vector((.12, .35, .1))), tuple(t), 1.0, '#ffbe55', .2, reflet=False)
    S.update(lou=h, tel=o, devant=[*g.children, *m.objets]); D0 = [(q, q.location.x) for q in m.objets]; rg = [q for q in g.children if q.name.startswith('rideau') and q.name.count('2') == 0][0]
    def pose(i):
        dx = interp({0: (.170,), 7: (.170,), 11: (.10,), 16: (0,), 60: (0,)}, i)[0]; rg.location.x = dx
        for q, x in D0: q.location.x = x+dx
    return .4, pose, [0, *range(8, 17)], None
def citron():
    """La révélation : sa réponse sort de l'écran, en relief."""
    chambre_p(); h, o, c, n, u = au_lit('peur', .9); couette(); fil_papa(o, False, '23:15', True); m = papier('gris_t', '#a9d6cf', 0, .7, None); texte('Vu à 23:14', (.0290, -.0026, -.0195), .0050, m, o, align='RIGHT')
    v = vide('m', (0, -.0085, -.0400), o); message(v, 'Tu as oublié\nle citron.', 0, False, .0560, .0260, .0088, y=0, lueur=1.1); lum_lit(c, .3); lampe(tuple(c+n*.16+Vector((.16, 0, .10))), c-u*.02, .30, '#ffc872', .05); lampe(tuple(c+n*.3+Vector((-.3, 0, .1))), c, .7, '#8fe0dc', .2); vue(tuple(c+n*.33+u*.01+Vector((.13, 0, 0))), c-u*.016, 84, c-u*.036, 9)
    return .4, lambda i: setattr(v, 'scale', (pop(i, 1),)*3), [0, 1, 2, 3, 4], None
# ---------- petits outils de théâtre
def chevet_boite(): boite((-1.24, .92, .36), (.42, .40, .72), papier('chevet_p', '#a8683a', 0), None, .012)
def tour(nom, prof, p, mat, parent=None, n=48):
    """Objet tourné : profil (rayon, hauteur)."""
    V = [(r*math.cos(a), r*math.sin(a), z) for r, z in prof for a in np.linspace(0, 2*math.pi, n, endpoint=False)]; F_ = [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for j in range(len(prof)-1) for i in range(n)]; o = maillage(nom, V, F_, mat, parent); o.location = p; return o
def vapeur(p, k=1., n=5):
    """Vapeur : rubans de papier calque qui montent en ondulant."""
    m = papier('vapeur', '#fff2d4', .75, .35, None); O = []; r = random.Random(4)
    for i in range(n):
        ph = r.uniform(0, 6); z = np.linspace(0, .16*k, 18); w = .007*k*np.sin(np.linspace(0, math.pi, 18)); x = .012*k*np.sin(z/k*42+ph); O.append((decoupe('vap', [[(a-b, c) for a, b, c in zip(x, w, z)]+[(a+b, c) for a, b, c in zip(x[::-1], w[::-1], z[::-1])]], p, m, .0008), r.uniform(-.045, .045)*k, r.uniform(-.03, .03)*k, i/n))
    def bouge(i):
        for o, x, y, f in O: t = (i/22+f) % 1; o.location = (p[0]+x+.01*k*math.sin(t*6+f*9), p[1]+y, p[2]+.13*k*t); s_ = max(.02, math.sin(math.pi*t)); o.scale = (s_, .6+.6*t, 1)
    return bouge
def pop(i, i0): return 0.001 if i < i0 else (.72, 1.10, .97, 1.)[min(3, i-i0)]
def bulle_txt(o, tx, z, moi, l, h, ta, y=-.0042, lueur=1.):
    """Bulle avec son texte sous un même pivot, pour la faire surgir."""
    v = vide('bt', (0, y, z), o); message(v, tx, 0, moi, l, h, ta, y=0, lueur=lueur); return v
def lum_ecran(c, n): lum_lit(c, .3); lampe(tuple(c+n*.30+Vector((-.25, 0, .1))), c, 1.0, '#ffd9a0', .15); lampe(tuple(c+n*.2+Vector((.3, 0, .1))), c, .9, '#8fe0dc', .2)
def entete_seule(o, heure): fil_papa(o, False, heure, None)
def theatre(bas='#c9701c', haut='#ffd06a', f=1.1):
    """Théâtre d'ombres : calque allumé, et trois cadres de papier l'un devant l'autre."""
    fond_lumineux((0, .55, 0), 2.4, 3.2, bas, haut, f)
    for k, (co, y) in enumerate((('#12444f', -.30), ('#1f6a6e', -.18), ('#3f9a98', -.06))):
        q = random.Random(k); e = .47-.045*k; P = [(e*math.copysign(abs(math.cos(a))**.7, math.cos(a))+q.uniform(-.012, .012), (.84-.045*k)*math.copysign(abs(math.sin(a))**.7, math.sin(a))+q.uniform(-.012, .012)) for a in np.linspace(0, 2*math.pi, 64, endpoint=False)]; decoupe('arche', [rect(-1.6, -2, 1.6, 2), P[::-1]], (0, y, 0), papier('arche%d' % k, co, .10, .28), .014)
    lampe((-1.2, -2., 1.4), (0, 0, 0), 26, '#6fc0c4', .7); lampe((1.2, -1.8, -.8), (0, 0, 0), 9, '#ffc06a', .5); vue((0, -3.6, .02), (0, 0, 0), 66, (0, .05, 0), 7)
OMB = lambda: papier('ombre_n', '#0a2229', .04, 0, '#2a5a60')
# ---------- « Chaque soir »
def saisons():
    """Les saisons passent derrière la vitre, tes messages s'empilent."""
    chambre_p(); r = random.Random(6); br = papier('branche', '#4a2f1c', 0, 0, None); T = []
    for P_, w in (([(1.42, 1.62, .9), (1.10, 1.60, 1.38), (.80, 1.60, 1.62), (.52, 1.60, 1.95)], .026), ([(1.10, 1.60, 1.38), (.98, 1.60, 1.75), (1.02, 1.60, 2.15)], .017), ([(.80, 1.60, 1.62), (.62, 1.60, 1.60), (.46, 1.60, 1.70)], .012)): X = lisser_pts(P_, 16); balayage('br', X, list(np.linspace(w, w*.35, len(X))), br); T += [X[j] for j in range(5, len(X))]
    G = []; tout = []
    for g, (cols, nb, lg) in enumerate(((('#e0762a', '#c9481f', '#e9a93a'), 70, .10), (('#f4f1e4', '#dfe9e6'), 0, 0), (('#f3b6b0', '#f7d9cf', '#e98f92'), 120, .05), (('#3f9188', '#6aa84f', '#2c7a58'), 130, .11))):
        O = [decoupe('fe', [feuille(0, 0, lg, r.uniform(0, 6.28), .55)], (t[0]+r.gauss(0, .06), t[1]-r.uniform(.01, .06), t[2]+r.gauss(0, .06)), papier('f%d%d' % (g, r.randrange(len(cols))), cols[r.randrange(len(cols))], .4, .12), .003) for t in (r.choice(T) for _ in range(nb))]
        if g == 1: O = [boule((t[0], t[1], t[2]+.016), .020, papier('neige', '#f4f1e4', .3, .12, None), None, (1.3, .8, .6)) for t in T]
        C = [decoupe('ch', [feuille(0, 0, .07, 0, .55) if g != 1 else etoile(0, 0, .022, 6, .5)], (0, 0, 0), papier('t%d%d' % (g, j % len(cols)), cols[j % len(cols)], .4, .25), .002) for j in range({0: 14, 1: 46, 2: 26, 3: 0}[g])]; G.append((O, C, [(r.uniform(.36, 1.22), r.uniform(1.34, 1.52), r.random(), r.uniform(0, 6)) for _ in C]))
    L = lampe((.8, 1.5, 2.6), (.8, 1.6, 1.6), 9, '#ffffff', .5, reflet=False); B = []; pv = vide('msgs', (0, 0, 0)); pv.scale = (8.2,)*3
    for k, tx in enumerate(('Il pleut des feuilles.', 'Il neige, papa.', 'Le lilas a fleuri.', 'Tu me manques.')): v = vide('bt', (.70/8.2, .96/8.2, (1.90-.175*k)/8.2), pv); message(v, tx, 0, True, .0560, .0160, .0062, y=0, lueur=.55); B.append(v)
    lampe((-.6, -1.2, 2.2), (.7, 1.1, 1.6), 26, '#ffcf8a', .6); lampe((1.9, -1.0, 1.4), (.7, 1.1, 1.6), 12, '#6fc0c4', .6); vue((.62, -1.75, 1.62), (.74, 1.2, 1.62), 62, (.74, 1.2, 1.6), 6)
    def pose(i):
        s = min(3, i//7); L.data.color = rgb(('#ff9a4a', '#cfe6ff', '#ffc9cf', '#ffe07a')[s])[:3]
        for g, (O, C, D) in enumerate(G):
            for o in O+C: o.hide_render = g != s
            for o, (x, y, f, a) in zip(C, D): t = (f+i*.055*(1.3 if g == 0 else 1)) % 1; o.location = (x+.06*math.sin(t*7+a), y, 2.30-1.35*t); o.rotation_euler = (math.pi/2+.8*math.sin(t*9+a), t*5+a, .7*math.cos(t*6+a))
        for k, v in enumerate(B): v.scale = (pop(i, k*7),)*3
    return .45, pose, seq((0, 30, 1)), None
def bus():
    """« le bus en retard » : un arrêt, la pluie, et personne."""
    fond_lumineux((0, 3, .4), 7, 5, '#c98a3a', '#0f3b46', .55); ville(2.2, 0, -.3, .55, 21, 9, '#114650', .25, (1.2, 2.6)); ville(1.5, 0, -.45, .45, 22, 9, '#0c3440', .3, (.9, 2.)); boite((0, .4, -.74), (6, 3.4, .06), papier('route', '#143c46', 0), None, 0); decoupe('trott', [rect(-3, -.75, 3, -.66)], (0, -.06, 0), papier('trot', '#b9b394', 0), .10)
    n = OMB(); m = papier('poteau', '#d9962a', .1, .1); decoupe('pot', [rect(-.012, -.7, .012, .34)], (-.27, 0, 0), papier('pot', '#6a4426', 0), .012); decoupe('pan', [cercle(-.27, .38, .10), rect(-.32, .35, -.22, .42, .012)], (0, -.012, 0), m, .012); decoupe('horl', [rect(-.36, .12, -.18, .22, .01)], (0, -.012, 0), papier('ho', '#f0dfb6', .1, .5), .010); texte('+ 25 min', (-.27, -.021, .17), .038, papier('encre_h', '#8a2a14', 0, 0, None), align='CENTER')
    X = -.02; decoupe('toi_b', [[(X-.075, -.66), (X-.07, -.34), (X-.10, -.30), (X-.105, -.08), (X-.075, .00), (X-.03, .02), (X-.055, .05), (X-.062, .13), (X-.035, .175), (X+.005, .185), (X+.045, .17), (X+.066, .125), (X+.06, .05), (X+.03, .02), (X+.075, .0), (X+.105, -.08), (X+.10, -.30), (X+.07, -.34), (X+.075, -.66), (X+.015, -.66), (X+.004, -.40), (X-.012, -.66)]], (0, .02, 0), papier('toi_s', '#e9dcc0', .1), .012); decoupe('chev', [[(X-.066, .05), (X-.070, .14), (X-.035, .188), (X+.008, .195), (X+.05, .18), (X+.074, .13), (X+.070, .05), (X+.045, .045), (X+.046, .11), (X+.0, .145), (X-.044, .11), (X-.042, .045)]], (0, .010, 0), papier('chev_s', '#4a2c18', 0), .010)
    decoupe('para', [[(X-.24, .24)]+[(X+.24*math.cos(a), .24+.17*math.sin(a)) for a in np.linspace(math.pi, 0, 24)][1:]+[(X+.16, .265), (X+.08, .24), (X, .265), (X-.08, .24), (X-.16, .265)]], (0, -.03, 0), papier('para', '#2f8583', .3), .010); decoupe('manche', [rect(X+.078, -.12, X+.088, .26)], (0, -.02, 0), papier('pot', '#6a4426', 0), .006)
    r = random.Random(3); G = papier('goutte', '#cfe9e2', .4, .5, None); O = [(decoupe('go', [rect(-.0016, -.03, .0016, .03)], (0, 0, 0), G, .001), r.uniform(-.6, .6), r.uniform(-.4, .5), r.random()) for _ in range(110)]; [boule((r.uniform(-.6, .6), r.uniform(-.3, .3), -.705), r.uniform(.03, .09), papier('flaque', '#3f8f94', 0, .1, None), None, (1.6, .6, .03)) for _ in range(7)]
    lampe((-.27, -.35, .75), (0, 0, -.2), 6, '#ffc050', .12); lampe((1., -1.6, .9), (0, 0, 0), 16, '#7fc4c8', .6); vue((0, -3.4, .05), (-.04, 0, -.04), 76, (0, 0, 0), 5)
    def pose(i):
        for o, x, y, f in O: t = (f+i*.23) % 1; o.location = (x-.05*t, y, .95-1.75*t)
    return .5, pose, seq((0, 10, 1)), None
def chef():
    """« ton chef qui crie » : une ombre immense, et toi toute petite."""
    theatre('#b8451a', '#ffb347', 1.15); n = OMB(); o = vide('chef', (.10, .12, .10)); T = [(.42, -.40), (.40, -.18), (.44, .06), (.40, .28), (.26, .41), (.06, .43), (-.08, .36), (-.13, .25), (-.12, .18), (-.23, .07), (-.235, .035), (-.14, .015), (-.155, -.035), (.06, -.06), (.10, -.28), (.10, -.40)]
    decoupe('tete_c', [T, [(-.075, .195), (.02, .165), (.015, .135), (-.055, .140)], [(-.10, .275), (.05, .205), (.045, .188), (-.105, .245)]], (0, 0, 0), n, .010, o); j = vide('mach', (.08, 0, -.05), o); decoupe('mach', [[(.10, .06), (-.02, -.005), (-.20, -.015), (-.215, -.07), (-.17, -.135), (-.04, -.165), (.12, -.13)]], (0, .004, 0), n, .010, j); decoupe('buste', [[(-.30, -1.2), (-.26, -.50), (.02, -.36), (.10, -.30), (.42, -.30), (.62, -.45), (.7, -1.2)], [(.03, -.40), (.10, -.44), (.06, -.62), (.0, -.44)]], (0, .01, 0), n, .010, o)
    b = vide('bras', (.05, -.03, -.62), o); decoupe('bras', [[(.12, -.10), (-.22, .055), (-.30, .08), (-.42, .105), (-.425, .125), (-.30, .125), (-.29, .16), (-.22, .165), (-.10, .13), (.16, .06)]], (0, 0, 0), n, .010, b); X = -.27; toi = vide('toi', (X, -.02, -.60)); decoupe('petite', [[(-.09, -.3), (-.085, .0), (-.035, .03), (-.055, .045), (-.06, .115), (-.035, .15), (0, .16), (.035, .15), (.06, .115), (.055, .045), (.035, .03), (.085, .0), (.09, -.3)]], (0, 0, 0), n, .008, toi)
    E = [decoupe('cri', [[(-.02, 0), (-.20-.05*k, .035+.01*k), (-.02, .022)]], (-.16, .10, .02+.075*(k-1)), papier('cri', '#fff0c4', .4, 1.4, None), .004, None, (math.pi/2, .32*(k-1), 0)) for k in range(3)]
    def pose(i): a = (.05, .42, .30, .46, .12, .38, .44, .20)[i % 8]; j.rotation_euler.y = -a*.75; o.rotation_euler.y = -.05-.05*math.sin(i*1.7); b.rotation_euler.y = .10*math.sin(i*2.1); toi.scale = (1, 1, 1-.025*min(8, i)); [setattr(e, 'scale', ((a*2.4*(1+.15*k)+.01), 1, 1)) for k, e in enumerate(E)]
    return .35, pose, seq((0, 16, 1)), None
def personne():
    """« Personne ne lit. » : que tes messages, et aucune réponse."""
    chambre_p(); h, o, c, n, u = au_lit('triste', .5); couette(); entete_seule(o, '23:09'); B = [bulle_txt(o, t, z, True, l, .0145, .0056, lueur=.9) for t, z, l in (('Il neige, papa.', .0425, .048), ('Mon chef a encore crié.', .0225, .0615), ('Le bus était en retard.', .0025, .0600), ('Maman va mieux.', -.0175, .052), ('Tu me manques.', -.0375, .049), ('Bonne nuit papa.', -.0575, .052))]; lum_ecran(c, n); vue(tuple(c+n*.40+Vector((-.09, 0, .02))), c+u*-.013, 68, c, 7)
    def pose(i): [setattr(v, 'scale', (pop(i, k*2-1),)*3) for k, v in enumerate(B)]
    return .4, pose, seq((0, 15, 1)), lambda: [o.matrix_world@Vector((x, -.006, z)) for x in (-.050, .050) for z in (-.076, .058)]
def bien():
    """« ça fait du bien » : un petit sourire, la lanterne tout près."""
    chambre_p(); h, o, c, n, u = au_lit('sourire', .7); couette(); lanterne((-1.22, .95, .92), .12, .26, 7); chevet_boite(); e = pt(h); lum_lit(c, .8); lampe((-1.0, -.25, 1.35), e, 5, '#ffc070', .35); lampe((.5, 1.0, 1.7), e, 5, '#5fb8ba', .3); vue((.62, -.95, 1.26), e+Vector((-.03, 0, -.065)), 88, e, 4)
    def pose(i): x, z, s_, tx = interp({0: (.05, -.30, .35, .12), 6: (.05, -.30, .45, .12), 12: (.05, -.26, .95, .10), 26: (.05, -.28, 1., .13)}, i); jeu(h, 'sourire', s_, cl(i, 4, 18), (tx, 0, -.03), (x, z), **{'eyebrows-left-inner-up': .5, 'eyebrows-right-inner-up': .5})
    return .55, pose, seq((0, 27, 2), (4, 7, 1), (18, 21, 1)), lambda: tete(h, .17)
# ---------- « Ce soir, 23 h 12 »
def table_nuit(puiss=7):
    chambre_p(); chevet_boite(); L = lanterne((-1.33, 1.0, .885), .085, .20, puiss, lueur=.75); m = papier('bol', '#e9dcc0', .25); tour('bol', [(.03, 0), (.035, .004), (.052, .022), (.066, .050), (.070, .064), (.066, .064), (.060, .048), (.03, .012)], (-1.15, .84, .722), m); decoupe('soupe', [cercle(0, 0, .063, 40)], (-1.15, .84, .774), papier('soupe', '#d9822a', .2, .25, '#d9822a'), .004, None, (0, 0, 0)); r = random.Random(2)
    [decoupe('leg', [cercle(0, 0, r.uniform(.006, .010), 7)], (-1.15+r.uniform(-.04, .04), .84+r.uniform(-.04, .04), .7775+.0006*k), papier('lg%d' % (k % 3), ('#5a9a4a', '#e8c25a', '#c9481f')[k % 3], .2, 0, None), .003, None, (0, 0, 0)) for k in range(11)]; mt = matiere('cuil', '#cfc4a8', .25, 0, vernis=.6); balayage('cu', [(-1.10, .80, .765), (-1.05, .77, .805), (-.99, .73, .83)], [.004, .003, .004], mt)
    b = vide('reveil', (-1.30, .80, .772), None, (0, 0, -.10)); decoupe('rev', [rect(-.062, -.048, .062, .040, .014)], (0, 0, 0), papier('rev', '#1f6a6e', .1), .045, b); decoupe('rev2', [rect(-.052, -.034, .052, .028, .008)], (0, -.0245, 0), papier('rev2', '#0b2a32', 0, .1, None), .003, b); return L, b, vapeur((-1.15, .84, .79), .9)
def chevet():
    """23 h 12, la soupe ratée refroidit."""
    L, b, vap = table_nuit(); texte('23:12', (0, -.0275, -.004), .036, papier('led', '#ffd27a', 0, 2.2, None), b, align='CENTER'); lampe((-.8, .1, 1.3), (-1.2, .84, .78), 2.6, '#ffc27a', .2); lampe((-1.9, .1, 1.2), (-1.2, .84, .78), 2.4, '#6fc0c4', .25); vue((-1.10, -.22, 1.03), (-1.235, .86, .835), 62, (-1.2, .82, .78), 5)
    def pose(i): vap(i)
    return .45, pose, seq((0, 17, 1)), None
def eteint():
    """« Tu éteins la lumière. »"""
    L, b, vap = table_nuit(5); texte('23:16', (0, -.0275, -.004), .036, papier('led', '#ffd27a', 0, 1.6, None), b, align='CENTER'); f1 = lampe((-.8, .1, 1.3), (-1.2, .84, .78), 2.6, '#ffc27a', .2); lampe((-1.9, .1, 1.2), (-1.2, .84, .78), 1.6, '#4f9fb4', .25); vue((-1.10, -.22, 1.03), (-1.245, .88, .850), 64, (-1.25, .9, .82), 5); m = L[0].data.materials[0]; em = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
    def pose(i): k = (1, 1, 1, 1, .55, .18, .04, 0, 0, 0, 0, 0)[min(i, 11)]; L[1].data.energy = 5*k; f1.data.energy = 2.6*k; em.default_value = .75*k+.01; vap(i+9)
    return .45, pose, [0, 4, 5, 6, 7], None
def clavier(o):
    """Le clavier de papier et la bande où l'on écrit."""
    K = []; m = papier('touche', '#2b7f82', 0, .45, None); decoupe('fond_c', [rect(-.0345, -.0755, .0345, -.0305, .003)], (0, -.0014, 0), papier('fond_c', '#0c3a42', 0, .35, None), .0008, o)
    for j in range(3):
        for i in range(7-j % 2): K.append(decoupe('to', [rect(-.0040, -.0050, .0040, .0050, .0014)], (-.0288+i*.0096+(.0048 if j % 2 else 0), -.0024, -.0382-j*.0130), m, .0012, o))
    decoupe('champ', [rect(-.0325, -.0290, .0325, -.0165, .005)], (0, -.0020, 0), papier('champ', '#f3e8cf', 0, .8, None), .0010, o); t = texte('', (-.0290, -.0030, -.0226), .0060, papier('encre', '#12313a', 0, 0, None), o); return K, t
def tape(heure='23:12', avant=None, txt="J'ai refait ta soupe. Elle est ratée.", bulles=("J'ai refait ta soupe.\nElle est ratée.", .0600, .0215, .0061, .0035), T0=2, T1=36, TS=44):
    """Tu écris : le texte avance lettre à lettre, le pouce frappe, le message part."""
    chambre_p(); h, o, c, n, u = au_lit('triste', .5); couette(); entete_seule(o, heure)
    for a in avant or [('Bonne nuit papa.', .0425, True, .0520, .0145, .0060), ('Le bus était en retard.', .0235, True, .0620, .0145, .0056)]: message(o, a[0], a[1], a[2], a[3], a[4], a[5], y=-.0036)
    K, t = clavier(o); b = bulle_txt(o, bulles[0], bulles[4], True, bulles[1], bulles[2], bulles[3]); lum_ecran(c, n); vue(tuple(c+n*.40+Vector((.05, 0, .03))), c+u*-.004, 68, c, 7); r = random.Random(5); Z = [k.location.y for k in K]; p0 = h.mains['pouceR']
    def pose(i):
        q = 0 if i < T0 else min(1, (i-T0)/(T1-T0)); k = int(round(q*len(txt))); t.data.body = '' if i >= TS else (txt[max(0, k-21):k]+('|' if (i//4) % 2 == 0 else '')); b.scale = (pop(i, TS),)*3; e = (i*7+i//3) % len(K)
        for j, a in enumerate(K): a.location.y = Z[j]+(.0010 if j == e and T0 <= i < T1 else 0)
        h.mains['pouceR'] = p0+(.55+.16*(i % 4 < 2) if T0 <= i <= TS else .35); h.rejouer()
    return .4, pose, None, lambda: [o.matrix_world@Vector((x, y, z)) for x in (-.045, .078) for z in (-.118, .020) for y in (-.03, .0)]
def tape1(): ex, p, _, z = tape(); return ex, p, seq((0, 54, 2)), z
def tape2():
    """« Qui êtes-vous ? » : le pouce hésite avant d'envoyer."""
    ex, p, _, z = tape('23:15', [("J'ai refait ta soupe.\nElle est ratée.", .0385, True, .0600, .0205, .0058), ('Tu as oublié le citron.', .0165, False, .0620, .0145, .0056)], 'Qui êtes-vous ?', ('Qui êtes-vous ?', .0480, .0145, .0062, -.0035), 6, 21, 30); return ex, p, seq((0, 36, 2), (30, 33, 1)), z
def fil_vu(o, heure='23:14'):
    fil_papa(o, False, heure, True); m = papier('gris_t', '#a9d6cf', 0, .7, None); v = vide('vu', (.0225, -.0030, -.0215), o); texte('Vu', (0, 0, 0), .0115, papier('vu_t', '#ffd27a', 0, 1.6, None), v, align='CENTER'); return v
def cam_macro(c, n, u, z=-.012, f=100, x=.10): vue(tuple(c+n*.33+u*.01+Vector((x, 0, 0))), c+u*z, f, c+u*z, 8)
def lum_macro(c, n, u): lum_lit(c, .3); lampe(tuple(c+n*.16+Vector((.16, 0, .10))), c-u*.02, .30, '#ffc872', .05); lampe(tuple(c+n*.3+Vector((-.3, 0, .1))), c, .7, '#8fe0dc', .2)
def vu():
    """« Vu. » : très gros plan, le mot apparaît sous ton message."""
    chambre_p(); h, o, c, n, u = au_lit('peur', .9); couette(); v = fil_vu(o); lum_macro(c, n, u); cam_macro(c, n, u, -.009, 92); L = lampe(tuple(c+n*.05-u*.022), c-u*.022, 0, '#ffc872', .02)
    def pose(i): v.scale = (pop(i, 36),)*3; L.data.energy = 0 if i < 36 else .05
    return .4, pose, [0, 36, 37, 38, 39], None
def points_():
    """« trois petits points » : la bulle vide surgit sous le « Vu »."""
    chambre_p(); h, o, c, n, u = au_lit('peur', .9); couette(); fil_vu(o, '23:15'); b = vide('b', (0, -.0050, -.0420), o); message(b, '', 0, False, .0420, .0190, y=0, lueur=1.4); P = points(b, -.0105, 0, -.0016); lum_macro(c, n, u); cam_macro(c, n, u, -.036, 92)
    def pose(i): b.scale = (pop(i, 2),)*3; saute(P, i, .0038, 0)
    return .4, pose, seq((0, 20, 1)), lambda: [o.matrix_world@Vector((x, y, z)) for x in (-.036, .014) for z in (-.060, -.026) for y in (-.008, 0)]
def revien():
    """« Les points reviennent. Ils s'arrêtent. Ils reviennent. »"""
    chambre_p(); h, o, c, n, u = au_lit('peur', .9); couette(); entete_seule(o, '23:15'); message(o, 'Tu as oublié le citron.', .0330, False, .0620, .0145, .0056, y=-.0036); message(o, 'Qui êtes-vous ?', .0100, True, .0480, .0145, .0062, y=-.0036); b = vide('b', (0, -.0050, -.0185), o); message(b, '', 0, False, .0420, .0190, y=0, lueur=1.4); P = points(b, -.0105, 0, -.0016); lum_macro(c, n, u); vue(tuple(c+n*.36+Vector((-.10, 0, .02))), c+u*-.002, 80, c, 8)
    def pose(i): b.scale = (pop(i, 1) if i < 17 else ((.6 if i == 17 else .001) if i < 31 else pop(i, 31)),)*3; saute(P, i, .0038, 0)
    return .4, pose, [*range(14), 17], lambda: [o.matrix_world@Vector((x, y, z)) for x in (-.060, .016) for z in (-.040, .000) for y in (-.008, 0)]
def arrive():
    """« Le message arrive. »"""
    chambre_p(); h, o, c, n, u = au_lit('peur', .9); couette(); entete_seule(o, '23:15'); message(o, 'Qui êtes-vous ?', .0330, True, .0480, .0145, .0062, y=-.0036); b = vide('b', (0, -.0050, .0065), o); message(b, '', 0, False, .0420, .0190, y=0, lueur=1.4); points(b, -.0105, 0, -.0016); v = vide('m', (0, -.0070, .0030), o); message(v, 'Ne préviens pas\nta mère.', 0, False, .0620, .0270, .0080, y=0, lueur=1.1); lum_macro(c, n, u); vue(tuple(c+n*.34+Vector((.10, 0, .01))), c+u*.000, 80, c, 8)
    def pose(i): b.scale = (1 if i < 15 else .001,)*3; v.scale = (pop(i, 15),)*3
    return .4, pose, [0, 15, 16, 17, 18], None
def panne():
    """« Tu te dis que c'est une panne » : ton ombre grandit sur le mur."""
    chambre_p(); h, o, c, n, u = au_lit('froid', .5); couette(); e = pt(h); chevet_boite(); lum_lit(c, .9); L = lampe((-.1, -1.2, 1.35), (-.25, .6, 1.2), 70, '#cfeee0', .06, reflet=False); lampe((-1.5, .2, 1.8), (-.25, .5, 1.1), 9, '#ffb050', .4); vue((.75, -2.5, 1.38), (-.06, .7, 1.43), 58, e, 5)
    def pose(i): t = interp({0: (0,), 8: (.1,), 24: (1,), 32: (1,)}, i)[0]; L.location = (-.35+.10*t, -1.2+.62*t, 1.35-.52*t); L.rotation_euler = (Vector((-.25, .62, 1.25))-L.location).to_track_quat('-Z', 'Y').to_euler(); L.data.energy = 20-9*t; z_ = interp({0: (0,), 9: (0,), 12: (.10,), 16: (-.10,), 20: (.06,), 24: (0,), 32: (0,)}, i)[0]; jeu(h, 'froid', .6, cl(i, 6, 22), (.08, 0, z_), (.0, -.25+.2*t), **yo(.25*t))
    return .5, pose, seq((0, 33, 2)), None
def yeux():
    """« Quelqu'un écrit. » : tes yeux, et les trois points dedans."""
    chambre_p(); h, o, c, n, u = au_lit('peur', 1.); couette(); e = pt(h); m = papier('refl', '#d9fff2', 0, 14., None); d = (e-c).normalized(); R = [boule(tuple(e+Vector((-.11+.11*k, -.34, .07))), .036, m) for k in range(3)]; lum_lit(c, .6); lampe((-.55, -.5, 1.05), e, 1.7, '#d8f5e8', .12); lampe((.6, .0, 1.5), e, 3.2, '#ffb055', .3); vue(tuple(e+Vector((.10, -1.25, -.02))), e+Vector((0, 0, -.018)), 240, e, 6)
    for r in R: r.visible_camera = False; r.visible_diffuse = False
    def pose(i): [setattr(r, 'location', e+Vector((-.11+.11*k, -.34, .07+.06*max(0, math.sin(math.pi*min(1, ((i-k*2) % 9)/5)))))) for k, r in enumerate(R)]; x, z, v = interp({0: (0, -.12, .5), 4: (0, -.12, .5), 6: (0, -.04, 1.), 14: (0, -.04, 1.05)}, i); jeu(h, 'peur', 1., 0, (.05, 0, 0), (x, z), **yo(v))
    return .5, pose, seq((0, 14, 1)), None
# ---------- le souvenir
def cuisine_p():
    """La cuisine d'avant : papier miel, étagère, marmite, et la parka jaune pendue au mur."""
    decoupe('mur_c', [rect(-3, 0, 3, 3)], (0, 1.3, 0), papier('mur_c', '#d99a45', .2, .05), .03); r = random.Random(3)
    for j in range(9):
        for i in range(24): x = -2.4+i*.2+(.1 if j % 2 else 0); decoupe('carr', [rect(-.093, -.093, .093, .093, .008)], (x, 1.27, .12+j*.2), papier('ca%d' % r.randrange(3), ('#e8c98a', '#dfb972', '#efd7a2')[r.randrange(3)], .1), .012)
    decoupe('frise', [[(-3, 1.85), (3, 1.85), (3, 1.93)]+[(3-k*.1, 1.93+(.03 if k % 2 else 0)) for k in range(61)]], (0, 1.25, 0), papier('frise', '#2f8583', .1), .014); et = papier('etag', '#8a5530', 0); boite((-.75, 1.14, 2.05), (1.2, .24, .035), et, None, .004)
    for x, h_, c in ((-1.2, .20, '#2f8583'), (-1.02, .15, '#c9481f'), (-.82, .22, '#e9dcc0'), (-.60, .16, '#d9962a'), (-.40, .19, '#17606a')): tour('pot', [(.0, 0), (.062, 0), (.066, .02), (.066, h_), (.05, h_+.012), (.05, h_+.03), (0, h_+.03)], (x, 1.13, 2.068), papier('pot'+c, c, .15))
    k = papier('parka_m', '#e0a21a', .15); X = .72; decoupe('parka_m', [[(X-.13, 1.90), (X-.30, 1.80), (X-.37, 1.25), (X-.27, 1.23), (X-.24, 1.50), (X-.25, .95), (X+.25, .95), (X+.24, 1.50), (X+.27, 1.23), (X+.37, 1.25), (X+.30, 1.80), (X+.13, 1.90), (X, 1.84)]], (0, 1.20, 0), k, .03); decoupe('capu', [[(X-.13, 1.88), (X-.12, 2.02), (X, 2.09), (X+.12, 2.02), (X+.13, 1.88), (X, 1.80)], [(X-.07, 1.90), (X, 1.86), (X+.07, 1.90), (X+.06, 1.99), (X, 2.03), (X-.06, 1.99)]], (0, 1.17, 0), papier('parka_c', '#c98a10', .1), .02)
    decoupe('zip', [rect(X-.012, .97, X+.012, 1.80)], (0, 1.18, 0), papier('zip_m', '#7a5208', 0), .008); [decoupe('po', [rect(X+s*.13-.07, 1.10, X+s*.13+.07, 1.17, .008)], (0, 1.178, 0), papier('parka_c', '#c98a10', .1), .010) for s in (-1, 1)]
    boite((0, -.28, .86), (2.6, .62, .05), papier('table_c', '#a8683a', 0), None, .01); m = papier('marm', '#17606a', .05); tour('marm', [(0, 0), (.13, 0), (.14, .02), (.14, .17), (.148, .18), (.138, .18), (.13, .16), (0, .15)], (-.30, -.26, .885), m); [balayage('an', [(-.30+s*.138, -.26, 1.03), (-.30+s*.185, -.26, 1.035), (-.30+s*.185, -.26, 1.01), (-.30+s*.138, -.26, 1.0)], .010, m) for s in (-1, 1)]; decoupe('soupe', [cercle(0, 0, .13, 40)], (-.30, -.26, 1.045), papier('soupe', '#d9822a', .2, .3, '#d9822a'), .004, None, (0, 0, 0)); citron_p((.33, -.40, .925), .046, .3); demi_citron((.20, -.44, .905), .042, (-.9, 0, .3)); L = lanterne((.0, .35, 2.42), .20, .26, 26); return L
def citron_p(p, r=.05, rz=0., parent=None):
    """Un citron de papier à facettes."""
    g = random.Random(3); prof = [(0, -1.32), (.14, -1.24), (.20, -1.08), (.62, -.80), (.93, -.36), (1., .05), (.90, .45), (.58, .82), (.20, 1.06), (.13, 1.20), (0, 1.26)]; o = tour('citron', [(a*r, z*r) for a, z in prof], p, papier('citron', '#f2c21c', .25, .06, '#f7dc6a'), parent, 11); o.data.shade_flat(); o.rotation_euler = (0, math.pi/2, rz); return o
def demi_citron(p, r=.05, rot=(0, 0, 0), parent=None):
    """La moitié coupée : écorce, blanc, quartiers de calque lumineux."""
    o = vide('demi', p, parent, rot); q = tour('ecorce', [(0, -.98*r), (.35*r, -.90*r), (.78*r, -.55*r), (r, 0)], (0, 0, 0), papier('citron', '#f2c21c', .25, .06, '#f7dc6a'), o, 14); q.data.shade_flat(); decoupe('blanc_c', [cercle(0, 0, r*.995, 40)], (0, 0, -.001), papier('blanc_c', '#fbf3d6', .3, .10, None), .002, o, (0, 0, 0)); m = papier('quartier', '#f8cf3a', .6, .45, None)
    for k in range(9): a = k*2*math.pi/9; b = a+2*math.pi/9; s_ = .10; decoupe('qu', [[(r*.10*math.cos((a+b)/2), r*.10*math.sin((a+b)/2))]+[(r*.86*math.cos(t), r*.86*math.sin(t)) for t in np.linspace(a+s_, b-s_, 7)]], (0, 0, .002), m, .003, o, (0, 0, 0))
    return o
LEG = [(-.082, .020), (-.050, .058), (-.060, -.045), (-.022, .012), (.012, .070), (.030, -.066), (.062, .045), (.078, -.012), (-.018, -.080), (.045, .008), (-.095, -.015)]
def fruit():
    """« Le citron. » : une goutte tombe dans la soupe."""
    boite((0, 0, -.03), (3, 3, .06), papier('table_c', '#8a5530', 0), None, 0); tour('bol', [(.05, 0), (.06, .004), (.10, .035), (.132, .085), (.140, .105), (.132, .105), (.12, .08), (.05, .02)], (0, 0, 0), papier('bol', '#2f8583', .15), None, 64); s_ = decoupe('soupe', [cercle(0, 0, .127, 60)], (0, 0, .088), papier('soupe', '#d9822a', .2, .25, '#d9822a'), .004, None, (0, 0, 0)); r = random.Random(2); [decoupe('leg', [cercle(0, 0, r.uniform(.010, .015), 7)], (*LEG[k], .0908), papier('lg%d' % (k % 3), ('#5a9a4a', '#e8c25a', '#c9481f')[k % 3], .2, 0, None), .003, None, (0, 0, 0)) for k in range(len(LEG))]
    d = demi_citron((.0, .0, .245), .062, (2.05, 0, .1)); citron_p((-.17, .10, .045), .045, .6); g = boule((0, 0, .18), .0085, matiere('jus', '#ffd23a', .08, .3, emission=.5, vernis=1.), None, (.8, .8, 1.25)); R = [balayage('onde', [(math.cos(a), math.sin(a), 0) for a in np.linspace(0, 6.2832, 60)], .035, papier('onde', '#ffd58a', .3, .5, None)) for _ in range(2)]; fond_lumineux((0, 1.4, .5), 4, 3, '#c9701c', '#1f5a5e', .5)
    lampe((-.5, .55, .75), (0, 0, .2), 7, '#ffd27a', .12); lampe((.55, -.5, .55), (0, 0, .15), 3.2, '#ffe9b8', .2); lampe((-.7, -.6, .4), (0, 0, .12), 2., '#6fc0c4', .3); vue((.05, -.86, .47), (0, 0, .175), 72, (0, -.02, .22), 6)
    def pose(i):
        t = (i % 10); d.rotation_euler.x = 2.05+.05*math.sin(i*.9); z = .188-.0045*t if t < 4 else .17-.030*(t-3)**1.4*.55; g.location = (0, -.030, max(.10, z)); g.scale = (.0001,)*3 if t > 6 else (.8*(.5+.12*min(4, t)), .8*(.5+.12*min(4, t)), 1.25*(.5+.12*min(4, t)))
        for k, o in enumerate(R): q = (t-6-k*1.2); o.location = (0, -.030, .092); o.scale = ((.012+.017*q),)*2+(.03,) if t > 6 and q > 0 else (.0001,)*3
    return .35, pose, seq((0, 21, 1)), lambda: [Vector((x, y, z)) for x in (-.13, .13) for y in (-.10, .10) for z in (.085, .315)]
def lum_cuisine(e): lampe((.9, -1.5, 2.2), e, 34, '#ffd08a', .5); lampe((-1.4, -.6, 1.9), e, 16, '#ffb35a', .4); lampe((-.9, .9, 2.1), e, 16, '#8fd0cc', .3)
def papa():
    """Souvenir : ton père souffle sur la cuillère, la casquette de travers."""
    cuisine_p(); h = PAPA((.02, .16, 0), 0); h.tourner('buste', x=.08); h.tourner('tete', x=.16); h.bras('D', h.loc((-.165, -.17, 1.455)), h.vers((.55, -.45, .55)), h.vers((.55, .45, .30)), 'pince', (-.75, .2, -.8)); h.bras('G', h.loc((.30, -.18, 1.0)), h.vers((-.15, -.90, -.35)), h.vers((0, 0, -1)), 'souple', (.7, .5, -.2)); h.expression('neutre'); habiller_papa(h); e = pt(h); a = h.entre_doigts('R'); q = pt(h, .0, -.115, -.075); mt = matiere('cuil', '#b98a50', .5, .05)
    balayage('manche', lisser_pts([tuple(a+(a-q)*.9+Vector((0, 0, -.02))), tuple(a), tuple(q+(a-q)*.25+Vector((0, 0, .004))), tuple(q)], 16), .0045, mt); tour('cuill', [(0, -.013), (.012, -.011), (.021, -.004), (.025, .004), (.022, .004), (.012, -.005), (0, -.007)], tuple(q), mt, None, 28); decoupe('sc', [cercle(0, 0, .020, 24)], tuple(q+Vector((0, 0, .001))), papier('soupe', '#d9822a', .2, .3, '#d9822a'), .002, None, (0, 0, 0)); V = vapeur(tuple(q+Vector((0, -.01, .004))), .45, 4); V2 = vapeur((-.30, -.26, 1.06), 1.5, 5); lum_cuisine(e); vue((.16, -2.05, 1.50), (.06, .1, 1.475), 58, e, 4)
    def pose(i): s_ = interp({0: (.2,), 6: (.2,), 9: (1,), 17: (1,), 20: (.3,), 24: (.9,), 31: (.9,), 35: (.2,)}, i)[0]; V(i); V2(i*.7); jeu(h, 'neutre', 1., cl(i, 3, 21), (.16, 0, .02*math.sin(i*.4)), (0, -.32), **{'mouth-pursing': .9*s_, 'mouth-open': .10*s_, 'eyebrows-left-up': .3, 'eyebrows-right-up': .3})
    return .45, pose, seq((0, 35, 2)), None
def chut():
    """« Il ne l'a jamais dit à personne. » : un doigt sur la moustache, un clin d'œil."""
    cuisine_p(); h = PAPA((.02, .16, 0), 0); h.tourner('tete', x=.04, y=.05); h.bras('D', h.loc((-.012, -.160, 1.452)), h.vers((.20, .02, 1.)), h.vers((.35, .93, .0)), ((.02, .04, .03), (1.35, 1.6, 1.), (1.4, 1.6, 1.), (1.4, 1.6, 1.)), (-.75, .1, -.9)); h.bras('G', h.loc((.30, -.18, 1.0)), h.vers((-.15, -.90, -.35)), h.vers((0, 0, -1)), 'souple', (.7, .5, -.2)); h.expression('sourire'); habiller_papa(h); e = pt(h); V2 = vapeur((-.30, -.26, 1.06), 1.5, 5); lum_cuisine(e); vue((.05, -1.75, 1.60), e+Vector((.02, 0, -.075)), 78, e, 4)
    def pose(i): w = interp({0: (0,), 8: (0,), 10: (1,), 14: (1,), 16: (0,), 21: (0,)}, i)[0]; V2(i*.7); jeu(h, 'sourire', .9, 0, (.05, .05+.03*w, 0), (0, -.02), **{'eye-left-closure': w, 'eyebrows-right-up': .5} if 0 else {'eye-left-closure': w, 'eyebrows-right-up': .5})
    return .45, pose, [0, 2, 4, 8, 9, 10, 12, 14, 15, 16, 18, 20], None
def portrait():
    """La photo encadrée de ton père (enregistrée dans marque/serie-2, réutilisée en 2.2 et 2.3)."""
    cuisine_p(); h = PAPA((.02, .16, 0), -.12); bras_b(h); h.expression('sourire', force=.8); h.tourner('tete', z=.12, y=-.05); h.regard(0, 0); habiller_papa(h); e = pt(h); lum_cuisine(e); vue((.05, -1.9, 1.60), e+Vector((0, 0, -.045)), 98, e, 3); return .45, lambda i: None, [0], None
def bras_b(h): h.bras('D', (-.27, -.05, .80), (0, -.12, -1), (.9, .35, 0), 'souple', (-.3, .6, -.3)); h.bras('G', (.27, -.05, .80), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3))
# ---------- le doute
def croyais():
    """« Tu le croyais, en tout cas. »"""
    chambre_p(); h, o, c, n, u = au_lit('triste', .8); couette(); lanterne((-1.22, .95, .92), .12, .26, 5); chevet_boite(); e = pt(h); lum_lit(c, .9); lampe((-1.0, -.2, 1.5), e, 4, '#ffb865', .3); lampe((.7, .9, 1.7), e, 4, '#5fb8ba', .3); vue((-.95, -.92, 1.20), e+Vector((.03, 0, -.07)), 90, e, 4)
    def pose(i): x, z, tx, tz, v = interp({0: (0, -.30, .12, 0, .1), 5: (0, -.30, .12, 0, .1), 8: (-.25, .02, .06, 0, .4), 11: (-.25, .02, .03, -.10, .5), 19: (-.22, .03, .03, -.12, .5)}, i); jeu(h, 'peur', .65, cl(i, 5, 15), (tx, 0, tz), (x, z), **yo(v), mouth_open=.10)
    return .55, pose, seq((0, 4, 2), (5, 12, 1), (12, 20, 2)), lambda: tete(h, .17)
def blague():
    """« une blague » : un fou qui rit."""
    theatre('#b8451a', '#ffd06a'); n = OMB(); o = vide('fou', (0, .12, -.06)); f_ = lambda t: (.20*math.cos(t), .24*math.sin(t)); decoupe('fou', [[f_(t) for t in np.linspace(math.pi, 2*math.pi, 30)]+[(.21, .10), (.30, .30), (.42, .30), (.45, .17), (.50, .18), (.48, .40), (.33, .47), (.17, .36), (.10, .54), (.03, .66), (-.03, .66), (-.10, .54), (-.17, .36), (-.33, .47), (-.48, .40), (-.50, .18), (-.45, .17), (-.42, .30), (-.30, .30), (-.21, .10)],
        [(-.13, .06), (-.09, .12), (-.045, .06), (-.09, .085)], [(.045, .06), (.09, .12), (.13, .06), (.09, .085)], [(-.13, -.05), (-.07, -.085), (0, -.095), (.07, -.085), (.13, -.05), (.09, -.15), (0, -.19), (-.09, -.15)]], (0, 0, 0), n, .010, o); B = [boule((x, 0, z), .035, papier('grelot', '#d9962a', .3, .5), o, (1, .5, 1)) for x, z in ((-.475, .145), (.475, .145), (0, .69))]; decoupe('col', [[(-.42, -.9), (-.36, -.40), (-.25, -.33), (-.20, -.42), (-.12, -.27), (-.05, -.40), (.0, -.26), (.05, -.40), (.12, -.27), (.20, -.42), (.25, -.33), (.36, -.40), (.42, -.9)]], (0, .13, .08), n, .010); o.scale = (.72,)*3
    def pose(i): o.rotation_euler.y = .11*math.sin(i*1.35); o.location.z = -.04+.018*abs(math.sin(i*1.9))
    return .35, pose, seq((0, 16, 1)), None
def voleur():
    """« un voleur » : une lampe, et le téléphone de ton père dans sa main."""
    theatre('#0f3b46', '#3f9a9c', .8); n = OMB(); o = vide('vol', (.06, .12, -.10)); decoupe('vol', [[(-.40, -.9), (-.36, -.32), (-.12, -.22), (-.10, -.14), (-.16, -.04), (-.175, .14), (-.18, .22), (-.15, .34), (-.05, .41), (.05, .41), (.15, .34), (.18, .22), (.175, .14), (.16, -.04), (.10, -.14), (.12, -.22), (.36, -.32), (.40, -.9)], [(-.13, .10), (-.03, .075), (-.035, .035), (-.12, .045)], [(.13, .10), (.03, .075), (.035, .035), (.12, .045)]], (0, 0, 0), n, .010, o); decoupe('bonnet', [rect(-.195, .20, .195, .255, .015)], (0, -.012, 0), papier('bonnet', '#17505b', .1), .010, o)
    b = vide('lampe', (-.16, -.05, -.52), None); decoupe('torche', [[(-.03, -.05), (.03, -.05), (.03, .04), (.05, .07), (.05, .10), (-.05, .10), (-.05, .07), (-.03, .04)]], (0, 0, 0), n, .012, b); decoupe('rayon', [[(-.045, .105), (.045, .105), (.30, 1.25), (-.30, 1.25)]], (0, .02, 0), papier('rayon', '#ffe08a', .7, .55, None), .002, b); t = telephone_p((.20, -.08, -.42), (0, .12, 0), True, '#bff2e6', 1.6); t.scale = (1.25,)*3; fissures(t)
    def pose(i): b.rotation_euler.y = -.35+.34*math.sin(i*.42); o.location.x = .06+.02*math.sin(i*.42)
    return .4, pose, seq((0, 16, 1)), None
def photo():
    """« même à autre chose » : sa photo, sur la table de nuit."""
    table_nuit(7); im = bpy.data.images.load(os.path.join(os.path.dirname(POL), '..', 'serie-2', 'photo_papa.jpg')); N = _N('photo'); t = N.n.new('ShaderNodeTexImage'); t.image = im; N.l.new(N.co.outputs['UV'], t.inputs['Vector']); N.l.new(t.outputs[0], N.b.inputs['Base Color']); N.l.new(t.outputs[0], N.b.inputs['Emission Color']); N.b.inputs['Emission Strength'].default_value = .35; N.b.inputs['Roughness'].default_value = .35; o = vide('cadre', (-1.115, .80, .815), None, (-.12, 0, .14)); l, h_ = .062, .088; maillage('ph', [(-l, 0, -h_), (l, 0, -h_), (l, 0, h_), (-l, 0, h_)], [[0, 1, 2, 3]], N.m, o, np.array([[0, 0], [1, 0], [1, 1], [0, 1]]), False)
    for k, (e, co) in enumerate(((.020, '#8a5530'), (.008, '#efe4cb'))): decoupe('cad', [rect(-l-e, -h_-e, l+e, h_+e, .006), rect(-l+.004, -h_+.004, l-.004, h_-.004)], (0, -.004-.005*k, 0), papier('cad'+co, co, .05), .007, o)
    for q in list(bpy.data.objects):
        if q.name.startswith(('bol', 'soupe', 'leg', 'cu', 'vap')): q.hide_render = True
    L = lampe((-.75, .15, 1.2), (-1.115, .8, .82), 2.2, '#ffc882', .12); lampe((-1.8, .1, 1.1), (-1.15, .8, .82), 1.5, '#6fc0c4', .25); vue((-1.02, -.02, .93), (-1.125, .82, .835), 84, (-1.115, .8, .82), 5)
    def pose(i): L.data.energy = 2.2*(1+.10*math.sin(i*2.3))*(1 if i < 9 else 1.6)
    return .5, pose, [0, 2, 4, 6, 8, 9, 11, 13, 15], None
def honte():
    """« tu as honte d'y croire une seconde »"""
    chambre_p(); h, o, c, n, u = au_lit('triste', 1.); couette(); e = pt(h); lum_lit(c, .8); lampe((-.9, -.3, 1.5), e, 2.4, '#ffb865', .3); lampe((.7, .8, 1.7), e, 4, '#5fb8ba', .3); vue((-.02, -1.25, 1.22), e+Vector((-.01, 0, -.08)), 92, e, 4)
    def pose(i): x, z, tx, tz, k = interp({0: (.05, .10, .0, .05, 0), 6: (.05, .10, .0, .05, 0), 12: (0, -.25, .14, -.02, .35), 17: (0, -.3, .22, -.06, 1), 24: (0, -.3, .25, -.06, 1), 28: (0, -.3, .22, -.03, .2)}, i); jeu(h, 'triste', 1., k, (tx, 0, tz), (x, z), **{'eyebrows-left-inner-up': 1.2, 'eyebrows-right-inner-up': 1.2})
    return .55, pose, seq((0, 28, 2)), lambda: tete(h, .18)
# ---------- la fenêtre
def pieds():
    """« Tu te lèves. » : deux chaussettes dépareillées se posent sur le parquet."""
    chambre_p(); X = .42; h = TOI((X, -.15, 0), math.pi/2); h.asseoir(.50, .42, .09); bras_b(h); h.expression('neutre'); H_ = [None]; f = {k: list(v) for k, v in h._jb.items()}; lampe((2.2, -1.2, 1.6), (.85, -.15, .1), 22, '#ffc07a', .4); lampe((1.2, 1.1, 1.3), (.85, -.1, .1), 16, '#5fb8ba', .4); vue((2.15, -.95, .26), (.80, -.13, .125), 78, (.86, -.15, .1), 5)
    def pose(i):
        a, b = {0: (.20, .24), 2: (.10, .17), 3: (.03, .09), 4: (0, .03)}.get(i, (0, 0))
        if h.objets: [bpy.data.objects.remove(o, do_unlink=True) for o in list(h.objets)]; h.objets = []; h.chair = []
        for k, dz in (('R', a), ('L', b)): q = f[k]; h._jb[k] = (q[0]+np.array([0, -.03*dz/.2, dz]), q[1], q[2], .25*min(1, dz/.1))
        h.construire(dict(j=H.pantalon('#2c4a50', '#46686c', 'chino'), c=chaussettes()), peau=('#d9a183', '#b8605a'), graine=41)
    return .5, pose, [0, 2, 3, 4, 5], None
def rideau():
    """« Tu écartes le rideau, juste un peu. » : vu de dehors, un œil, puis ton visage."""
    y0 = -.30; decoupe('facade_r', [rect(-2, -.2, 2, 3.4), rect(-.40, .92, .40, 2.05)], (0, y0-.10, 0), papier('facade', '#17606a', .05), .06); C = papier('creme_p', CREME, .15); decoupe('cadre_r', [rect(-.47, .85, .47, 2.12, .01), rect(-.40, .92, .40, 2.05)], (0, y0-.15, 0), C, .03); boite((0, y0-.20, .855), (1.04, .16, .035), C, None, .005); decoupe('noir', [rect(-2, 0, 2, 3)], (0, 1.2, 0), papier('noir', '#0a2a33', 0), .02)
    h = TOI((-.02, .02, 0), 0); h.tourner('buste', x=.05); h.bras('D', h.loc((-.185, y0+.135, 1.36)), h.vers((.62, -.35, .62)), h.vers((.25, -.95, -.15)), 'tient', (-.7, .3, -.8)); h.bras('G', (.27, -.03, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); h.expression('peur', force=.7); habiller_toi(h); R = papier('rideau_p', '#e2cf9f', .35); a = accordeon('rideau_g', -.44, .02, .90, 2.10, y0, R, 9, .020, .0); b = accordeon('rideau_d', .02, .44, .90, 2.10, y0, R, 8, .020, .0); e = pt(h)
    lampe((-.5, -2.0, 1.1), e, 34, '#ffbe55', .22); lampe((1.4, -1.6, 2.3), (0, y0, 1.5), 16, '#4fa8b4', .6); lampe((0, .5, 2.0), e+Vector((0, .1, 0)), 3, '#4f9fb4', .3); vue((.10, -2.35, 1.50), (.0, y0, 1.475), 78, e, 4); G = [(o, o.location.copy()) for o in h.objets]
    def pose(i): t = interp({0: (0,), 5: (0,), 9: (.45,), 16: (.5,), 21: (1,), 38: (1,)}, i)[0]; w = 1-.32*t; a.scale.x = w; a.location.x = -.44*(1-w); b.location.x = .42*(.13*t); b.scale.x = 1-.13*t*.98; x = interp({0: (.1,), 12: (.1,), 15: (-.1,), 24: (-.1,), 27: (.05,), 38: (.05,)}, i)[0]; jeu(h, 'peur', .7, cl(i, 13, 28), (.10, 0, .06), (x, -.22), **yo(.55), mouth_open=.08)
    return .45, pose, seq((0, 5, 2), (5, 22, 1), (22, 39, 2)), None
def fissures(o):
    """L'écran fissuré : un éclat et ses fêlures."""
    r = random.Random(12); m = papier('felure', '#0b2a30', 0, 0, None); cx, cz = .014, .040
    for k in range(9):
        a = k*.70+r.uniform(-.2, .2); P = [(cx, cz)]; L_ = r.uniform(.03, .09)
        for j in range(5): a += r.uniform(-.35, .35); q = (P[-1][0]+L_/5*math.cos(a), P[-1][1]+L_/5*math.sin(a)); P.append((min(.034, max(-.034, q[0])), min(.074, max(-.074, q[1]))))
        balayage('fel', [(x, -.0030, z) for x, z in P], [.0011]*5+[.0003], m, o, 5)
def manteau():
    """« le manteau de ton père » : la parka, et le vieux téléphone fissuré."""
    fenetre(); h = S['lou']; o = S['tel']; fissures(o); [setattr(q, 'hide_render', True) for q in S['devant']]; ca = bpy.context.scene.camera; ca.data.lens = 520; t = pt(h, 0, 0, -.60); ca.rotation_euler = (t-ca.location).to_track_quat('-Z', 'Y').to_euler(); ca.data.dof.focus_distance = (t-ca.location).length; ca.data.dof.aperture_fstop = 16
    return .45, lambda i: None, [0], None
S = {}
F = dict(visage=visage, ecran=ecran, large=large, saisons=saisons, bus=bus, chef=chef, personne=personne, bien=bien, chevet=chevet, tape=tape1, vu=vu, panne=panne, points=points_, yeux=yeux, citron=citron, fruit=fruit, papa=papa, chut=chut, croyais=croyais, tape2=tape2, revien=revien, blague=blague, voleur=voleur, photo=photo, honte=honte, arrive=arrive, immeuble=immeuble, pieds=pieds, eteint=eteint, rideau=rideau, fenetre=fenetre, manteau=manteau, portrait=portrait)
from s2_1_temps import poses as _poses
A.F = F; A.poses = _poses
if __name__ == '__main__':
    if sys.argv[1] == 'rendre': _, _, nom, D, l, h, e = sys.argv; rendre_plan(nom, D, int(l), int(h), int(e))
    else:
        _, _, nom, I, s, l, h, e = sys.argv; vider(); t = time.time(); ex, pose, U, zo = F[nom]()
        for i in I.split(','): pose(int(i)); print('construit', nom, i, round(time.time()-t)); rendre(s.replace('#', i), int(l), int(h), int(e), exposition=ex, rebonds=5); print('fini', nom, i, round(time.time()-t), flush=True)
