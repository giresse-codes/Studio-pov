"""Série 2, partie 1 : les plans. s2_1_film.py voir <plan> <poses,> <sortie avec #> l h éch   |   rendre <plan> <dossier> l h éch"""
import json
import s1_1_film as A
from s1_1_film import seq, cl, jeu, tete, cadre_ecran, rendre_plan
from s1_1 import interp
from s2_lieux import *
def pt(h, x=0, y=0, z=0): return (h.yeux[0].location+h.yeux[1].location)/2+Vector(h.Rm@h.G[H.IO['head']]@np.array([x, y, z]))
def vue(p, q, f, net=None, ouv=5): return camera(p, tuple(q), f, net=tuple(net or q), ouverture=ouv)
def yo(v): return dict(eye_left_opened_up=v, eye_right_opened_up=v)
def base(n, u, x): return Matrix((x, -n, u)).transposed().to_euler()      # repère du téléphone : écran vers n, haut vers u
def au_lit(expr='peur', f=.8, sim=True):
    """Toi, assise dans ton lit, le téléphone dans la main droite, l'autre main serrée sur le gilet."""
    X = -.25; h = TOI((X, .52, 0), 0); h.asseoir(.50, .42, .10); h.tourner('buste', x=.02); c = Vector((X+.015, .13, .955)); n = Vector((0, .74, .67)).normalized(); u = Vector((0, -.67, .74)); x = Vector((1, 0, 0)); xt = Vector((-1, 0, 0))
    w = c-u*.112-x*.036-n*.040; h.bras('D', h.loc(w), h.vers(u*.92+x*.38), h.vers(n), ((-.04, .02, .04), (-.03, .04, .05), (.02, .10, .08), (.10, .22, .14)), (-.8, .35, -.6)); h.mains['pouceR'] = .15
    h.bras('G', h.loc((X+.045, .335, 1.045)), h.vers((-.80, .10, .45)), h.vers((-.10, .95, -.05)), 'crispee', (.35, .25, -1.)); h.expression(expr, force=f); habiller_toi(h, sim=sim); o = telephone_p(tuple(c), base(n, u, xt)); return h, o, c, n, u
def fil_papa(o, pts=True, heure='23:12', court=False):
    """L'écran : tes messages du soir, sans réponse… puis trois petits points."""
    m = papier('entete', '#17606a', 0, .55, None); decoupe('entete', [rect(-.0352, .0530, .0352, .0762, .003)], (0, -.0016, 0), m, .0010, o); av = papier('avatar', '#f3e8cf', 0, .9, None); decoupe('avatar', [cercle(-.0235, .0632, .0072)], (0, -.0026, 0), av, .0008, o); br = papier('avatar_b', '#7a4c28', 0, .3, None); decoupe('casq', [[(-.0300, .0650), (-.0172, .0650), (-.0180, .0672), (-.0205, .0690), (-.0262, .0690), (-.0288, .0672)]], (0, -.0034, 0), br, .0008, o); decoupe('mous', [[(-.0268, .0598), (-.0235, .0612), (-.0202, .0598), (-.0212, .0588), (-.0235, .0594), (-.0258, .0588)]], (0, -.0034, 0), br, .0008, o)
    b = papier('blanc_t', '#fff3d6', 0, 1.0, None); texte('Papa', (-.0125, -.0026, .0640), .0092, b, o); texte(heure, (.0310, -.0026, .0634), .0068, b, o, align='RIGHT')
    if not court: message(o, 'Bonne nuit papa.', .0410, l=.0560); message(o, 'Le bus était en retard.', .0215, l=.0620, taille=.0053)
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
    def pose(i): pass
    return .4, pose, [0], None
def citron():
    """La révélation : sa réponse sort de l'écran, en relief."""
    chambre_p(); h, o, c, n, u = au_lit('peur', .9); couette(); fil_papa(o, False, '23:15', True); m = papier('gris_t', '#a9d6cf', 0, .7, None); texte('Vu à 23:14', (.0290, -.0026, -.0195), .0050, m, o, align='RIGHT')
    message(o, 'Tu as oublié\nle citron.', -.0400, False, .0560, .0260, .0088, y=-.0085, lueur=1.1); lum_lit(c, .3); lampe(tuple(c+n*.16+Vector((.16, 0, .10))), c-u*.02, .30, '#ffc872', .05); lampe(tuple(c+n*.3+Vector((-.3, 0, .1))), c, .7, '#8fe0dc', .2); vue(tuple(c+n*.33+u*.01+Vector((.13, 0, 0))), c-u*.016, 84, c-u*.036, 9)
    return .4, lambda i: None, [0], None
F = dict(visage=visage, ecran=ecran, large=large, immeuble=immeuble, fenetre=fenetre, citron=citron)
N_POSES = dict(visage=24, ecran=30, large=19, immeuble=1, fenetre=1, citron=1)
A.F = F; A.poses = lambda n: N_POSES[n]
if __name__ == '__main__':
    if sys.argv[1] == 'rendre': _, _, nom, D, l, h, e = sys.argv; rendre_plan(nom, D, int(l), int(h), int(e))
    else:
        _, _, nom, I, s, l, h, e = sys.argv; vider(); t = time.time(); ex, pose, U, zo = F[nom]()
        for i in I.split(','): pose(int(i)); print('construit', nom, i, round(time.time()-t)); rendre(s.replace('#', i), int(l), int(h), int(e), exposition=ex, rebonds=5); print('fini', nom, i, round(time.time()-t), flush=True)
